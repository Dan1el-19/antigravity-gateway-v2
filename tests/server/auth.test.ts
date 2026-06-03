import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

describe('auth middleware', () => {
  it('rejects missing authorization header', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/models')
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({
      error: {
        message: 'Missing Authorization bearer token',
        type: 'authentication_error',
        code: 'missing_api_key',
      },
    })
  })

  it('rejects invalid authorization header', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/models', {
      headers: { Authorization: 'Bearer wrong' },
    })
    expect(res.status).toBe(401)
  })
})
