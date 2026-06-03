import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

describe('GET /v1/models', () => {
  it('returns OpenAI-compatible models with auth', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/models', {
      headers: { Authorization: 'Bearer local-dev-key' },
    })

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.object).toBe('list')
    expect(body.data.some((model: { id: string }) => model.id === 'gemini-3.5-flash-high')).toBe(true)
  })
})
