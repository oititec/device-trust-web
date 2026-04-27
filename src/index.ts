export {
  init,
  type CertifaceTrustInitOptions,
  type CertifaceTrustHandle,
  type CertifaceTrustBackgroundMode,
} from "./public/init";
export {
  RISK_FLAGS,
  type RiskFlag,
  type TrustAnalysisResult,
  type DetectionSignal,
  type ScoreAdjustment,
  type ScoreBreakdown,
} from "./domain/device-trust-types";
export { calculateTrustScore, calculateTrustScoreBreakdown } from "./domain/score-calculator";
export { analyzeTrustFull, analyzeTrustLight, neutralTrustResult } from "./application/trust-analysis.use-case";
export { clearEnvironmentStabilityPersistence } from "./infrastructure/browser/device/stability-analyzer";
export { clearSeed } from "./infrastructure/browser/device/seed";
export {
  executeRefreshTokenPipeline,
  type TokenPipelineResult,
} from "./application/refresh-token-pipeline.use-case";
export { captureSnapshotEnriched, captureSnapshot } from "./infrastructure/browser/device/snapshot";
export type { DeviceSnapshot } from "./infrastructure/browser/device/snapshot";
export {
  loadTokenHistory,
  clearTokenHistory,
  upsertTokenHistory,
  TOKEN_HISTORY_STORAGE_KEY,
} from "./infrastructure/browser/device/history";
export type { TokenHistoryEntry } from "./infrastructure/browser/device/history";
export type { TokenResult, TokenSegments } from "./infrastructure/browser/device/token";
export { generateDeviceToken } from "./infrastructure/browser/device/token";
export { buildPrefixStable } from "./infrastructure/browser/device/prefix";
export { buildSuffixStable, buildSuffixVolatile } from "./infrastructure/browser/device/suffix";
export { parseCapabilities } from "./infrastructure/browser/device/capabilities";
export type { CapabilityItem } from "./infrastructure/browser/device/capabilities";
export {
  setSimulationFlags,
  clearSimulationFlags,
  getSimulationFlags,
} from "./infrastructure/browser/device/simulation";
export { clearDeviceTrustPersistence } from "./infrastructure/browser/device/clear-persistence";

import { analyzeTrustFull } from "./application/trust-analysis.use-case";

export const DeviceTrust = {
  analyze: analyzeTrustFull,
};
