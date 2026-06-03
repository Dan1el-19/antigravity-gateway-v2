import { describe, expect, it } from 'vitest'
import { chatCompletionRequestSchema } from '../../src/openai/schemas.js'

describe('chatCompletionRequestSchema', () => {
  it('accepts a minimal chat completion request', () => {
    const result = chatCompletionRequestSchema.parse({
      model: 'gemini-3.5-flash-high',
      messages: [{ role: 'user', content: 'Hello' }],
    })

    expect(result.stream).toBe(false)
  })

  it('rejects an empty messages array', () => {
    expect(() =>
      chatCompletionRequestSchema.parse({ model: 'x', messages: [] }),
    ).toThrow()
  })
})
