import { generateResponse } from "@lovable.dev/ai-gateway";
import type { Analysis } from "./scam-types";

const arr = { type: "array", items: { type: "string" } } as const;
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["risk", "scamTypes", "summary", "signs", "dangerousPhrases", "nextSteps"],
  properties: {
    risk: { type: "string", enum: ["Low", "Medium", "High"] },
    scamTypes: arr, summary: { type: "string" }, signs: arr, dangerousPhrases: arr, nextSteps: arr,
  },
};

const INSTRUCTIONS = `You are CyberSaathi, a friendly cyber-safety helper for ordinary people in India.
The user describes a suspicious message, call or situation (English, Hindi or Hinglish).
Assess scam risk (fake bank messages, KYC fraud, OTP theft, UPI scams, phishing, impersonation, digital arrest, job/investment scams, etc.).
Rules: use very simple words, no jargon. Never ask for OTP, PIN, passwords or bank details. Do not claim you checked any database, number or link — you only read the description.
dangerousPhrases: copy short exact phrases from the user's text that are risky (must appear verbatim in the text).
signs: 2-5 short plain explanations. nextSteps: 3-5 practical steps; for Medium/High mention helpline 1930 and cybercrime.gov.in if money or details may have been shared.
summary: one or two sentences. Reply language: LANG.`;

export async function analyseWithAI(text: string, lang: "en" | "hi"): Promise<Analysis> {
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: INSTRUCTIONS.replace("LANG", lang === "hi" ? "Hindi (Devanagari), simple everyday Hindi" : "simple English"),
    input: text,
    text: { format: { type: "json_schema", name: "scam_analysis", schema, strict: true } },
  });
  let out = "";
  const items = (res as unknown as { output?: unknown[] }).output ?? [];
  for (const item of items) {
    const content = (item as { content?: unknown[] }).content ?? [];
    for (const c of content) {
      const t = c as { type?: string; text?: string };
      if (t.type === "output_text" && t.text) out += t.text;
    }
  }
  const parsed = JSON.parse(out) as Omit<Analysis, "source">;
  parsed.dangerousPhrases = parsed.dangerousPhrases.filter((p) => text.toLowerCase().includes(p.toLowerCase()));
  return { ...parsed, source: "ai" };
}
