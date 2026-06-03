import type {
  AntigravityChatRequest,
  AntigravityChatResponse,
  AntigravityClient,
  AntigravityStreamChunk,
} from './client.js'

export class MockAntigravityClient implements AntigravityClient {
  async sendChatCompletion(
    request: AntigravityChatRequest,
    signal?: AbortSignal,
  ): Promise<AntigravityChatResponse> {
    throwIfAborted(signal)
    const lastUserMessage = [...request.messages].reverse().find((message) => message.role === 'user')
    return {
      content: `Mock Antigravity response for ${request.model}: ${lastUserMessage?.content ?? ''}`,
      finishReason: 'stop',
    }
  }

  async *streamChatCompletion(
    request: AntigravityChatRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AntigravityStreamChunk> {
    const response = await this.sendChatCompletion(request, signal)
    const parts = response.content.split(/(\s+)/).filter(Boolean)
    for (const part of parts) {
      throwIfAborted(signal)
      yield { content: part, finishReason: null }
    }
    yield { content: '', finishReason: 'stop' }
  }
}

function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error('Request aborted')
  }
}
