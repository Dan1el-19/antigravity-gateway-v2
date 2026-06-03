import { Hono } from 'hono'
import type { AntigravityClient } from '../antigravity/client.js'
import type { ModelRegistry } from '../antigravity/models.js'
import { authMiddleware } from './middleware/auth.js'
import { createLogger, loggingMiddleware } from './middleware/logging.js'
import { installErrorHandler } from './middleware/errors.js'
import { registerHealthRoute } from './routes/health.js'
import { registerModelsRoute } from './routes/models.js'
import { registerDebugRoute } from './routes/debug.js'
import { registerChatCompletionsRoute } from './routes/chat-completions.js'

export interface CreateServerOptions {
  proxyApiKey?: string
  defaultModel: string
  modelRegistry: ModelRegistry
  antigravityClient: AntigravityClient
  logLevel: string
  requestTimeoutMs: number
  maxConcurrentRequests: number
}

export function createServer(options: CreateServerOptions): Hono {
  const app = new Hono()
  const logger = createLogger(options.logLevel)

  installErrorHandler(app)
  app.use('*', loggingMiddleware(logger))
  registerHealthRoute(app)
  app.use('/v1/*', authMiddleware(options.proxyApiKey))
  app.use('/debug/*', authMiddleware(options.proxyApiKey))
  registerModelsRoute(app, options.modelRegistry)
  registerDebugRoute(app, options.modelRegistry)
  registerChatCompletionsRoute({
    app,
    modelRegistry: options.modelRegistry,
    antigravityClient: options.antigravityClient,
    requestTimeoutMs: options.requestTimeoutMs,
    maxConcurrentRequests: options.maxConcurrentRequests,
  })

  return app
}
