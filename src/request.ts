const requestTimeoutMs = 8_000;

export function requestSignal(signal: AbortSignal) {
  return AbortSignal.any([signal, AbortSignal.timeout(requestTimeoutMs)]);
}
