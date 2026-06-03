import type { OpenAIModel, OpenAIModelList } from '../openai/types.js'

export interface AntigravityModel {
  id: string
  ownedBy: string
  aliases: string[]
}

export interface ModelRegistry {
  listModels(): AntigravityModel[]
  listOpenAIModels(): OpenAIModelList
  resolveModel(model: string): AntigravityModel | undefined
}

export function createMockModelRegistry(defaultModel: string): ModelRegistry {
  const models: AntigravityModel[] = [
    { id: 'gemini-3.5-flash-high', ownedBy: 'antigravity', aliases: ['gpt-4o', 'gpt-4.1'] },
    { id: 'gemini-3.5-flash-medium', ownedBy: 'antigravity', aliases: [] },
    { id: 'gemini-3.5-flash', ownedBy: 'antigravity', aliases: [] },
    { id: 'claude-sonnet', ownedBy: 'antigravity', aliases: [] },
  ]

  if (!models.some((model) => model.id === defaultModel)) {
    models.unshift({ id: defaultModel, ownedBy: 'antigravity', aliases: [] })
  }

  return {
    listModels() {
      return models
    },
    listOpenAIModels() {
      return {
        object: 'list',
        data: models.map<OpenAIModel>((model) => ({
          id: model.id,
          object: 'model',
          created: 0,
          owned_by: model.ownedBy,
        })),
      }
    },
    resolveModel(modelName: string) {
      return models.find((model) => model.id === modelName || model.aliases.includes(modelName))
    },
  }
}
