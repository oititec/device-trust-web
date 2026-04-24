import { captureSnapshotEnriched } from "../infrastructure/browser/device/snapshot";
import { buildPrefixStable } from "../infrastructure/browser/device/prefix";
import { buildSuffixStable, buildSuffixVolatile } from "../infrastructure/browser/device/suffix";
import { generateDeviceToken } from "../infrastructure/browser/device/token";
import { upsertTokenHistory } from "../infrastructure/browser/device/history";
import type { DeviceSnapshot } from "../infrastructure/browser/device/snapshot";
import type { TokenResult } from "../infrastructure/browser/device/token";
import type { TokenHistoryEntry } from "../infrastructure/browser/device/history";

export type TokenPipelineResult = {
  snapshot: DeviceSnapshot;
  token: TokenResult;
  history: TokenHistoryEntry[];
};

export async function executeRefreshTokenPipeline(): Promise<TokenPipelineResult> {
  const snapshot = await captureSnapshotEnriched();
  const prefixStableObj = buildPrefixStable(snapshot);
  const suffixMutableObj = buildSuffixStable(snapshot);
  const volatileTierObj = buildSuffixVolatile(snapshot);
  const token = await generateDeviceToken(prefixStableObj, suffixMutableObj, volatileTierObj);
  const history = upsertTokenHistory(token, snapshot);
  return { snapshot, token, history };
}
