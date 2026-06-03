export type OpenAIErrorType =
  | 'invalid_request_error'
  | 'authentication_error'
  | 'rate_limit_error'
  | 'api_error'

export interface OpenAIErrorBody {
  error: {
    message: string
    type: OpenAIErrorType
    code: string
  }
}

export class OpenAIHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly type: OpenAIErrorType,
    public readonly code: string,
  ) {
    super(message)
  }
}

export function openAIError(message: string, type: OpenAIErrorType, code: string): OpenAIErrorBody {
  return { error: { message, type, code } }
}
