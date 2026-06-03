import type { Hono } from 'hono'
import type { ModelRegistry } from '../../antigravity/models.js'

export function registerDebugRoute(app: Hono, modelRegistry: ModelRegistry): void {
  app.get('/debug/models', (c) => c.json({ models: modelRegistry.listModels() }))
}
