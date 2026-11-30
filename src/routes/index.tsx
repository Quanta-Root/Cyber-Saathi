import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { analyseSituation } from "../lib/analyse.functions";
import type { Analysis } from "../lib/scam-types";
import { Awareness } from "../components/Awareness";
import { ThemeToggle } from "../components/ThemeToggle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CyberSaathi — Is this a scam? Ask by voice" },
      { name: "description", content: "Describe a suspicious call or message in English, Hindi or Hinglish and get a simple scam risk check with safety steps." },
      { property: "og:title", content: "CyberSaathi — Is this a scam?" },
      { property: "og:description", content: "Voice-first cyber safety companion for everyone in India." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Lang = "en" | "hi";
const T = {
  en: {
    intro: "Got a strange call, SMS or WhatsApp message? Tell me about it and I'll help you check if it could be a scam.",
    ask: "Ask CyberSaathi", listening: "Listening… tap to stop", type: "Or type / paste the message here",
    placeholder: "e.g. I got an SMS saying my SBI account will be blocked today unless I update KYC at this link…",
    check: "Check this", checking: "Checking…", again: "Check another situation", speak: "Read aloud", stop: "Stop reading",
    never: "CyberSaathi will never ask for your OTP, UPI PIN, passwords or bank details. Don't type them here.",
    noMic: "Voice input isn't supported in this browser. Please type instead.",
    micDenied: "Microphone permission was denied. You can type instead.",
    risk: "Risk level", signs: "Warning signs", phrases: "Risky words we spotted", steps: "What you should do",
    disclaimer: "This is a guess based only on what you described — not a guarantee. No number, link or account was actually checked against any security database.",
    ai: "Analysed by AI", rules: "Analysed by a simple keyword check", helpline: "Lost money? Call 1930 (Cyber Crime Helpline) or visit cybercrime.gov.in",
    levels: { Low: "Low", Medium: "Medium", High: "High" },
  },
  hi: {
    intro: "कोई अजीब कॉल, SMS या WhatsApp मैसेज आया? मुझे बताइए, मैं जाँचने में मदद करूँगा कि यह धोखा तो नहीं।",
    ask: "CyberSaathi से पूछें", listening: "सुन रहा हूँ… रोकने के लिए दबाएँ", type: "या मैसेज यहाँ लिखें / पेस्ट करें",
    placeholder: "जैसे: मुझे SMS आया कि KYC अपडेट नहीं किया तो आज खाता बंद हो जाएगा, इस लिंक पर क्लिक करें…",
    check: "जाँचें", checking: "जाँच हो रही है…", again: "दूसरी स्थिति जाँचें", speak: "सुनें", stop: "रोकें",
    never: "CyberSaathi कभी आपका OTP, UPI PIN, पासवर्ड या बैंक जानकारी नहीं माँगेगा। इन्हें यहाँ न लिखें।",
    noMic: "इस ब्राउज़र में आवाज़ से बोलना उपलब्ध नहीं है। कृपया लिखें।",
    micDenied: "माइक्रोफ़ोन की अनुमति नहीं मिली। आप लिख सकते हैं।",
    risk: "जोखिम स्तर", signs: "चेतावनी के संकेत", phrases: "खतरनाक शब्द", steps: "आपको क्या करना चाहिए",
    disclaimer: "यह केवल आपके बताए विवरण पर आधारित अनुमान है — कोई गारंटी नहीं। किसी नंबर, लिंक या खाते की असली सुरक्षा जाँच नहीं हुई है।",
    ai: "AI द्वारा जाँचा गया", rules: "साधारण कीवर्ड जाँच द्वारा", helpline: "पैसे गए? 1930 (साइबर क्राइम हेल्पलाइन) पर कॉल करें या cybercrime.gov.in पर जाएँ",
    levels: { Low: "कम", Medium: "मध्यम", High: "ज़्यादा" },
  },
} as const;

interface SR { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }

function getSR(): (new () => SR) | undefined {
  const w = window as unknown as Record<string, unknown>;
  return (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as (new () => SR) | undefined;
}

function highlight(text: string, phrases: string[]): ReactNode[] {
  if (!phrases.length) return [text];
  const esc = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${esc.join("|")})`, "gi");
  return text.split(re).map((part, i) =>
    i % 2 === 1 ? <mark key={i} className="rounded bg-destructive/15 px-1 font-semibold text-destructive">{part}</mark> : part,
  );
}

function Index() {
  const [lang, setLang] = useState<Lang>("en");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [result, setResult] = useState<(Analysis & { note?: string; input: string }) | null>(null);
  const recRef = useRef<SR | null>(null);
  const t = T[lang];
  const analyse = useServerFn(analyseSituation);
  const mutation = useMutation({
    mutationFn: (input: string) => analyse({ data: { text: input, lang } }),
    onSuccess: (r, input) => { setResult({ ...r, input }); speak(r); },
  });

  useEffect(() => () => { recRef.current?.stop(); window.speechSynthesis?.cancel(); }, []);

  function toggleMic() {
    if (listening) { recRef.current?.stop(); return; }
    const Ctor = getSR();
    if (!Ctor) { setNotice(t.noMic); return; }
    setNotice("");
    const rec = new Ctor();
    rec.lang = lang === "hi" ? "hi-IN" : "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    const base = text ? text.trim() + " " : "";
    rec.onresult = (e) => {
      let s = "";
      for (let i = 0; i < e.results.length; i++) s += e.results[i]?.[0]?.transcript ?? "";
      setText(base + s);
    };
    rec.onerror = (e) => setNotice(e.error === "not-allowed" ? t.micDenied : t.noMic);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function speak(r: Analysis) {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const body = `${t.risk}: ${t.levels[r.risk]}. ${r.summary} ${t.steps}: ${r.nextSteps.join(". ")}`;
    const u = new SpeechSynthesisUtterance(body);
    u.lang = lang === "hi" ? "hi-IN" : "en-IN";
    const v = synth.getVoices().find((x) => x.lang === u.lang);
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }

  function reset() {
    window.speechSynthesis?.cancel();
    setSpeaking(false); setResult(null); setText(""); mutation.reset();
  }

  const riskStyle = result?.risk === "High" ? "bg-destructive text-destructive-foreground"
    : result?.risk === "Medium" ? "bg-warning text-warning-foreground" : "bg-safe text-safe-foreground";

  return (
    <div className="min-h-screen font-sans" lang={lang}>
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 py-4">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-lg font-extrabold text-accent-foreground">स</span>
            <span className="truncate text-xl font-extrabold tracking-tight">CyberSaathi</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <div role="group" aria-label="Language" className="flex rounded-full bg-primary-foreground/10 p-1 text-sm">
              {(["en", "hi"] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                  className={`rounded-full px-3 py-1 font-semibold ${lang === l ? "bg-accent text-accent-foreground" : "text-primary-foreground/80"}`}>
                  {l === "en" ? "English" : "हिंदी"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pb-16">
        {!result ? (
          <section className="pt-8">
            <h1 className="text-3xl font-extrabold leading-tight text-primary dark:text-foreground sm:text-4xl">
              {lang === "en" ? "Is this a scam? Just ask." : "क्या यह धोखा है? बस पूछिए।"}
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">{t.intro}</p>

            <div className="mt-8 flex flex-col items-center">
              <button onClick={toggleMic} aria-pressed={listening}
                className={`grid size-36 place-items-center rounded-full shadow-lg ring-8 transition-colors focus-visible:outline-hidden focus-visible:ring-ring ${listening ? "bg-destructive text-destructive-foreground ring-destructive/25 " : "bg-primary text-primary-foreground ring-accent/30 hover:bg-primary/90"}`}>
                <svg aria-hidden viewBox="0 0 64 64" className={`size-24 ${listening ? "animate-bot-talk" : "animate-bot-float"}`}>
                  <line x1="32" y1="6" x2="32" y2="14" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                  <circle cx="32" cy="6" r="4" className="fill-accent animate-pulse"/>
                  <rect x="12" y="14" width="40" height="34" rx="12" fill="currentColor" opacity="0.95"/>
                  <rect x="17" y="20" width="30" height="20" rx="8" className="fill-primary"/>
                  <g className="animate-bot-blink" style={{ transformOrigin: "32px 28px" }}>
                    <circle cx="25" cy="28" r="3.5" className="fill-accent"/>
                    <circle cx="39" cy="28" r="3.5" className="fill-accent"/>
                  </g>
                  <rect x="27" y="34" width="10" height="2.5" rx="1.25" className={`fill-accent ${listening ? "animate-bot-mouth" : ""}`} style={{ transformOrigin: "32px 35px" }}/>
                  <rect x="6" y="26" width="6" height="12" rx="3" fill="currentColor"/>
                  <rect x="52" y="26" width="6" height="12" rx="3" fill="currentColor"/>
                  <rect x="22" y="50" width="20" height="8" rx="4" fill="currentColor" opacity="0.8"/>
                </svg>
                <span className="sr-only">{listening ? t.listening : t.ask}</span>
              </button>
              <p className="mt-4 text-lg font-bold text-primary dark:text-foreground" aria-live="polite">{listening ? t.listening : t.ask}</p>
              {notice && <p role="alert" className="mt-2 text-center text-sm font-medium text-destructive">{notice}</p>}
            </div>

            <form className="mt-8" onSubmit={(e) => { e.preventDefault(); if (text.trim().length >= 3) { recRef.current?.stop(); mutation.mutate(text.trim()); } }}>
              <label htmlFor="desc" className="text-sm font-semibold text-foreground">{t.type}</label>
              <textarea id="desc" value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={4000} placeholder={t.placeholder}
                className="mt-2 w-full rounded-2xl border border-input bg-card p-4 text-base text-foreground shadow-xs placeholder:text-muted-foreground focus:border-accent focus:outline-hidden focus:ring-3 focus:ring-ring/30" />
              <button type="submit" disabled={text.trim().length < 3 || mutation.isPending}
                className="mt-3 w-full rounded-2xl bg-accent py-4 text-lg font-bold text-accent-foreground shadow-sm hover:bg-accent/90 disabled:opacity-50 dark:disabled:bg-muted dark:disabled:text-muted-foreground dark:disabled:opacity-100">
                {mutation.isPending ? t.checking : t.check}
              </button>
              {mutation.isError && <p role="alert" className="mt-2 text-sm text-destructive">Something went wrong. Please try again.</p>}
            </form>
            <p className="mt-6 rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">🔒 {t.never}</p>
            <Awareness lang={lang} />
          </section>
        ) : (
          <section className="pt-8" aria-live="polite">
            <div className={`rounded-3xl p-6 shadow-md ${riskStyle}`}>
              <p className="text-sm font-semibold uppercase tracking-wide opacity-90">{t.risk}</p>
              <p className="text-4xl font-extrabold">{t.levels[result.risk]}</p>
              {result.scamTypes.length > 0 && <p className="mt-1 font-semibold">{result.scamTypes.join(" · ")}</p>}
              <p className="mt-3 text-lg">{result.summary}</p>
            </div>

            <div className="mt-4 flex gap-3">
              <button onClick={() => { if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); } else speak(result); }}
                className="flex-1 rounded-2xl border-2 border-primary py-3 font-bold text-primary hover:bg-secondary dark:border-foreground dark:text-foreground">
                {speaking ? `■ ${t.stop}` : `🔊 ${t.speak}`}
              </button>
              <button onClick={reset} className="flex-1 rounded-2xl bg-primary py-3 font-bold text-primary-foreground hover:bg-primary/90">{t.again}</button>
            </div>

            <Card title={t.phrases}>
              <p className="leading-relaxed text-foreground">“{highlight(result.input, result.dangerousPhrases)}”</p>
            </Card>
            <Card title={t.signs}>
              <ul className="list-disc space-y-2 pl-5">{result.signs.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </Card>
            <Card title={t.steps}>
              <ol className="list-decimal space-y-2 pl-5">{result.nextSteps.map((s, i) => <li key={i}>{s}</li>)}</ol>
            </Card>
            <p className="mt-4 rounded-2xl bg-primary p-4 font-semibold text-primary-foreground">📞 {t.helpline}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              <strong>{result.source === "ai" ? t.ai : t.rules}.</strong> {result.note ? result.note + " " : ""}{t.disclaimer}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-4 rounded-3xl border border-border bg-card p-5 shadow-xs">
      <h2 className="mb-3 text-lg font-bold text-primary dark:text-foreground">{title}</h2>
      {children}
    </div>
  );
}
