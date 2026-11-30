import { useState } from "react";

type Lang = "en" | "hi";

const VIDEOS = [
  { id: "XvyVGRQLcr0", by: "State Bank of India", en: "Never share your OTP", hi: "अपना OTP कभी न बताएँ" },
  { id: "85sSDtTg7U8", by: "Indian Bank", en: "Fake parcel OTP call", hi: "नकली पार्सल OTP कॉल" },
  { id: "u24hKJd0PIs", by: "Indian Bank", en: "Been cheated? Act fast", hi: "धोखा हुआ? तुरंत कदम उठाएँ" },
  { id: "nJeIGHLiLdA", by: "RBI advisory", en: "Stay safe from digital fraud", hi: "डिजिटल धोखाधड़ी से बचें" },
];

const QUIZ = [
  { en: "“Your electricity will be cut tonight. Call this number now to pay the pending bill.”", hi: "“आज रात बिजली कट जाएगी। बकाया बिल भरने के लिए अभी इस नंबर पर कॉल करें।”", scam: true,
    whyEn: "Urgent threats and unknown numbers are classic scam signs. Pay only through your official electricity app or office.",
    whyHi: "डराने वाली जल्दबाज़ी और अनजान नंबर धोखे के आम संकेत हैं। बिल केवल आधिकारिक ऐप या दफ़्तर से भरें।" },
  { en: "“Your OTP for logging in to your bank app is 482913. Do not share it with anyone.”", hi: "“आपके बैंक ऐप लॉगिन का OTP 482913 है। इसे किसी से साझा न करें।”", scam: false,
    whyEn: "This is a normal message you get when YOU log in. It's safe — as long as you never tell the code to anyone.",
    whyHi: "यह सामान्य मैसेज है जो आपके खुद लॉगिन करने पर आता है। बस यह कोड किसी को न बताएँ।" },
  { en: "“Congratulations! You won ₹25 lakh in KBC lottery. Pay ₹5,000 processing fee to claim.”", hi: "“बधाई हो! आपने KBC लॉटरी में ₹25 लाख जीते। पाने के लिए ₹5,000 प्रोसेसिंग फ़ीस भरें।”", scam: true,
    whyEn: "You can't win a lottery you never entered, and real prizes never ask you to pay first.",
    whyHi: "जिस लॉटरी में आपने भाग नहीं लिया, वह आप नहीं जीत सकते। असली इनाम पहले पैसे नहीं माँगता।" },
  { en: "“This is CBI. You are under digital arrest. Stay on video call and transfer money for verification.”", hi: "“मैं CBI से हूँ। आप डिजिटल अरेस्ट में हैं। वीडियो कॉल पर रहें और जाँच के लिए पैसे भेजें।”", scam: true,
    whyEn: "There is no such thing as ‘digital arrest’. Police never ask for money on a video call. Hang up and call 1930.",
    whyHi: "‘डिजिटल अरेस्ट’ जैसी कोई चीज़ नहीं होती। पुलिस वीडियो कॉल पर पैसे नहीं माँगती। फ़ोन काटें और 1930 पर कॉल करें।" },
];

const TIPS = [
  { icon: "🔢", en: "OTP is like your house key — never give it to callers.", hi: "OTP घर की चाबी जैसा है — किसी कॉलर को न दें।" },
  { icon: "💸", en: "To RECEIVE money on UPI you never need to enter your PIN.", hi: "UPI पर पैसे पाने के लिए PIN डालने की ज़रूरत नहीं होती।" },
  { icon: "⏳", en: "Scammers rush you. Pause, hang up, and verify yourself.", hi: "ठग जल्दबाज़ी कराते हैं। रुकें, फ़ोन काटें, खुद जाँचें।" },
  { icon: "📲", en: "Don't install screen-sharing apps (AnyDesk etc.) on a stranger's request.", hi: "अनजान के कहने पर AnyDesk जैसे ऐप इंस्टॉल न करें।" },
];

