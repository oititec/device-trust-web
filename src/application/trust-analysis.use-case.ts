import { detectBasicAutomation } from "../infrastructure/browser/device/automation-detector";
import { detectAdvancedAutomation } from "../infrastructure/browser/device/advanced-selenium-detector";
import { detectDevTools } from "../infrastructure/browser/device/devtools-detector";
import { generateFingerprintData } from "../infrastructure/browser/device/fingerprint-generator";
import { analyzeEnvironmentStability } from "../infrastructure/browser/device/stability-analyzer";
import { detectTokenBehavior } from "../infrastructure/browser/device/token-behavior-detector";
import { calculateTrustScore, calculateTrustScoreBreakdown } from "../domain/score-calculator";
import { getSimulationFlags } from "../infrastructure/browser/device/simulation";
import { isLikelyForcedMobileViewportContext } from "../infrastructure/browser/device/responsive-design-mode";
import type { RiskFlag, TrustAnalysisResult } from "../domain/device-trust-types";

function pushUnique(flags: RiskFlag[], flag: RiskFlag) {
  if (!flags.includes(flag)) flags.push(flag);
}

function detectCanvasSpoofing(canvasHash: string) {
  if (canvasHash === "na") return false;
  return /^(a|0){8,}/i.test(canvasHash);
}

function userAgentLooksLikeNativeSafari(ua: string): boolean {
  const l = ua.toLowerCase();
  if (!l.includes("safari")) return false;
  return !/\b(chrome|chromium|crios|edg[aie]?|opr)\//i.test(ua);
}

function detectWebglUaMismatch(userAgent: string, webglRenderer: string, webglVendor: string) {
  const ua = userAgent.toLowerCase();
  const renderer = `${webglRenderer} ${webglVendor}`.toLowerCase();
  if (renderer.includes("na")) return false;
  if (ua.includes("firefox") && renderer.includes("swiftshader")) return true;
  if (userAgentLooksLikeNativeSafari(userAgent) && renderer.includes("angle")) return true;
  if (ua.includes("headlesschrome") && !renderer.includes("swiftshader")) return true;
  return false;
}

export function neutralTrustResult(): TrustAnalysisResult {
  return {
    trustScore: 100,
    environmentId: "browser_hash_unavailable",
    riskFlags: [],
    platform: "web",
    scoreBreakdown: {
      baseScore: 100,
      totalAdjustments: 0,
      finalScore: 100,
      adjustments: [],
    },
  };
}

async function analyzeTrustFullInternal(): Promise<TrustAnalysisResult> {
  const flags: RiskFlag[] = [];

  const basic = detectBasicAutomation();
  for (const flag of basic.riskFlags) pushUnique(flags, flag);

  const advanced = detectAdvancedAutomation();
  for (const flag of advanced.riskFlags) pushUnique(flags, flag);

  const devtools = detectDevTools();
  for (const flag of devtools.riskFlags) pushUnique(flags, flag);

  const fingerprintData = await generateFingerprintData();
  const ua = navigator.userAgent ?? "";
  const forcedMobileViewport = isLikelyForcedMobileViewportContext();
  const devtoolsOpen = devtools.riskFlags.includes("devtools_open");
  const freezeEnvironmentHistory = devtoolsOpen || forcedMobileViewport;
  const skipWebglUaMismatchHeuristic =
    forcedMobileViewport || (devtoolsOpen && /Android|iPhone|iPod|webOS/i.test(ua));

  if (detectCanvasSpoofing(fingerprintData.canvasHash)) {
    pushUnique(flags, "canvas_spoofing_suspected");
  }

  if (
    !skipWebglUaMismatchHeuristic &&
    detectWebglUaMismatch(ua, fingerprintData.webglRenderer, fingerprintData.webglVendor)
  ) {
    pushUnique(flags, "webgl_ua_mismatch");
  }

  const stability = analyzeEnvironmentStability(fingerprintData.environmentId, {
    frozen: freezeEnvironmentHistory,
  });
  for (const flag of stability.riskFlags) pushUnique(flags, flag);

  const tokenBehavior = detectTokenBehavior();
  for (const flag of tokenBehavior.riskFlags) pushUnique(flags, flag);

  const simulationFlags = getSimulationFlags();
  for (const flag of simulationFlags) pushUnique(flags, flag);

  const trustScore = calculateTrustScore(flags);
  const scoreBreakdown = calculateTrustScoreBreakdown(flags);

  return {
    trustScore,
    environmentId: fingerprintData.environmentId,
    riskFlags: flags,
    platform: "web",
    scoreBreakdown,
  };
}

export async function analyzeTrustLight(
  lastKnownEnvironmentId: string | null
): Promise<TrustAnalysisResult> {
  const flags: RiskFlag[] = [];

  const basic = detectBasicAutomation();
  for (const flag of basic.riskFlags) pushUnique(flags, flag);

  const advanced = detectAdvancedAutomation();
  for (const flag of advanced.riskFlags) pushUnique(flags, flag);

  const devtools = detectDevTools();
  for (const flag of devtools.riskFlags) pushUnique(flags, flag);

  const tokenBehavior = detectTokenBehavior();
  for (const flag of tokenBehavior.riskFlags) pushUnique(flags, flag);

  const simulationFlags = getSimulationFlags();
  for (const flag of simulationFlags) pushUnique(flags, flag);

  const trustScore = calculateTrustScore(flags);
  const scoreBreakdown = calculateTrustScoreBreakdown(flags);

  return {
    trustScore,
    environmentId:
      lastKnownEnvironmentId && lastKnownEnvironmentId !== "browser_hash_unavailable"
        ? lastKnownEnvironmentId
        : "pending_full_environment_scan",
    riskFlags: flags,
    platform: "web",
    scoreBreakdown,
  };
}

export async function analyzeTrustFull(): Promise<TrustAnalysisResult> {
  try {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
      return neutralTrustResult();
    }
    return await analyzeTrustFullInternal();
  } catch {
    return neutralTrustResult();
  }
}
