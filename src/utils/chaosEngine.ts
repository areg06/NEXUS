/**
 * Chaos Engine Utilities
 * 
 * Provides failure injection mechanisms to simulate real-world production 
 * environments (e.g., latency, dropped packets, main thread starvation).
 */

interface ChaosConfig {
  /** Probability (0 to 1) of dropping the request entirely (rejecting the promise) */
  dropProbability?: number;
  /** Probability (0 to 1) of returning a 5xx error */
  errorProbability?: number;
  /** Base latency to add to all requests in ms */
  baseLatencyMs?: number;
  /** Maximum additional random jitter in ms */
  jitterMs?: number;
}

const DEFAULT_CONFIG: ChaosConfig = {
  dropProbability: 0,
  errorProbability: 0,
  baseLatencyMs: 0,
  jitterMs: 0,
};

/**
 * A wrapper around the native fetch API that randomly injects network chaos.
 * 
 * @param input The URL or Request object
 * @param init The fetch init options
 * @param config The chaos configuration parameters
 */
export async function fetchWithChaos(
  input: RequestInfo | URL,
  init?: RequestInit,
  config: ChaosConfig = DEFAULT_CONFIG
): Promise<Response> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  
  // 1. Simulate Latency + Jitter
  const latency = (finalConfig.baseLatencyMs ?? 0) + Math.random() * (finalConfig.jitterMs ?? 0);
  if (latency > 0) {
    await new Promise((resolve) => setTimeout(resolve, latency));
  }

  // 2. Simulate Dropped Packets (Total Network Failure)
  if (Math.random() < (finalConfig.dropProbability ?? 0)) {
    throw new Error("ChaosEngine: Simulated network packet loss (ERR_CONNECTION_TIMED_OUT)");
  }

  // 3. Simulate 5xx Server Errors
  if (Math.random() < (finalConfig.errorProbability ?? 0)) {
    return new Response(JSON.stringify({ error: "Simulated 503 Service Unavailable" }), {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "application/json" },
    });
  }

  // 4. Pass through to actual fetch if surviving chaos
  return fetch(input, init);
}

/**
 * Synchronously blocks the main thread to simulate CPU starvation, 
 * layout thrashing, or heavy synchronous computations.
 * 
 * @param durationMs How long to completely lock the main thread.
 */
export function simulateMainThreadJank(durationMs: number): void {
  const start = performance.now();
  while (performance.now() - start < durationMs) {
    // Synchronous busy-wait to intentionally starve the event loop
  }
}
