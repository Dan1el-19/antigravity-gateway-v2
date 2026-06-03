import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

const headers = {
  Authorization: 'Bearer local-dev-key',
  'Content-Type': 'application/json',
}

describe('POST /v1/chat/completions', () => {
  it('returns non-streaming OpenAI-compatible response', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'gemini-3.5-flash-high',
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.object).toBe('chat.completion')
    expect(body.choices[0].message.content).toContain('Mock Antigravity response')
  })

  it('returns model_not_found for unknown model', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'missing-model',
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      error: {
        message: 'Model not found: missing-model',
        type: 'invalid_request_error',
        code: 'model_not_found',
      },
    })
  })

  it('returns streaming OpenAI-compatible SSE response', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'gemini-3.5-flash-high',
        stream: true,
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/event-stream')
    const text = await res.text()
    expect(text).toContain('data: {')
    expect(text).toContain('chat.completion.chunk')
    expect(text).toContain('data: [DONE]')
  })
})
