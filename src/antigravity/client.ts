import type { ChatCompletionRequest, ChatMessage } from '../openai/types.js'

export interface AntigravityChatRequest {
  model: string
  messages: ChatMessage[]
  temperature?: number
  topP?: number
  maxTokens?: number
  stream: boolean
}

export interface AntigravityChatResponse {
  content: string
  finishReason: 'stop' | 'length' | 'tool_calls' | 'error'
}

export interface AntigravityStreamChunk {
  content: string
  finishReason: null | 'stop' | 'length' | 'tool_calls' | 'error'
}

export interface AntigravityClient {
  sendChatCompletion(request: AntigravityChatRequest, signal?: AbortSignal): Promise<AntigravityChatResponse>
  streamChatCompletion(request: AntigravityChatRequest, signal?: AbortSignal): AsyncIterable<AntigravityStreamChunk>
}

export type OpenAIChatCompletionRequest = ChatCompletionRequest
