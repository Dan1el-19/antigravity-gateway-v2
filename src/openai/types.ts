export type ChatRole = 'system' | 'developer' | 'user' | 'assistant' | 'tool'

export interface ChatMessage {
  role: ChatRole
  content: string
}

export interface ChatCompletionRequest {
  model: string
  messages: ChatMessage[]
  temperature?: number
  top_p?: number
  max_tokens?: number
  stream: boolean
  tools?: unknown
  tool_choice?: unknown
}

export interface OpenAIModelList {
  object: 'list'
  data: OpenAIModel[]
}

export interface OpenAIModel {
  id: string
  object: 'model'
  created: number
  owned_by: string
}
