import type { AntigravityChatResponse, AntigravityStreamChunk } from '../antigravity/client.js'

export function createChatCompletionId(): string {
  return `chatcmpl-local-${crypto.randomUUID()}`
}

export function mapAntigravityResponseToOpenAI(input: {
  id: string
  created: number
  model: string
  response: AntigravityChatResponse
}) {
  return {
    id: input.id,
    object: 'chat.completion' as const,
    created: input.created,
    model: input.model,
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant' as const,
          content: input.response.content,
        },
        finish_reason: input.response.finishReason,
      },
    ],
    usage: {
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
    },
  }
}

export function mapAntigravityChunkToOpenAI(input: {
  id: string
  created: number
  model: string
  chunk: AntigravityStreamChunk
}) {
  return {
    id: input.id,
    object: 'chat.completion.chunk' as const,
    created: input.created,
    model: input.model,
    choices: [
      {
        index: 0,
        delta: input.chunk.content ? { content: input.chunk.content } : {},
        finish_reason: input.chunk.finishReason,
      },
    ],
  }
}
