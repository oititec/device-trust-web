import { clearTokenHistory } from "./history"
import { clearSeed } from "./seed"
import { clearSimulationFlags } from "./simulation"
import { clearEnvironmentStabilityPersistence } from "./stability-analyzer"

export function clearDeviceTrustPersistence(): void {
  if (typeof window === "undefined") return
  try {
    clearTokenHistory()
    clearSeed()
    clearSimulationFlags()
    clearEnvironmentStabilityPersistence()
  } catch {
    /* storage bloqueado / modo privado */
  }
}
