import pino from 'pino'
import type { MiddlewareHandler } from 'hono'
import { redact } from '../../utils/redact.js'

export function createLogger(level: string) {
  return pino({ level, redact: ['req.headers.authorization', 'req.headers.cookie'] })
}

export function loggingMiddleware(logger: pino.Logger): MiddlewareHandler {
  return async (c, next) => {
    const started = Date.now()
    await next()
    logger.info(
      redact({ method: c.req.method, path: c.req.path, status: c.res.status, durationMs: Date.now() - started }),
      'request completed',
    )
  }
}