export function Awareness({ lang }: { lang: Lang }) {
  const hi = lang === "hi";
  const [playing, setPlaying] = useState<string | null>(null);
  const [q, setQ] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const item = QUIZ[q % QUIZ.length]!;
  const done = q >= QUIZ.length;

  function answer(v: boolean) { if (picked !== null) return; setPicked(v); if (v === item.scam) setScore((s) => s + 1); }
  function next() { setPicked(null); setQ((n) => n + 1); }
  function restart() { setPicked(null); setQ(0); setScore(0); }

  return (
    <div className="mt-12 space-y-12">
      <section aria-labelledby="quiz-h">
        <h2 id="quiz-h" className="text-2xl font-extrabold text-primary dark:text-foreground">{hi ? "पहचानिए: धोखा या सुरक्षित?" : "Spot the scam"}</h2>
        <p className="mt-1 text-muted-foreground">{hi ? "हर मैसेज पढ़ें और अपना जवाब चुनें।" : "Read each message and make your guess."}</p>
        <div className="mt-4 rounded-3xl border border-border bg-card p-5 shadow-xs">
          {done ? (
            <div className="text-center">
              <p className="text-4xl font-extrabold text-primary dark:text-foreground">{score}/{QUIZ.length}</p>
              <p className="mt-2 text-muted-foreground">{hi ? "बहुत बढ़िया! यह जानकारी परिवार के साथ साझा करें।" : "Well done! Share these lessons with your family."}</p>
              <button onClick={restart} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90">{hi ? "फिर से खेलें" : "Play again"}</button>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-muted-foreground">{q + 1} / {QUIZ.length}</p>
              <p className="mt-2 text-lg font-medium text-foreground">{hi ? item.hi : item.en}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button onClick={() => answer(true)} disabled={picked !== null}
                  className={`rounded-2xl py-3 font-bold ${picked === true ? "bg-destructive text-destructive-foreground" : "border-2 border-destructive text-destructive"}`}>
                  🚩 {hi ? "धोखा" : "Scam"}
                </button>
                <button onClick={() => answer(false)} disabled={picked !== null}
                  className={`rounded-2xl py-3 font-bold ${picked === false ? "bg-safe text-safe-foreground" : "border-2 border-safe text-safe"}`}>
                  ✅ {hi ? "सुरक्षित" : "Safe"}
                </button>
              </div>
              {picked !== null && (
                <div role="status" className="mt-4 rounded-2xl bg-secondary p-4 text-secondary-foreground">
                  <p className="font-bold">{picked === item.scam ? (hi ? "सही जवाब! 🎉" : "Correct! 🎉") : (hi ? "ओह, यह गलत था।" : "Not quite.")}</p>
                  <p className="mt-1">{hi ? item.whyHi : item.whyEn}</p>
                  <button onClick={next} className="mt-3 rounded-xl bg-primary px-5 py-2 font-bold text-primary-foreground hover:bg-primary/90">{hi ? "अगला →" : "Next →"}</button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="vid-h">
        <h2 id="vid-h" className="text-2xl font-extrabold text-primary dark:text-foreground">{hi ? "जागरूकता वीडियो" : "Awareness videos"}</h2>
        <p className="mt-1 text-muted-foreground">{hi ? "बैंकों और RBI के छोटे वीडियो — देखें और सीखें।" : "Short videos from banks and RBI — watch and learn."}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {VIDEOS.map((v) => (
            <figure key={v.id} className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
              <div className="relative aspect-video bg-muted">
                {playing === v.id ? (
                  <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
                    title={hi ? v.hi : v.en} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                ) : (
                  <button onClick={() => setPlaying(v.id)} className="group absolute inset-0" aria-label={`${hi ? "चलाएँ" : "Play"}: ${hi ? v.hi : v.en}`}>
                    <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} className="size-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-primary/30 group-hover:bg-primary/20">
                      <span className="grid size-16 place-items-center rounded-full bg-accent text-2xl text-accent-foreground shadow-lg">▶</span>
                    </span>
                  </button>
                )}
              </div>
              <figcaption className="p-4">
                <p className="font-bold text-foreground">{hi ? v.hi : v.en}</p>
                <p className="text-sm text-muted-foreground">{v.by}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="tips-h">
        <h2 id="tips-h" className="text-2xl font-extrabold text-primary dark:text-foreground">{hi ? "याद रखें" : "Golden safety rules"}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {TIPS.map((t) => (
            <div key={t.icon} className="flex items-start gap-3 rounded-2xl bg-secondary p-4 text-secondary-foreground">
              <span aria-hidden className="text-2xl">{t.icon}</span>
              <p className="min-w-0 font-medium">{hi ? t.hi : t.en}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
