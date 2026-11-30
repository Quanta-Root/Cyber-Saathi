import { describe, it, expect } from "vitest";
import { analyseWithRules } from "../lib/scam-rules";

describe("rule-based fallback", () => {
  it("flags KYC + OTP as High", () => {
    expect(analyseWithRules("Your SBI account will be blocked, update KYC, share OTP urgently").risk).toBe("High");
  });
  it("flags Hinglish UPI PIN request", () => {
    const r = analyseWithRules("paisa receive karne ke liye UPI PIN daalo");
    expect(r.risk).not.toBe("Low");
  });
  it("benign message is Low", () => {
    expect(analyseWithRules("My friend invited me to dinner tomorrow").risk).toBe("Low");
  });
});
