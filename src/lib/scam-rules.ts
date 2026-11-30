import type { Analysis, RiskLevel } from "./scam-types";

interface Rule { type: string; weight: number; patterns: RegExp[]; sign: string }

// English, Hindi (Devanagari) and Hinglish keyword patterns.
const RULES: Rule[] = [
  { type: "OTP theft", weight: 4, patterns: [/\botp\b/i, /one[- ]time password/i, /ओटीपी/, /code (batao|bata do|share)/i, /verification code/i], sign: "Someone wants your OTP or a verification code. Banks and companies never ask for it." },
  { type: "UPI scam", weight: 4, patterns: [/upi ?pin/i, /\bpin\b/i, /collect request/i, /scan (the )?qr/i, /qr code/i, /पिन/, /receive (money|payment).*(pin|scan)/i, /paisa (lene|receive)/i], sign: "You never need to enter your UPI PIN or scan a QR code to receive money." },
  { type: "KYC fraud", weight: 3, patterns: [/\bkyc\b/i, /केवाईसी/, /pan.*(update|link)/i, /aadhaar.*(update|link|verify)/i, /account.*(block|suspend|band|freeze)/i, /खाता.*बंद/, /band ho jayega/i], sign: "Threat that your account will be blocked unless you update KYC — a classic fraud trick." },
  { type: "Fake bank message", weight: 3, patterns: [/\bbank\b/i, /बैंक/, /sbi|hdfc|icici|axis|rbi/i, /credit card/i, /debit card/i, /\bcvv\b/i, /net ?banking/i], sign: "Claims to be from a bank. Real banks don't ask for details over calls, SMS or WhatsApp." },
  { type: "Phishing", weight: 3, patterns: [/https?:\/\//i, /bit\.ly|tinyurl|wa\.me/i, /click (here|the link|on link)/i, /link (pe|par) click/i, /लिंक/, /\.apk\b/i, /download (this )?app/i, /anydesk|teamviewer|quicksupport/i, /screen ?shar/i], sign: "Asks you to click a link, install an app or share your screen — these can steal your data." },
  { type: "Impersonation", weight: 2, patterns: [/police|cbi|customs|court|income tax|cyber cell/i, /पुलिस/, /digital arrest/i, /fedex|courier|parcel/i, /electricity|bijli/i, /बिजली/, /customer care/i, /(i am|main) .*(officer|manager|executive)/i], sign: "Someone claims to be an official (police, courier, bank, utility). Officials never demand money or details on a call." },
  { type: "Pressure tactics", weight: 2, patterns: [/urgent|immediately|turant|jaldi|abhi|within \d+ (hours?|minutes?)|today only|last chance/i, /तुरंत|जल्दी/, /arrest|legal action|fine|penalty/i], sign: "Creates urgency or fear so you act without thinking." },
  { type: "Too good to be true", weight: 2, patterns: [/lottery|prize|won|winner|jeeta|lucky draw|cashback|reward|refund/i, /इनाम|लॉटरी/, /work from home|part[- ]time job|earn .* daily|task.*(like|rating)/i, /investment|double (your )?money|guaranteed return/i], sign: "Promises prizes, refunds, jobs or easy money — common bait." },
  { type: "Credential request", weight: 4, patterns: [/password|passcode/i, /पासवर्ड/, /card (number|details)/i, /\bcvv\b/i, /login (details|id)/i], sign: "Asks for passwords or card details. Never share these with anyone." },
  { type: "Payment request", weight: 2, patterns: [/pay (now|rs|₹|\d)|send money|transfer|processing fee|registration fee|paise bhejo|paise bhej/i, /₹\s?\d+|rs\.?\s?\d+/i], sign: "Asks you to pay or transfer money, often as a 'fee'." },
];

const STEPS: Record<string, string> = {
  "OTP theft": "Do not share any OTP, even if the caller knows your name or account details.",
  "UPI scam": "Never enter your UPI PIN to receive money. Decline unknown collect requests.",
  "KYC fraud": "Update KYC only by visiting your bank branch or the official bank app.",
  "Fake bank message": "Call your bank using the number printed on your card or official website.",
  Phishing: "Don't click links or install apps from the message. Never give screen-sharing access.",
  Impersonation: "Hang up and verify with the organisation through its official number.",
  "Credential request": "Never share passwords, card numbers or CVV. Change your password if you already did.",
};

export function analyseWithRules(text: string): Analysis {
  const found: Rule[] = [];
  const phrases = new Set<string>();
  for (const r of RULES) {
    let hit = false;
    for (const p of r.patterns) {
      const m = text.match(p);
      if (m && m[0].trim()) { hit = true; phrases.add(m[0].trim()); }
    }
    if (hit) found.push(r);
  }
  const score = found.reduce((s, r) => s + r.weight, 0);
  const risk: RiskLevel = score >= 6 ? "High" : score >= 3 ? "Medium" : "Low";
  const steps = found.map((r) => STEPS[r.type]).filter((s): s is string => Boolean(s));
  steps.push(
    risk === "Low"
      ? "Stay alert. If anyone later asks for OTP, PIN or passwords, stop and verify."
      : "If you lost money or shared details, call the Cyber Crime Helpline 1930 immediately and report at cybercrime.gov.in.",
  );
  if (risk !== "Low") steps.push("Block and report the number or sender. Tell a family member you trust.");
  return {
    risk,
    scamTypes: found.map((r) => r.type),
    summary:
      risk === "High"
        ? "This looks very likely to be a scam. Do not respond or share anything."
        : risk === "Medium"
          ? "This has some warning signs of a scam. Be careful and verify before acting."
          : "We didn't spot common scam signs, but that doesn't mean it is safe.",
    signs: found.length ? found.map((r) => r.sign) : ["No common scam keywords were found in your description."],
    dangerousPhrases: [...phrases].slice(0, 10),
    nextSteps: [...new Set(steps)],
    source: "rules",
  };
}
