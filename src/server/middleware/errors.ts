import type { Hono } from 'hono'
import { ZodError } from 'zod'
import { OpenAIHttpError, openAIError } from '../../openai/errors.js'

export function installErrorHandler(app: Hono): void {
  app.onError((error, c) => {
    if (error instanceof OpenAIHttpError) {
      return c.json(openAIError(error.message, error.type, error.code), error.status as 400 | 401 | 404 | 429 | 500)
    }
    if (error instanceof ZodError) {
      return c.json(openAIError(error.message, 'invalid_request_error', 'invalid_request'), 400)
    }
    return c.json(openAIError('Internal server error', 'api_error', 'internal_error'), 500)
  })
}
