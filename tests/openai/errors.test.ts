import { describe, expect, it } from 'vitest'
import { openAIError } from '../../src/openai/errors.js'

describe('openAIError', () => {
  it('creates an OpenAI-compatible error response body', () => {
    expect(openAIError('Model not found: x', 'invalid_request_error', 'model_not_found')).toEqual({
      error: {
        message: 'Model not found: x',
        type: 'invalid_request_error',
        code: 'model_not_found',
      },
    })
  })
})
