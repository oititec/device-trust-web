import type { RiskFlag, ScoreAdjustment, ScoreBreakdown } from "./device-trust-types";

const PENALTY_BY_FLAG: Record<RiskFlag, number> = {
  automation_detected: 30,
  advanced_automation_detected: 35,
  headless_browser: 25,
  devtools_open: 10,
  environment_instability: 10,
  session_environment_change: 10,
  canvas_spoofing_suspected: 15,
  webgl_ua_mismatch: 15,
  token_churn_detected: 8,
  seed_reset_detected: 12,
  prefix_instability_detected: 10,
  suffix_churn_detected: 6,
  abnormal_change_pattern: 12,
};

const FLAG_LABEL: Record<RiskFlag, string> = {
  automation_detected: "Automação básica detectada",
  advanced_automation_detected: "Automação evasiva detectada",
  headless_browser: "Navegador headless detectado",
  devtools_open: "DevTools aberto",
  environment_instability: "Instabilidade de ambiente",
  session_environment_change: "Mudança de ambiente na sessão",
  canvas_spoofing_suspected: "Suspeita de spoofing de canvas",
  webgl_ua_mismatch: "Inconsistência entre UA e WebGL",
  token_churn_detected: "Volatilidade elevada de token",
  seed_reset_detected: "Reset de seed detectado",
  prefix_instability_detected: "Instabilidade de prefixo do token",
  suffix_churn_detected: "Mudanças frequentes de sufixo",
  abnormal_change_pattern: "Padrão anormal de mudanças de token",
};

export function calculateTrustScore(flags: RiskFlag[]) {
  return calculateTrustScoreBreakdown(flags).finalScore;
}

export function calculateTrustScoreBreakdown(flags: RiskFlag[]): ScoreBreakdown {
  const baseScore = 100;
  const uniqueFlags = Array.from(new Set(flags));
  const adjustments: ScoreAdjustment[] = uniqueFlags.map((flag) => ({
    flag,
    impact: -PENALTY_BY_FLAG[flag],
    label: FLAG_LABEL[flag],
  }));
  const totalAdjustments = adjustments.reduce((acc, item) => acc + item.impact, 0);
  const finalScore = Math.max(0, Math.min(100, baseScore + totalAdjustments));

  return {
    baseScore,
    totalAdjustments,
    finalScore,
    adjustments,
  };
}
