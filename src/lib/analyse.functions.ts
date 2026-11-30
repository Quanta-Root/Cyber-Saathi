import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { analyseWithAI } from "./analyse.server";
import { analyseWithRules } from "./scam-rules";
import type { Analysis } from "./scam-types";

export const analyseSituation = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().trim().min(3).max(4000), lang: z.enum(["en", "hi"]) }).parse(d))
  .handler(async ({ data }): Promise<Analysis & { note?: string }> => {
    try {
      return await analyseWithAI(data.text, data.lang);
    } catch (e) {
      console.error("AI analysis failed, using rules", e);
      return { ...analyseWithRules(data.text), note: "AI was unavailable, so a simpler keyword check was used." };
    }
  });
