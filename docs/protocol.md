# Protocol

## Request Flow
Unknown for real Antigravity. MVP uses `MockAntigravityClient` only.

## Auth Flow
Unknown for real Antigravity. OAuth token file exists locally, but the proxy must not read or replay token contents.

## Model Discovery
Unknown for real Antigravity. MVP uses a mock registry.

## Non-Streaming Response
Unknown for real Antigravity. MVP returns OpenAI-compatible mock responses.

## Streaming Response
Unknown for real Antigravity. MVP emits OpenAI-compatible SSE mock chunks.

## Error Response
Unknown for real Antigravity. MVP maps local validation/auth/model errors to OpenAI-compatible errors.

## Abort Behavior
Unknown for real Antigravity. MVP propagates aborts to the mock adapter.

## Rate Limits / Quota Behavior
Unknown for real Antigravity. `agy changelog` mentions quota and G1 credits; exact behavior is not documented here.

## Redacted Examples
No real Antigravity requests have been captured. Do not add examples containing tokens, cookies, authorization headers, or account identifiers.

## Real Adapter Gate
Do not implement a real adapter until this file contains a safely discovered protocol and `docs/risks.md` documents the risk assessment.
