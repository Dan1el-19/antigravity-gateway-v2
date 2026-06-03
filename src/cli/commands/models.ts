import { createMockModelRegistry } from '../../antigravity/models.js'

export function printModels(defaultModel: string): void {
  const registry = createMockModelRegistry(defaultModel)
  for (const model of registry.listModels()) {
    console.log(model.id)
  }
}