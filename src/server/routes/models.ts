import type { Hono } from 'hono'
import type { ModelRegistry } from '../../antigravity/models.js'

export function registerModelsRoute(app: Hono, modelRegistry: ModelRegistry): void {
  app.get('/v1/models', (c) => c.json(modelRegistry.listOpenAIModels()))
}
