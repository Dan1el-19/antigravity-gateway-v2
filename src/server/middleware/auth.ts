import type { MiddlewareHandler } from 'hono'
import { openAIError } from '../../openai/errors.js'

export function authMiddleware(apiKey: string | undefined): MiddlewareHandler {
  return async (c, next) => {
    const authorization = c.req.header('authorization')
    if (!apiKey) {
      return c.json(openAIError('Proxy API key is not configured', 'authentication_error', 'proxy_api_key_missing'), 500)
    }
    if (!authorization?.startsWith('Bearer ')) {
      return c.json(openAIError('Missing Authorization bearer token', 'authentication_error', 'missing_api_key'), 401)
    }
    if (authorization.slice('Bearer '.length) !== apiKey) {
      return c.json(openAIError('Invalid API key', 'authentication_error', 'invalid_api_key'), 401)
    }
    await next()
  }
}
