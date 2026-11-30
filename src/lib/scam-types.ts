export type RiskLevel = "Low" | "Medium" | "High";
export interface Analysis {
  risk: RiskLevel;
  scamTypes: string[];
  summary: string;
  signs: string[];
  dangerousPhrases: string[];
  nextSteps: string[];
  source: "ai" | "rules";
}
