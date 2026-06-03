import { describe, expect, it } from 'vitest'
import { redact } from '../../src/utils/redact.js'

describe('redact', () => {
  it('redacts secret-looking keys recursively', () => {
    const value = redact({
      authorization: 'Bearer abc',
      nested: {
        refresh_token: 'secret',
        safe: 'visible',
      },
      list: [{ api_key: 'key' }],
    })

    expect(value).toEqual({
      authorization: '<redacted>',
      nested: {
        refresh_token: '<redacted>',
        safe: 'visible',
      },
      list: [{ api_key: '<redacted>' }],
    })
  })
})
