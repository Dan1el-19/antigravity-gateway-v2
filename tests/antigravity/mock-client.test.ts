import { describe, expect, it } from 'vitest'
import { MockAntigravityClient } from '../../src/antigravity/mock-client.js'

describe('MockAntigravityClient', () => {
  it('returns a deterministic non-streaming response', async () => {
    const client = new MockAntigravityClient()
    const response = await client.sendChatCompletion({
      model: 'gemini-3.5-flash-high',
      messages: [{ role: 'user', content: 'Hello' }],
      stream: false,
    })

    expect(response.content).toContain('Mock Antigravity response')
    expect(response.finishReason).toBe('stop')
  })

  it('streams response deltas', async () => {
    const client = new MockAntigravityClient()
    const chunks: string[] = []

    for await (const chunk of client.streamChatCompletion({
      model: 'gemini-3.5-flash-high',
      messages: [{ role: 'user', content: 'Hello' }],
      stream: true,
    })) {
      chunks.push(chunk.content)
    }

    expect(chunks.join('')).toContain('Mock Antigravity response')
  })
})
