import { analyzeTrustFull, analyzeTrustLight } from "../application/trust-analysis.use-case";
import { executeRefreshTokenPipeline } from "../application/refresh-token-pipeline.use-case";
import type { TrustAnalysisResult } from "../domain/device-trust-types";

export type CertifaceTrustBackgroundMode = "light" | "full";

export type CertifaceTrustInitOptions = {
  /**
   * Intervalo em ms para execução em background. `0` desativa o timer.
   * Modo `light` evita canvas/WebGL/fingerprint a cada tick (menor custo de CPU).
   * Modo `full` executa a mesma análise de `analyzeNow` em cada tick (mais pesado).
   */
  backgroundIntervalMs?: number;
  backgroundMode?: CertifaceTrustBackgroundMode;
  onTrustResult?: (result: TrustAnalysisResult) => void;
  /**
   * Se > 0, reexecuta `analyzeTrustFull` com debounce ao redimensionar janela ou
   * `visualViewport` (abrir/fechar DevTools costuma disparar isso).
   */
  reanalyzeOnViewportChangeMs?: number;
};

export type CertifaceTrustHandle = {
  analyzeNow: () => Promise<TrustAnalysisResult>;
  refreshTokenPipeline: typeof executeRefreshTokenPipeline;
  getLastTrust: () => TrustAnalysisResult | null;
  dispose: () => void;
};

export function init(options?: CertifaceTrustInitOptions): CertifaceTrustHandle {
  const backgroundIntervalMs = options?.backgroundIntervalMs ?? 0;
  const backgroundMode = options?.backgroundMode ?? "light";
  const viewportDebounceMs = options?.reanalyzeOnViewportChangeMs ?? 0;
  let lastTrust: TrustAnalysisResult | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let viewportTimer: ReturnType<typeof setTimeout> | null = null;
  let removeViewportListeners: (() => void) | null = null;

  const scheduleViewportReanalyze = () => {
    if (viewportDebounceMs <= 0) return;
    if (viewportTimer !== null) clearTimeout(viewportTimer);
    viewportTimer = setTimeout(() => {
      viewportTimer = null;
      void (async () => {
        try {
          const result = await analyzeTrustFull();
          lastTrust = result;
          options?.onTrustResult?.(result);
        } catch {
          /* fail-safe */
        }
      })();
    }, viewportDebounceMs);
  };

  if (typeof window !== "undefined" && viewportDebounceMs > 0) {
    const onViewportSignal = () => {
      scheduleViewportReanalyze();
    };
    window.addEventListener("resize", onViewportSignal);
    window.visualViewport?.addEventListener("resize", onViewportSignal);
    removeViewportListeners = () => {
      window.removeEventListener("resize", onViewportSignal);
      window.visualViewport?.removeEventListener("resize", onViewportSignal);
    };
  }

  const runBackgroundTick = async () => {
    try {
      const result =
        backgroundMode === "full"
          ? await analyzeTrustFull()
          : await analyzeTrustLight(
              lastTrust &&
                lastTrust.environmentId !== "browser_hash_unavailable" &&
                lastTrust.environmentId !== "pending_full_environment_scan"
                ? lastTrust.environmentId
                : null
            );
      lastTrust = result;
      options?.onTrustResult?.(result);
    } catch {
      /* fail-safe */
    }
  };

  if (backgroundIntervalMs > 0) {
    timer = setInterval(() => {
      void runBackgroundTick();
    }, backgroundIntervalMs);
  }

  return {
    analyzeNow: async () => {
      const result = await analyzeTrustFull();
      lastTrust = result;
      options?.onTrustResult?.(result);
      return result;
    },
    refreshTokenPipeline: executeRefreshTokenPipeline,
    getLastTrust: () => lastTrust,
    dispose: () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
      if (viewportTimer !== null) {
        clearTimeout(viewportTimer);
        viewportTimer = null;
      }
      removeViewportListeners?.();
      removeViewportListeners = null;
    },
  };
}
