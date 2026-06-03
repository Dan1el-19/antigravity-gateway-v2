export type ChatRole = 'system' | 'developer' | 'user' | 'assistant' | 'tool'

export interface ChatMessage {
  role: ChatRole
  content: string
}

export interface ChatCompletionRequest {
  model: string
  messages: ChatMessage[]
  temperature?: number | undefined
  top_p?: number | undefined
  max_tokens?: number | undefined
  stream: boolean
  tools?: unknown | undefined
  tool_choice?: unknown | undefined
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
