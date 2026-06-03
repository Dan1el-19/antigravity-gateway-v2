import type { AntigravityChatRequest } from '../antigravity/client.js'
import type { ChatCompletionRequest } from '../openai/types.js'

export function mapOpenAIToAntigravity(request: ChatCompletionRequest, resolvedModel: string): AntigravityChatRequest {
  return {
    model: resolvedModel,
    messages: request.messages,
    temperature: request.temperature,
    topP: request.top_p,
    maxTokens: request.max_tokens,
    stream: request.stream,
  }
}
