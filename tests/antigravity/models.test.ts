import { describe, expect, it } from 'vitest'
import { createMockModelRegistry } from '../../src/antigravity/models.js'

describe('createMockModelRegistry', () => {
  it('returns OpenAI-compatible model list entries', () => {
    const registry = createMockModelRegistry('gemini-3.5-flash-high')
    expect(registry.listOpenAIModels().data[0]).toEqual({
      id: 'gemini-3.5-flash-high',
      object: 'model',
      created: 0,
      owned_by: 'antigravity',
    })
  })

  it('resolves aliases', () => {
    const registry = createMockModelRegistry('gemini-3.5-flash-high')
    expect(registry.resolveModel('gpt-4o')?.id).toBe('gemini-3.5-flash-high')
    expect(registry.resolveModel('gpt-4.1')?.id).toBe('gemini-3.5-flash-high')
  })

  it('returns undefined for unknown models', () => {
    const registry = createMockModelRegistry('gemini-3.5-flash-high')
    expect(registry.resolveModel('missing')).toBeUndefined()
  })
})
