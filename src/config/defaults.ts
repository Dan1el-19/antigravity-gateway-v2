export const DEFAULT_CONFIG = {
  host: '127.0.0.1',
  port: 55990,
  defaultModel: 'gemini-3.5-flash-high',
  agyConfigDir: '~/.gemini/antigravity-cli',
  logLevel: 'info',
  requestTimeoutMs: 600000,
  maxConcurrentRequests: 4,
} as const

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal' | 'silent'
