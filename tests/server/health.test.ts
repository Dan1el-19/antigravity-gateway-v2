import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

describe('GET /health', () => {
  it('does not require auth', async () => {
    const app = createTestServer()
    const res = await app.request('/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })
})
