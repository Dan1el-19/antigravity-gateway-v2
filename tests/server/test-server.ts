import { createServer } from '../../src/server/create-server.js'
import { MockAntigravityClient } from '../../src/antigravity/mock-client.js'
import { createMockModelRegistry } from '../../src/antigravity/models.js'

export function createTestServer() {
  return createServer({
    proxyApiKey: 'local-dev-key',
    defaultModel: 'gemini-3.5-flash-high',
    modelRegistry: createMockModelRegistry('gemini-3.5-flash-high'),
    antigravityClient: new MockAntigravityClient(),
    logLevel: 'silent',
    maxConcurrentRequests: 4,
    requestTimeoutMs: 600000,
  })
}
