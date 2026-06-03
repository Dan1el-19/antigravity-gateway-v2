import type { Hono } from 'hono'
import type { AntigravityClient } from '../../antigravity/client.js'
import type { ModelRegistry } from '../../antigravity/models.js'
import { chatCompletionRequestSchema } from '../../openai/schemas.js'
import { OpenAIHttpError } from '../../openai/errors.js'
import { encodeSSEData } from '../../openai/sse.js'
import { createTimeoutSignal } from '../../utils/abort.js'
import { ConcurrencyLimiter } from '../../utils/concurrency.js'
import { mapOpenAIToAntigravity } from '../../mapper/openai-to-antigravity.js'
import {
  createChatCompletionId,
  mapAntigravityChunkToOpenAI,
  mapAntigravityResponseToOpenAI,
} from '../../mapper/antigravity-to-openai.js'

export function registerChatCompletionsRoute(input: {
  app: Hono
  modelRegistry: ModelRegistry
  antigravityClient: AntigravityClient
  requestTimeoutMs: number
  maxConcurrentRequests: number
}): void {
  const limiter = new ConcurrencyLimiter(input.maxConcurrentRequests)

  input.app.post('/v1/chat/completions', async (c) => {
    return limiter.run(async () => {
      const body = chatCompletionRequestSchema.parse(await c.req.json())
      const model = input.modelRegistry.resolveModel(body.model)
      if (!model) {
        throw new OpenAIHttpError(400, `Model not found: ${body.model}`, 'invalid_request_error', 'model_not_found')
      }

      const id = createChatCompletionId()
      const created = Math.floor(Date.now() / 1000)
      const agRequest = mapOpenAIToAntigravity(body, model.id)
      const timeout = createTimeoutSignal(input.requestTimeoutMs)

      if (!body.stream) {
        const response = await input.antigravityClient.sendChatCompletion(agRequest, timeout.signal)
        return c.json(mapAntigravityResponseToOpenAI({ id, created, model: model.id, response }))
      }

      const stream = new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder()
          try {
            for await (const chunk of input.antigravityClient.streamChatCompletion(agRequest, timeout.signal)) {
              controller.enqueue(
                encoder.encode(
                  encodeSSEData(mapAntigravityChunkToOpenAI({ id, created, model: model.id, chunk })),
                ),
              )
            }
            controller.enqueue(encoder.encode(encodeSSEData('[DONE]')))
            controller.close()
          } catch (error) {
            controller.error(error)
          }
        },
        cancel() {
          timeout.abort(new Error('Client aborted request'))
        },
      })

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      })
    })
  })
}
