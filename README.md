# antigravity-gateway-v2

> ⚠️ **DISCLAIMER: This repository is currently under construction and DOES NOT work yet. It is in an early MVP phase and only contains mock implementations.**

Local OpenAI-compatible gateway for Google Antigravity CLI workflows.

## Status

MVP uses a mock Antigravity adapter only. The real `agy` adapter is blocked until `docs/protocol.md` documents a safely discovered protocol.

## Install

```bash
pnpm add -g antigravity-gateway-v2
antigravity-gateway-v2 start --api-key local-dev-key
```

Or:

```bash
pnpm dlx antigravity-gateway-v2 start --api-key local-dev-key
```

## Development

```bash
pnpm install
pnpm dev
```

## OpenAI SDK Example

```ts
import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: 'local-dev-key',
  baseURL: 'http://127.0.0.1:55990/v1',
})

const res = await client.chat.completions.create({
  model: 'gemini-3.5-flash-high',
  messages: [{ role: 'user', content: 'Hello' }],
})

console.log(res.choices[0].message.content)
```

## Safety

This project must not read, log, commit, or replay Antigravity OAuth tokens. Real adapter work requires explicit protocol documentation first.
