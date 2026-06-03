import { describe, expect, it } from 'vitest'
import { loadConfig } from '../../src/config/load-config.js'

describe('loadConfig', () => {
  it('uses defaults when no env or flags are provided', () => {
    const config = loadConfig({ env: {}, flags: {} })

    expect(config.host).toBe('127.0.0.1')
    expect(config.port).toBe(55990)
    expect(config.defaultModel).toBe('gemini-3.5-flash-high')
    expect(config.agyConfigDir).toContain('.gemini/antigravity-cli')
    expect(config.logLevel).toBe('info')
    expect(config.requestTimeoutMs).toBe(600000)
    expect(config.maxConcurrentRequests).toBe(4)
  })

  it('prefers env over defaults', () => {
    const config = loadConfig({
      env: {
        HOST: '127.0.0.2',
        PORT: '55991',
        PROXY_API_KEY: 'env-key',
        DEFAULT_MODEL: 'env-model',
        AGY_CONFIG_DIR: '~/custom-agy',
        LOG_LEVEL: 'debug',
        REQUEST_TIMEOUT_MS: '1234',
        MAX_CONCURRENT_REQUESTS: '2',
      },
      flags: {},
    })

    expect(config.host).toBe('127.0.0.2')
    expect(config.port).toBe(55991)
    expect(config.proxyApiKey).toBe('env-key')
    expect(config.defaultModel).toBe('env-model')
    expect(config.agyConfigDir).toContain('custom-agy')
    expect(config.logLevel).toBe('debug')
    expect(config.requestTimeoutMs).toBe(1234)
    expect(config.maxConcurrentRequests).toBe(2)
  })

  it('prefers flags over env', () => {
    const config = loadConfig({
      env: {
        HOST: '127.0.0.2',
        PORT: '55991',
        PROXY_API_KEY: 'env-key',
      },
      flags: {
        host: '127.0.0.3',
        port: 55992,
        apiKey: 'flag-key',
      },
    })

    expect(config.host).toBe('127.0.0.3')
    expect(config.port).toBe(55992)
    expect(config.proxyApiKey).toBe('flag-key')
  })

  it('rejects invalid numbers', () => {
    expect(() =>
      loadConfig({ env: { PORT: 'not-a-number' }, flags: {} }),
    ).toThrow('PORT must be a positive integer')
  })
})
