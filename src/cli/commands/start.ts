import { serve } from '@hono/node-server'
import type { AppConfig } from '../../config/load-config.js'
import { createServer } from '../../server/create-server.js'
import { MockAntigravityClient } from '../../antigravity/mock-client.js'
import { createMockModelRegistry } from '../../antigravity/models.js'

export function start(config: AppConfig): void {
  if (!config.proxyApiKey) {
    throw new Error('PROXY_API_KEY or --api-key is required')
  }

  const app = createServer({
    proxyApiKey: config.proxyApiKey,
    defaultModel: config.defaultModel,
    modelRegistry: createMockModelRegistry(config.defaultModel),
    antigravityClient: new MockAntigravityClient(),
    logLevel: config.logLevel,
    requestTimeoutMs: config.requestTimeoutMs,
    maxConcurrentRequests: config.maxConcurrentRequests,
  })

  const server = serve({ fetch: app.fetch, hostname: config.host, port: config.port })
  console.log(`antigravity-openai-proxy listening on http://${config.host}:${config.port}`)

  process.on('SIGINT', () => {
    server.close()
    process.exit(0)
  })
  process.on('SIGTERM', () => {
    server.close()
    process.exit(0)
  })
}