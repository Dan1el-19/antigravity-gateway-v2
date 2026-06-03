const SECRET_KEY_PATTERN = /authorization|cookie|set-cookie|access_token|refresh_token|id_token|api_key|proxy_api_key|bearer|oauth|session/i

export function redact<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => redact(item)) as T
  }

  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {}
    for (const [key, nestedValue] of Object.entries(value)) {
      output[key] = SECRET_KEY_PATTERN.test(key) ? '<redacted>' : redact(nestedValue)
    }
    return output as T
  }

  return value
}
