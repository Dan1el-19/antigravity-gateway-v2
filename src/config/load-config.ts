import { DEFAULT_CONFIG, type LogLevel } from './defaults.js'
import { readPositiveInteger, type Env } from '../utils/env.js'
import { expandTilde } from '../utils/paths.js'

export interface ConfigFlags {
  host?: string
  port?: number
  apiKey?: string
  defaultModel?: string
  configDir?: string
  logLevel?: LogLevel
  requestTimeoutMs?: number
  maxConcurrentRequests?: number
}

export interface LoadConfigInput {
  env: Env
  flags: ConfigFlags
}

export interface AppConfig {
  host: string
  port: number
  proxyApiKey?: string | undefined
  defaultModel: string
  agyConfigDir: string
  logLevel: LogLevel
  requestTimeoutMs: number
  maxConcurrentRequests: number
}

export function loadConfig(input: LoadConfigInput): AppConfig {
  const env = input.env
  const flags = input.flags

  const port = flags.port ?? readPositiveInteger('PORT', env.PORT) ?? DEFAULT_CONFIG.port
  const requestTimeoutMs =
    flags.requestTimeoutMs ??
    readPositiveInteger('REQUEST_TIMEOUT_MS', env.REQUEST_TIMEOUT_MS) ??
    DEFAULT_CONFIG.requestTimeoutMs
  const maxConcurrentRequests =
    flags.maxConcurrentRequests ??
    readPositiveInteger('MAX_CONCURRENT_REQUESTS', env.MAX_CONCURRENT_REQUESTS) ??
    DEFAULT_CONFIG.maxConcurrentRequests

  return {
    host: flags.host ?? env.HOST ?? DEFAULT_CONFIG.host,
    port,
    proxyApiKey: flags.apiKey ?? env.PROXY_API_KEY,
    defaultModel: flags.defaultModel ?? env.DEFAULT_MODEL ?? DEFAULT_CONFIG.defaultModel,
    agyConfigDir: expandTilde(flags.configDir ?? env.AGY_CONFIG_DIR ?? DEFAULT_CONFIG.agyConfigDir),
    logLevel: flags.logLevel ?? (env.LOG_LEVEL as LogLevel | undefined) ?? DEFAULT_CONFIG.logLevel,
    requestTimeoutMs,
    maxConcurrentRequests,
  }
}
