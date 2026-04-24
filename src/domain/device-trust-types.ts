export const RISK_FLAGS = [
  "automation_detected",
  "advanced_automation_detected",
  "headless_browser",
  "devtools_open",
  "environment_instability",
  "session_environment_change",
  "canvas_spoofing_suspected",
  "webgl_ua_mismatch",
  "token_churn_detected",
  "seed_reset_detected",
  "prefix_instability_detected",
  "suffix_churn_detected",
  "abnormal_change_pattern",
] as const;

export type RiskFlag = (typeof RISK_FLAGS)[number];

export type TrustAnalysisResult = {
  trustScore: number;
  environmentId: string;
  riskFlags: RiskFlag[];
  platform: "web";
  scoreBreakdown: ScoreBreakdown;
};

export type DetectionSignal = {
  riskFlags: RiskFlag[];
  scorePenalty: number;
};

export type ScoreAdjustment = {
  flag: RiskFlag;
  impact: number;
  label: string;
};

export type ScoreBreakdown = {
  baseScore: number;
  totalAdjustments: number;
  finalScore: number;
  adjustments: ScoreAdjustment[];
};
