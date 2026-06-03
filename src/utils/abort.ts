export function createTimeoutSignal(timeoutMs: number): AbortController {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs)
  controller.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true })
  return controller
}
