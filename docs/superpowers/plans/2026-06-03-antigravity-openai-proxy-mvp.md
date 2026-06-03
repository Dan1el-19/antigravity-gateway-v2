# Antigravity OpenAI Proxy MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Node.js 24+ TypeScript npm CLI package exposing a local OpenAI-compatible Hono gateway with a safe mock Antigravity adapter and documented research/protocol gates.

**Architecture:** The CLI starts a Hono app through `@hono/node-server`. Routes implement OpenAI-compatible `/v1/models` and `/v1/chat/completions`, while all provider behavior is behind an `AntigravityClient` interface. The MVP uses a mock adapter only; the real `agy` adapter is blocked until `docs/protocol.md` documents the discovered protocol.

**Tech Stack:** Node.js 24+, TypeScript, ESM, Hono, `@hono/node-server`, zod, pino, commander, vitest, tsup, pnpm.

---

## Scope Check

This plan covers only MVP + safety docs:

- Project scaffold.
- Hono server.
- CLI.
- Config.
- Auth.
- Logging/redaction.
- Mock adapter.
- OpenAI-compatible models/chat endpoints.
- SSE streaming.
- Tests.
- Docs placeholders with real local `agy` research facts.

Separate later plans should cover:

- Controlled `agy --print` probe.
- Real `AgyCliAdapter`.
- Internal protocol adapter only if proven safe/legal.
- npm release hardening.

## Confirmed Research Facts

- Workspace starts empty.
- Node local version observed: `v26.2.0`, satisfies `>=24`.
- `agy` executable observed: `/home/daniel/.local/bin/agy`.
- `agy --version` observed: `1.0.4`.
- `agy --help` top-level subcommands observed: `changelog`, `help`, `install`, `plugin`, `plugins`, `update`.
- No top-level `agy models`, `agy config`, or `agy doctor` was shown by `agy --help`.
- Antigravity config dir observed: `~/.gemini/antigravity-cli`.
- OAuth token file observed: `~/.gemini/antigravity-cli/antigravity-oauth-token`.
- OAuth token content was not read and must never be logged or committed.
- `settings.json` observed with mode `600` and effectively empty JSON.
- `cache/projects.json` observed and maps at least `/home/daniel/projects`.
- `agy changelog` confirms `/quota`, `/usage`, `/settings`, `/changelog`, G1 credits, SQLite conversations, OAuth fixes, and centralized project cache.
- Binary string scans suggest protobuf/ConnectRPC-like `exa.*Service` names and Google service hosts, but this is only a hypothesis, not a supported protocol.

## File Responsibility Map

- `package.json`: npm metadata, scripts, bin, engines.
- `tsconfig.json`: NodeNext ESM TypeScript config.
- `tsup.config.ts`: build config with executable CLI output.
- `vitest.config.ts`: test config.
- `src/cli/index.ts`: CLI entrypoint with shebang.
- `src/cli/commands/start.ts`: start Hono server.
- `src/cli/commands/doctor.ts`: local diagnostics without secrets.
- `src/cli/commands/models.ts`: print discovered/mock models.
- `src/cli/commands/version.ts`: print package version.
- `src/config/defaults.ts`: default config values.
- `src/config/load-config.ts`: CLI/env/default config merge.
- `src/utils/redact.ts`: recursive secret redaction.
- `src/utils/paths.ts`: tilde expansion and config paths.
- `src/utils/env.ts`: typed env parsing helpers.
- `src/utils/abort.ts`: timeout/abort utilities.
- `src/utils/concurrency.ts`: simple request limiter.
- `src/openai/types.ts`: OpenAI-compatible TypeScript types.
- `src/openai/schemas.ts`: zod request schemas.
- `src/openai/errors.ts`: OpenAI-style error helpers.
- `src/openai/sse.ts`: SSE chunk writer.
- `src/antigravity/client.ts`: adapter interface.
- `src/antigravity/mock-client.ts`: mock implementation.
- `src/antigravity/models.ts`: model registry and aliases.
- `src/antigravity/auth.ts`: safe auth/config presence checks only.
- `src/antigravity/discovery.ts`: safe `agy` executable/version checks.
- `src/antigravity/protocol.ts`: protocol status constants.
- `src/mapper/openai-to-antigravity.ts`: request mapping.
- `src/mapper/antigravity-to-openai.ts`: response mapping.
- `src/server/create-server.ts`: Hono app factory.
- `src/server/middleware/auth.ts`: proxy API key middleware.
- `src/server/middleware/errors.ts`: error middleware.
- `src/server/middleware/logging.ts`: pino request logging.
- `src/server/routes/health.ts`: health route.
- `src/server/routes/models.ts`: `/v1/models`.
- `src/server/routes/chat-completions.ts`: `/v1/chat/completions`.
- `src/server/routes/debug.ts`: `/debug/models`.
- `tests/config/load-config.test.ts`: config priority tests.
- `tests/utils/redact.test.ts`: redaction tests.
- `tests/server/auth.test.ts`: auth route tests.
- `tests/server/models.test.ts`: model route tests.
- `tests/server/chat-completions.test.ts`: non-streaming and streaming tests.
- `tests/cli/doctor.test.ts`: doctor helper tests.
- `docs/research.md`: research facts, sources, commands tested, unknowns.
- `docs/protocol.md`: protocol status and real-adapter gate.
- `docs/risks.md`: security, ToS, auth, quota risks.
- `docs/model-mapping.md`: model aliases and discovery policy.
- `docs/npm-publishing.md`: release checklist.
- `README.md`: usage, install, examples, safety notes.

---

### Task 1: Project Metadata And Tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsup.config.ts`
- Create: `vitest.config.ts`
- Create: `.gitignore`

- [ ] **Step 1: Create `package.json`**

Use this exact content:

```json
{
  "name": "antigravity-openai-proxy",
  "version": "0.1.0",
  "description": "Local OpenAI-compatible gateway for Google Antigravity CLI workflows.",
  "type": "module",
  "bin": {
    "antigravity-openai-proxy": "./dist/cli/index.js"
  },
  "engines": {
    "node": ">=24"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "scripts": {
    "dev": "tsx src/cli/index.ts start --api-key local-dev-key",
    "build": "tsup",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "pnpm typecheck && pnpm test && pnpm build"
  },
  "dependencies": {
    "@hono/node-server": "latest",
    "commander": "latest",
    "hono": "latest",
    "pino": "latest",
    "zod": "latest"
  },
  "devDependencies": {
    "@types/node": "latest",
    "tsx": "latest",
    "tsup": "latest",
    "typescript": "latest",
    "vitest": "latest"
  },
  "keywords": [
    "openai",
    "antigravity",
    "hono",
    "proxy",
    "gateway"
  ],
  "license": "MIT"
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "outDir": "dist",
    "types": ["node", "vitest"]
  },
  "include": ["src", "tests", "*.config.ts"],
  "exclude": ["dist", "node_modules"]
}
```

- [ ] **Step 3: Create `tsup.config.ts`**

```ts
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/cli/index.ts'],
  format: ['esm'],
  target: 'node24',
  platform: 'node',
  sourcemap: true,
  clean: true,
  splitting: false,
  dts: false,
  banner: {
    js: '#!/usr/bin/env node',
  },
})
```

- [ ] **Step 4: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
  },
})
```

- [ ] **Step 5: Create `.gitignore`**

```gitignore
node_modules/
dist/
.env
*.log
*.tgz
coverage/
```

- [ ] **Step 6: Install dependencies**

Run: `pnpm install`

Expected: dependencies install and `pnpm-lock.yaml` is created.

- [ ] **Step 7: Run baseline typecheck**

Run: `pnpm typecheck`

Expected: FAIL because no source files exist yet or TypeScript has no inputs. This is acceptable for this task.

- [ ] **Step 8: Commit**

```bash
git add package.json pnpm-lock.yaml tsconfig.json tsup.config.ts vitest.config.ts .gitignore
git commit -m "chore: initialize node typescript package"
```

---

### Task 2: Config Defaults And Env Loading

**Files:**
- Create: `src/config/defaults.ts`
- Create: `src/config/load-config.ts`
- Create: `src/utils/env.ts`
- Create: `src/utils/paths.ts`
- Test: `tests/config/load-config.test.ts`

- [ ] **Step 1: Write failing config tests**

Create `tests/config/load-config.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { loadConfig } from '../../src/config/load-config.js'

describe('loadConfig', () => {
  it('uses defaults when no env or flags are provided', () => {
    const config = loadConfig({ env: {}, flags: {} })

    expect(config.host).toBe('127.0.0.1')
    expect(config.port).toBe(55990)
    expect(config.defaultModel).toBe('gemini-3.5-flash-high')
    expect(config.agyConfigDir).toContain('.gemini/antigravity-cli')
    expect(config.logLevel).toBe('info')
    expect(config.requestTimeoutMs).toBe(600000)
    expect(config.maxConcurrentRequests).toBe(4)
  })

  it('prefers env over defaults', () => {
    const config = loadConfig({
      env: {
        HOST: '127.0.0.2',
        PORT: '55991',
        PROXY_API_KEY: 'env-key',
        DEFAULT_MODEL: 'env-model',
        AGY_CONFIG_DIR: '~/custom-agy',
        LOG_LEVEL: 'debug',
        REQUEST_TIMEOUT_MS: '1234',
        MAX_CONCURRENT_REQUESTS: '2',
      },
      flags: {},
    })

    expect(config.host).toBe('127.0.0.2')
    expect(config.port).toBe(55991)
    expect(config.proxyApiKey).toBe('env-key')
    expect(config.defaultModel).toBe('env-model')
    expect(config.agyConfigDir).toContain('custom-agy')
    expect(config.logLevel).toBe('debug')
    expect(config.requestTimeoutMs).toBe(1234)
    expect(config.maxConcurrentRequests).toBe(2)
  })

  it('prefers flags over env', () => {
    const config = loadConfig({
      env: {
        HOST: '127.0.0.2',
        PORT: '55991',
        PROXY_API_KEY: 'env-key',
      },
      flags: {
        host: '127.0.0.3',
        port: 55992,
        apiKey: 'flag-key',
      },
    })

    expect(config.host).toBe('127.0.0.3')
    expect(config.port).toBe(55992)
    expect(config.proxyApiKey).toBe('flag-key')
  })

  it('rejects invalid numbers', () => {
    expect(() =>
      loadConfig({ env: { PORT: 'not-a-number' }, flags: {} }),
    ).toThrow('PORT must be a positive integer')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/config/load-config.test.ts`

Expected: FAIL with import/module not found for `src/config/load-config.ts`.

- [ ] **Step 3: Create `src/utils/paths.ts`**

```ts
import { homedir } from 'node:os'
import { resolve } from 'node:path'

export function expandTilde(path: string): string {
  if (path === '~') return homedir()
  if (path.startsWith('~/')) return resolve(homedir(), path.slice(2))
  return path
}
```

- [ ] **Step 4: Create `src/utils/env.ts`**

```ts
export type Env = Record<string, string | undefined>

export function readPositiveInteger(name: string, value: string | undefined): number | undefined {
  if (value === undefined || value === '') return undefined
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`)
  }
  return parsed
}
```

- [ ] **Step 5: Create `src/config/defaults.ts`**

```ts
export const DEFAULT_CONFIG = {
  host: '127.0.0.1',
  port: 55990,
  defaultModel: 'gemini-3.5-flash-high',
  agyConfigDir: '~/.gemini/antigravity-cli',
  logLevel: 'info',
  requestTimeoutMs: 600000,
  maxConcurrentRequests: 4,
} as const

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal' | 'silent'
```

- [ ] **Step 6: Create `src/config/load-config.ts`**

```ts
import { DEFAULT_CONFIG, type LogLevel } from './defaults.js'
import { readPositiveInteger, type Env } from '../utils/env.js'
import { expandTilde } from '../utils/paths.js'

export interface ConfigFlags {
  host?: string
  port?: number
  apiKey?: string
  defaultModel?: string
  configDir?: string
  logLevel?: LogLevel
  requestTimeoutMs?: number
  maxConcurrentRequests?: number
}

export interface LoadConfigInput {
  env: Env
  flags: ConfigFlags
}

export interface AppConfig {
  host: string
  port: number
  proxyApiKey?: string
  defaultModel: string
  agyConfigDir: string
  logLevel: LogLevel
  requestTimeoutMs: number
  maxConcurrentRequests: number
}

export function loadConfig(input: LoadConfigInput): AppConfig {
  const env = input.env
  const flags = input.flags

  const port = flags.port ?? readPositiveInteger('PORT', env.PORT) ?? DEFAULT_CONFIG.port
  const requestTimeoutMs =
    flags.requestTimeoutMs ??
    readPositiveInteger('REQUEST_TIMEOUT_MS', env.REQUEST_TIMEOUT_MS) ??
    DEFAULT_CONFIG.requestTimeoutMs
  const maxConcurrentRequests =
    flags.maxConcurrentRequests ??
    readPositiveInteger('MAX_CONCURRENT_REQUESTS', env.MAX_CONCURRENT_REQUESTS) ??
    DEFAULT_CONFIG.maxConcurrentRequests

  return {
    host: flags.host ?? env.HOST ?? DEFAULT_CONFIG.host,
    port,
    proxyApiKey: flags.apiKey ?? env.PROXY_API_KEY,
    defaultModel: flags.defaultModel ?? env.DEFAULT_MODEL ?? DEFAULT_CONFIG.defaultModel,
    agyConfigDir: expandTilde(flags.configDir ?? env.AGY_CONFIG_DIR ?? DEFAULT_CONFIG.agyConfigDir),
    logLevel: flags.logLevel ?? (env.LOG_LEVEL as LogLevel | undefined) ?? DEFAULT_CONFIG.logLevel,
    requestTimeoutMs,
    maxConcurrentRequests,
  }
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `pnpm test tests/config/load-config.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/config/defaults.ts src/config/load-config.ts src/utils/env.ts src/utils/paths.ts tests/config/load-config.test.ts
git commit -m "feat: add configuration loading"
```

---

### Task 3: Redaction And OpenAI Errors

**Files:**
- Create: `src/utils/redact.ts`
- Create: `src/openai/errors.ts`
- Test: `tests/utils/redact.test.ts`
- Test: `tests/openai/errors.test.ts`

- [ ] **Step 1: Write failing redaction test**

Create `tests/utils/redact.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { redact } from '../../src/utils/redact.js'

describe('redact', () => {
  it('redacts secret-looking keys recursively', () => {
    const value = redact({
      authorization: 'Bearer abc',
      nested: {
        refresh_token: 'secret',
        safe: 'visible',
      },
      list: [{ api_key: 'key' }],
    })

    expect(value).toEqual({
      authorization: '<redacted>',
      nested: {
        refresh_token: '<redacted>',
        safe: 'visible',
      },
      list: [{ api_key: '<redacted>' }],
    })
  })
})
```

- [ ] **Step 2: Write failing OpenAI error test**

Create `tests/openai/errors.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { openAIError } from '../../src/openai/errors.js'

describe('openAIError', () => {
  it('creates an OpenAI-compatible error response body', () => {
    expect(openAIError('Model not found: x', 'invalid_request_error', 'model_not_found')).toEqual({
      error: {
        message: 'Model not found: x',
        type: 'invalid_request_error',
        code: 'model_not_found',
      },
    })
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `pnpm test tests/utils/redact.test.ts tests/openai/errors.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 4: Create `src/utils/redact.ts`**

```ts
const SECRET_KEY_PATTERN = /authorization|cookie|set-cookie|access_token|refresh_token|id_token|api_key|proxy_api_key|bearer|oauth|session/i

export function redact<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => redact(item)) as T
  }

  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {}
    for (const [key, nestedValue] of Object.entries(value)) {
      output[key] = SECRET_KEY_PATTERN.test(key) ? '<redacted>' : redact(nestedValue)
    }
    return output as T
  }

  return value
}
```

- [ ] **Step 5: Create `src/openai/errors.ts`**

```ts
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
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `pnpm test tests/utils/redact.test.ts tests/openai/errors.test.ts`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/utils/redact.ts src/openai/errors.ts tests/utils/redact.test.ts tests/openai/errors.test.ts
git commit -m "feat: add redaction and openai errors"
```

---

### Task 4: OpenAI Types, Schemas, And Model Registry

**Files:**
- Create: `src/openai/types.ts`
- Create: `src/openai/schemas.ts`
- Create: `src/antigravity/models.ts`
- Test: `tests/antigravity/models.test.ts`
- Test: `tests/openai/schemas.test.ts`

- [ ] **Step 1: Write failing model registry test**

Create `tests/antigravity/models.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createMockModelRegistry } from '../../src/antigravity/models.js'

describe('createMockModelRegistry', () => {
  it('returns OpenAI-compatible model list entries', () => {
    const registry = createMockModelRegistry('gemini-3.5-flash-high')
    expect(registry.listOpenAIModels().data[0]).toEqual({
      id: 'gemini-3.5-flash-high',
      object: 'model',
      created: 0,
      owned_by: 'antigravity',
    })
  })

  it('resolves aliases', () => {
    const registry = createMockModelRegistry('gemini-3.5-flash-high')
    expect(registry.resolveModel('gpt-4o')?.id).toBe('gemini-3.5-flash-high')
    expect(registry.resolveModel('gpt-4.1')?.id).toBe('gemini-3.5-flash-high')
  })

  it('returns undefined for unknown models', () => {
    const registry = createMockModelRegistry('gemini-3.5-flash-high')
    expect(registry.resolveModel('missing')).toBeUndefined()
  })
})
```

- [ ] **Step 2: Write failing schema test**

Create `tests/openai/schemas.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { chatCompletionRequestSchema } from '../../src/openai/schemas.js'

describe('chatCompletionRequestSchema', () => {
  it('accepts a minimal chat completion request', () => {
    const result = chatCompletionRequestSchema.parse({
      model: 'gemini-3.5-flash-high',
      messages: [{ role: 'user', content: 'Hello' }],
    })

    expect(result.stream).toBe(false)
  })

  it('rejects an empty messages array', () => {
    expect(() =>
      chatCompletionRequestSchema.parse({ model: 'x', messages: [] }),
    ).toThrow()
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `pnpm test tests/antigravity/models.test.ts tests/openai/schemas.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 4: Create `src/openai/types.ts`**

```ts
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
```

- [ ] **Step 5: Create `src/openai/schemas.ts`**

```ts
import { z } from 'zod'

export const chatMessageSchema = z.object({
  role: z.enum(['system', 'developer', 'user', 'assistant', 'tool']),
  content: z.string(),
})

export const chatCompletionRequestSchema = z.object({
  model: z.string().min(1),
  messages: z.array(chatMessageSchema).min(1),
  temperature: z.number().optional(),
  top_p: z.number().optional(),
  max_tokens: z.number().int().positive().optional(),
  stream: z.boolean().default(false),
  tools: z.unknown().optional(),
  tool_choice: z.unknown().optional(),
})
```

- [ ] **Step 6: Create `src/antigravity/models.ts`**

```ts
import type { OpenAIModel, OpenAIModelList } from '../openai/types.js'

export interface AntigravityModel {
  id: string
  ownedBy: string
  aliases: string[]
}

export interface ModelRegistry {
  listModels(): AntigravityModel[]
  listOpenAIModels(): OpenAIModelList
  resolveModel(model: string): AntigravityModel | undefined
}

export function createMockModelRegistry(defaultModel: string): ModelRegistry {
  const models: AntigravityModel[] = [
    { id: 'gemini-3.5-flash-high', ownedBy: 'antigravity', aliases: ['gpt-4o', 'gpt-4.1'] },
    { id: 'gemini-3.5-flash-medium', ownedBy: 'antigravity', aliases: [] },
    { id: 'gemini-3.5-flash', ownedBy: 'antigravity', aliases: [] },
    { id: 'claude-sonnet', ownedBy: 'antigravity', aliases: [] },
  ]

  if (!models.some((model) => model.id === defaultModel)) {
    models.unshift({ id: defaultModel, ownedBy: 'antigravity', aliases: [] })
  }

  return {
    listModels() {
      return models
    },
    listOpenAIModels() {
      return {
        object: 'list',
        data: models.map<OpenAIModel>((model) => ({
          id: model.id,
          object: 'model',
          created: 0,
          owned_by: model.ownedBy,
        })),
      }
    },
    resolveModel(modelName: string) {
      return models.find((model) => model.id === modelName || model.aliases.includes(modelName))
    },
  }
}
```

- [ ] **Step 7: Run tests to verify they pass**

Run: `pnpm test tests/antigravity/models.test.ts tests/openai/schemas.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/openai/types.ts src/openai/schemas.ts src/antigravity/models.ts tests/antigravity/models.test.ts tests/openai/schemas.test.ts
git commit -m "feat: add openai schemas and model registry"
```

---

### Task 5: Adapter Interface, Mock Client, And Mappers

**Files:**
- Create: `src/antigravity/client.ts`
- Create: `src/antigravity/mock-client.ts`
- Create: `src/mapper/openai-to-antigravity.ts`
- Create: `src/mapper/antigravity-to-openai.ts`
- Test: `tests/antigravity/mock-client.test.ts`

- [ ] **Step 1: Write failing mock client test**

Create `tests/antigravity/mock-client.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { MockAntigravityClient } from '../../src/antigravity/mock-client.js'

describe('MockAntigravityClient', () => {
  it('returns a deterministic non-streaming response', async () => {
    const client = new MockAntigravityClient()
    const response = await client.sendChatCompletion({
      model: 'gemini-3.5-flash-high',
      messages: [{ role: 'user', content: 'Hello' }],
      stream: false,
    })

    expect(response.content).toContain('Mock Antigravity response')
    expect(response.finishReason).toBe('stop')
  })

  it('streams response deltas', async () => {
    const client = new MockAntigravityClient()
    const chunks: string[] = []

    for await (const chunk of client.streamChatCompletion({
      model: 'gemini-3.5-flash-high',
      messages: [{ role: 'user', content: 'Hello' }],
      stream: true,
    })) {
      chunks.push(chunk.content)
    }

    expect(chunks.join('')).toContain('Mock Antigravity response')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/antigravity/mock-client.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Create `src/antigravity/client.ts`**

```ts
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
```

- [ ] **Step 4: Create `src/mapper/openai-to-antigravity.ts`**

```ts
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
```

- [ ] **Step 5: Create `src/mapper/antigravity-to-openai.ts`**

```ts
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
```

- [ ] **Step 6: Create `src/antigravity/mock-client.ts`**

```ts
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
```

- [ ] **Step 7: Run test to verify it passes**

Run: `pnpm test tests/antigravity/mock-client.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/antigravity/client.ts src/antigravity/mock-client.ts src/mapper/openai-to-antigravity.ts src/mapper/antigravity-to-openai.ts tests/antigravity/mock-client.test.ts
git commit -m "feat: add mock antigravity client"
```

---

### Task 6: Hono Server, Health, Errors, Auth, And Models

**Files:**
- Create: `src/server/create-server.ts`
- Create: `src/server/middleware/auth.ts`
- Create: `src/server/middleware/errors.ts`
- Create: `src/server/middleware/logging.ts`
- Create: `src/server/routes/health.ts`
- Create: `src/server/routes/models.ts`
- Create: `src/server/routes/debug.ts`
- Test: `tests/server/health.test.ts`
- Test: `tests/server/auth.test.ts`
- Test: `tests/server/models.test.ts`

- [ ] **Step 1: Write failing server tests**

Create `tests/server/health.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

describe('GET /health', () => {
  it('does not require auth', async () => {
    const app = createTestServer()
    const res = await app.request('/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })
})
```

Create `tests/server/auth.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

describe('auth middleware', () => {
  it('rejects missing authorization header', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/models')
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({
      error: {
        message: 'Missing Authorization bearer token',
        type: 'authentication_error',
        code: 'missing_api_key',
      },
    })
  })

  it('rejects invalid authorization header', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/models', {
      headers: { Authorization: 'Bearer wrong' },
    })
    expect(res.status).toBe(401)
  })
})
```

Create `tests/server/models.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

describe('GET /v1/models', () => {
  it('returns OpenAI-compatible models with auth', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/models', {
      headers: { Authorization: 'Bearer local-dev-key' },
    })

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.object).toBe('list')
    expect(body.data.some((model: { id: string }) => model.id === 'gemini-3.5-flash-high')).toBe(true)
  })
})
```

Create `tests/server/test-server.ts`:

```ts
import { createServer } from '../../src/server/create-server.js'
import { MockAntigravityClient } from '../../src/antigravity/mock-client.js'
import { createMockModelRegistry } from '../../src/antigravity/models.js'

export function createTestServer() {
  return createServer({
    proxyApiKey: 'local-dev-key',
    defaultModel: 'gemini-3.5-flash-high',
    modelRegistry: createMockModelRegistry('gemini-3.5-flash-high'),
    antigravityClient: new MockAntigravityClient(),
    logLevel: 'silent',
    maxConcurrentRequests: 4,
    requestTimeoutMs: 600000,
  })
}
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test tests/server/health.test.ts tests/server/auth.test.ts tests/server/models.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Create middleware and routes**

Create `src/server/middleware/auth.ts`:

```ts
import type { MiddlewareHandler } from 'hono'
import { openAIError } from '../../openai/errors.js'

export function authMiddleware(apiKey: string | undefined): MiddlewareHandler {
  return async (c, next) => {
    const authorization = c.req.header('authorization')
    if (!apiKey) {
      return c.json(openAIError('Proxy API key is not configured', 'authentication_error', 'proxy_api_key_missing'), 500)
    }
    if (!authorization?.startsWith('Bearer ')) {
      return c.json(openAIError('Missing Authorization bearer token', 'authentication_error', 'missing_api_key'), 401)
    }
    if (authorization.slice('Bearer '.length) !== apiKey) {
      return c.json(openAIError('Invalid API key', 'authentication_error', 'invalid_api_key'), 401)
    }
    await next()
  }
}
```

Create `src/server/middleware/errors.ts`:

```ts
import type { Hono } from 'hono'
import { ZodError } from 'zod'
import { OpenAIHttpError, openAIError } from '../../openai/errors.js'

export function installErrorHandler(app: Hono): void {
  app.onError((error, c) => {
    if (error instanceof OpenAIHttpError) {
      return c.json(openAIError(error.message, error.type, error.code), error.status as 400 | 401 | 404 | 429 | 500)
    }
    if (error instanceof ZodError) {
      return c.json(openAIError(error.message, 'invalid_request_error', 'invalid_request'), 400)
    }
    return c.json(openAIError('Internal server error', 'api_error', 'internal_error'), 500)
  })
}
```

Create `src/server/middleware/logging.ts`:

```ts
import pino from 'pino'
import type { MiddlewareHandler } from 'hono'
import { redact } from '../../utils/redact.js'

export function createLogger(level: string) {
  return pino({ level, redact: ['req.headers.authorization', 'req.headers.cookie'] })
}

export function loggingMiddleware(logger: pino.Logger): MiddlewareHandler {
  return async (c, next) => {
    const started = Date.now()
    await next()
    logger.info(
      redact({ method: c.req.method, path: c.req.path, status: c.res.status, durationMs: Date.now() - started }),
      'request completed',
    )
  }
}
```

Create `src/server/routes/health.ts`:

```ts
import type { Hono } from 'hono'

export function registerHealthRoute(app: Hono): void {
  app.get('/health', (c) => c.json({ status: 'ok' }))
}
```

Create `src/server/routes/models.ts`:

```ts
import type { Hono } from 'hono'
import type { ModelRegistry } from '../../antigravity/models.js'

export function registerModelsRoute(app: Hono, modelRegistry: ModelRegistry): void {
  app.get('/v1/models', (c) => c.json(modelRegistry.listOpenAIModels()))
}
```

Create `src/server/routes/debug.ts`:

```ts
import type { Hono } from 'hono'
import type { ModelRegistry } from '../../antigravity/models.js'

export function registerDebugRoute(app: Hono, modelRegistry: ModelRegistry): void {
  app.get('/debug/models', (c) => c.json({ models: modelRegistry.listModels() }))
}
```

- [ ] **Step 4: Create `src/server/create-server.ts`**

```ts
import { Hono } from 'hono'
import type { AntigravityClient } from '../antigravity/client.js'
import type { ModelRegistry } from '../antigravity/models.js'
import { authMiddleware } from './middleware/auth.js'
import { createLogger, loggingMiddleware } from './middleware/logging.js'
import { installErrorHandler } from './middleware/errors.js'
import { registerHealthRoute } from './routes/health.js'
import { registerModelsRoute } from './routes/models.js'
import { registerDebugRoute } from './routes/debug.js'

export interface CreateServerOptions {
  proxyApiKey?: string
  defaultModel: string
  modelRegistry: ModelRegistry
  antigravityClient: AntigravityClient
  logLevel: string
  requestTimeoutMs: number
  maxConcurrentRequests: number
}

export function createServer(options: CreateServerOptions): Hono {
  const app = new Hono()
  const logger = createLogger(options.logLevel)

  installErrorHandler(app)
  app.use('*', loggingMiddleware(logger))
  registerHealthRoute(app)
  app.use('/v1/*', authMiddleware(options.proxyApiKey))
  app.use('/debug/*', authMiddleware(options.proxyApiKey))
  registerModelsRoute(app, options.modelRegistry)
  registerDebugRoute(app, options.modelRegistry)

  return app
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm test tests/server/health.test.ts tests/server/auth.test.ts tests/server/models.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/server tests/server
git commit -m "feat: add hono server with auth and models"
```

---

### Task 7: Chat Completions And SSE Streaming

**Files:**
- Create: `src/openai/sse.ts`
- Create: `src/utils/abort.ts`
- Create: `src/utils/concurrency.ts`
- Create: `src/server/routes/chat-completions.ts`
- Modify: `src/server/create-server.ts`
- Test: `tests/server/chat-completions.test.ts`

- [ ] **Step 1: Write failing chat route tests**

Create `tests/server/chat-completions.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { createTestServer } from './test-server.js'

const headers = {
  Authorization: 'Bearer local-dev-key',
  'Content-Type': 'application/json',
}

describe('POST /v1/chat/completions', () => {
  it('returns non-streaming OpenAI-compatible response', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'gemini-3.5-flash-high',
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.object).toBe('chat.completion')
    expect(body.choices[0].message.content).toContain('Mock Antigravity response')
  })

  it('returns model_not_found for unknown model', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'missing-model',
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      error: {
        message: 'Model not found: missing-model',
        type: 'invalid_request_error',
        code: 'model_not_found',
      },
    })
  })

  it('returns streaming OpenAI-compatible SSE response', async () => {
    const app = createTestServer()
    const res = await app.request('/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'gemini-3.5-flash-high',
        stream: true,
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/event-stream')
    const text = await res.text()
    expect(text).toContain('data: {')
    expect(text).toContain('chat.completion.chunk')
    expect(text).toContain('data: [DONE]')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/server/chat-completions.test.ts`

Expected: FAIL with 404 for `/v1/chat/completions`.

- [ ] **Step 3: Create `src/openai/sse.ts`**

```ts
export function encodeSSEData(data: unknown): string {
  return `data: ${typeof data === 'string' ? data : JSON.stringify(data)}\n\n`
}
```

- [ ] **Step 4: Create `src/utils/abort.ts`**

```ts
export function createTimeoutSignal(timeoutMs: number): AbortController {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs)
  controller.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true })
  return controller
}
```

- [ ] **Step 5: Create `src/utils/concurrency.ts`**

```ts
export class ConcurrencyLimiter {
  private active = 0

  constructor(private readonly max: number) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.active >= this.max) {
      throw new Error('Too many concurrent requests')
    }
    this.active += 1
    try {
      return await fn()
    } finally {
      this.active -= 1
    }
  }
}
```

- [ ] **Step 6: Create `src/server/routes/chat-completions.ts`**

```ts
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
```

- [ ] **Step 7: Modify `src/server/create-server.ts` to register chat route**

Replace the file with:

```ts
import { Hono } from 'hono'
import type { AntigravityClient } from '../antigravity/client.js'
import type { ModelRegistry } from '../antigravity/models.js'
import { authMiddleware } from './middleware/auth.js'
import { createLogger, loggingMiddleware } from './middleware/logging.js'
import { installErrorHandler } from './middleware/errors.js'
import { registerHealthRoute } from './routes/health.js'
import { registerModelsRoute } from './routes/models.js'
import { registerDebugRoute } from './routes/debug.js'
import { registerChatCompletionsRoute } from './routes/chat-completions.js'

export interface CreateServerOptions {
  proxyApiKey?: string
  defaultModel: string
  modelRegistry: ModelRegistry
  antigravityClient: AntigravityClient
  logLevel: string
  requestTimeoutMs: number
  maxConcurrentRequests: number
}

export function createServer(options: CreateServerOptions): Hono {
  const app = new Hono()
  const logger = createLogger(options.logLevel)

  installErrorHandler(app)
  app.use('*', loggingMiddleware(logger))
  registerHealthRoute(app)
  app.use('/v1/*', authMiddleware(options.proxyApiKey))
  app.use('/debug/*', authMiddleware(options.proxyApiKey))
  registerModelsRoute(app, options.modelRegistry)
  registerDebugRoute(app, options.modelRegistry)
  registerChatCompletionsRoute({
    app,
    modelRegistry: options.modelRegistry,
    antigravityClient: options.antigravityClient,
    requestTimeoutMs: options.requestTimeoutMs,
    maxConcurrentRequests: options.maxConcurrentRequests,
  })

  return app
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `pnpm test tests/server/chat-completions.test.ts`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/openai/sse.ts src/utils/abort.ts src/utils/concurrency.ts src/server/routes/chat-completions.ts src/server/create-server.ts tests/server/chat-completions.test.ts
git commit -m "feat: add chat completions endpoint"
```

---

### Task 8: Safe Agy Discovery And Doctor Helpers

**Files:**
- Create: `src/antigravity/discovery.ts`
- Create: `src/antigravity/auth.ts`
- Create: `src/antigravity/protocol.ts`
- Test: `tests/antigravity/discovery.test.ts`

- [ ] **Step 1: Write failing discovery tests**

Create `tests/antigravity/discovery.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { summarizeAgyConfigFiles } from '../../src/antigravity/auth.js'
import { PROTOCOL_STATUS } from '../../src/antigravity/protocol.js'

describe('summarizeAgyConfigFiles', () => {
  it('reports safe file presence without contents', () => {
    const result = summarizeAgyConfigFiles('/tmp/example', {
      tokenExists: true,
      settingsExists: true,
      projectsCacheExists: false,
    })

    expect(result).toEqual({
      configDir: '/tmp/example',
      tokenFile: 'present',
      settingsFile: 'present',
      projectsCache: 'missing',
    })
  })
})

describe('PROTOCOL_STATUS', () => {
  it('states that real protocol is unknown in MVP', () => {
    expect(PROTOCOL_STATUS.realAdapterEnabled).toBe(false)
    expect(PROTOCOL_STATUS.reason).toContain('docs/protocol.md')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/antigravity/discovery.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Create `src/antigravity/auth.ts`**

```ts
export interface AgyConfigPresenceInput {
  tokenExists: boolean
  settingsExists: boolean
  projectsCacheExists: boolean
}

export function summarizeAgyConfigFiles(configDir: string, input: AgyConfigPresenceInput) {
  return {
    configDir,
    tokenFile: input.tokenExists ? 'present' : 'missing',
    settingsFile: input.settingsExists ? 'present' : 'missing',
    projectsCache: input.projectsCacheExists ? 'present' : 'missing',
  }
}
```

- [ ] **Step 4: Create `src/antigravity/protocol.ts`**

```ts
export const PROTOCOL_STATUS = {
  realAdapterEnabled: false,
  requestFlow: 'unknown',
  streamingFlow: 'unknown',
  modelDiscovery: 'unknown',
  reason: 'Real adapter is blocked until docs/protocol.md documents a safe discovered protocol.',
} as const
```

- [ ] **Step 5: Create `src/antigravity/discovery.ts`**

```ts
import { access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export async function commandExists(command: string): Promise<boolean> {
  try {
    await execFileAsync('command', ['-v', command], { shell: true })
    return true
  } catch {
    return false
  }
}

export async function readAgyVersion(): Promise<string | undefined> {
  try {
    const result = await execFileAsync('agy', ['--version'], { timeout: 5000 })
    return result.stdout.trim() || undefined
  } catch {
    return undefined
  }
}

export async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path, constants.F_OK)
    return true
  } catch {
    return false
  }
}

export function agyConfigPaths(configDir: string) {
  return {
    tokenFile: join(configDir, 'antigravity-oauth-token'),
    settingsFile: join(configDir, 'settings.json'),
    projectsCache: join(configDir, 'cache', 'projects.json'),
  }
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `pnpm test tests/antigravity/discovery.test.ts`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/antigravity/discovery.ts src/antigravity/auth.ts src/antigravity/protocol.ts tests/antigravity/discovery.test.ts
git commit -m "feat: add safe agy discovery helpers"
```

---

### Task 9: CLI Commands

**Files:**
- Create: `src/cli/index.ts`
- Create: `src/cli/commands/start.ts`
- Create: `src/cli/commands/doctor.ts`
- Create: `src/cli/commands/models.ts`
- Create: `src/cli/commands/version.ts`

- [ ] **Step 1: Create `src/cli/commands/version.ts`**

```ts
export function getVersion(): string {
  return '0.1.0'
}

export function printVersion(): void {
  console.log(getVersion())
}
```

- [ ] **Step 2: Create `src/cli/commands/models.ts`**

```ts
import { createMockModelRegistry } from '../../antigravity/models.js'

export function printModels(defaultModel: string): void {
  const registry = createMockModelRegistry(defaultModel)
  for (const model of registry.listModels()) {
    console.log(model.id)
  }
}
```

- [ ] **Step 3: Create `src/cli/commands/doctor.ts`**

```ts
import { createServer } from 'node:net'
import { agyConfigPaths, commandExists, pathExists, readAgyVersion } from '../../antigravity/discovery.js'
import { summarizeAgyConfigFiles } from '../../antigravity/auth.js'
import type { AppConfig } from '../../config/load-config.js'

export async function isPortAvailable(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(false))
    server.once('listening', () => server.close(() => resolve(true)))
    server.listen(port, host)
  })
}

export async function runDoctor(config: AppConfig): Promise<number> {
  const paths = agyConfigPaths(config.agyConfigDir)
  const agyExists = await commandExists('agy')
  const agyVersion = await readAgyVersion()
  const summary = summarizeAgyConfigFiles(config.agyConfigDir, {
    tokenExists: await pathExists(paths.tokenFile),
    settingsExists: await pathExists(paths.settingsFile),
    projectsCacheExists: await pathExists(paths.projectsCache),
  })
  const portAvailable = await isPortAvailable(config.host, config.port)

  console.log(`Node: ${process.version}`)
  console.log(`Node >= 24: ${Number(process.versions.node.split('.')[0]) >= 24 ? 'ok' : 'fail'}`)
  console.log(`agy in PATH: ${agyExists ? 'ok' : 'missing'}`)
  console.log(`agy version: ${agyVersion ?? 'unknown'}`)
  console.log(`config dir: ${summary.configDir}`)
  console.log(`token file: ${summary.tokenFile}`)
  console.log(`settings file: ${summary.settingsFile}`)
  console.log(`projects cache: ${summary.projectsCache}`)
  console.log(`port available: ${portAvailable ? 'ok' : 'busy'}`)
  console.log(`proxy api key: ${config.proxyApiKey ? 'configured' : 'missing'}`)

  return agyExists && portAvailable && Boolean(config.proxyApiKey) ? 0 : 1
}
```

- [ ] **Step 4: Create `src/cli/commands/start.ts`**

```ts
import { serve } from '@hono/node-server'
import type { AppConfig } from '../../config/load-config.js'
import { createServer } from '../../server/create-server.js'
import { MockAntigravityClient } from '../../antigravity/mock-client.js'
import { createMockModelRegistry } from '../../antigravity/models.js'

export function start(config: AppConfig): void {
  if (!config.proxyApiKey) {
    throw new Error('PROXY_API_KEY or --api-key is required')
  }

  const app = createServer({
    proxyApiKey: config.proxyApiKey,
    defaultModel: config.defaultModel,
    modelRegistry: createMockModelRegistry(config.defaultModel),
    antigravityClient: new MockAntigravityClient(),
    logLevel: config.logLevel,
    requestTimeoutMs: config.requestTimeoutMs,
    maxConcurrentRequests: config.maxConcurrentRequests,
  })

  const server = serve({ fetch: app.fetch, hostname: config.host, port: config.port })
  console.log(`antigravity-openai-proxy listening on http://${config.host}:${config.port}`)

  process.on('SIGINT', () => {
    server.close()
    process.exit(0)
  })
  process.on('SIGTERM', () => {
    server.close()
    process.exit(0)
  })
}
```

- [ ] **Step 5: Create `src/cli/index.ts`**

```ts
#!/usr/bin/env node
import { Command } from 'commander'
import { loadConfig } from '../config/load-config.js'
import { start } from './commands/start.js'
import { runDoctor } from './commands/doctor.js'
import { printModels } from './commands/models.js'
import { getVersion, printVersion } from './commands/version.js'

const program = new Command()

program.name('antigravity-openai-proxy').version(getVersion())

program
  .command('start')
  .option('--host <host>')
  .option('--port <port>', undefined, (value) => Number(value))
  .option('--api-key <apiKey>')
  .option('--default-model <defaultModel>')
  .option('--log-level <logLevel>')
  .option('--config-dir <configDir>')
  .action((flags) => {
    start(loadConfig({ env: process.env, flags }))
  })

program.command('doctor').action(async () => {
  const exitCode = await runDoctor(loadConfig({ env: process.env, flags: {} }))
  process.exitCode = exitCode
})

program.command('models').action(() => {
  const config = loadConfig({ env: process.env, flags: {} })
  printModels(config.defaultModel)
})

program.command('version').action(() => {
  printVersion()
})

program.parse(process.argv)
```

- [ ] **Step 6: Run typecheck**

Run: `pnpm typecheck`

Expected: PASS.

- [ ] **Step 7: Build**

Run: `pnpm build`

Expected: PASS and `dist/cli/index.js` exists with shebang.

- [ ] **Step 8: Commit**

```bash
git add src/cli
git commit -m "feat: add command line interface"
```

---

### Task 10: Documentation

**Files:**
- Create: `docs/research.md`
- Create: `docs/protocol.md`
- Create: `docs/risks.md`
- Create: `docs/model-mapping.md`
- Create: `docs/npm-publishing.md`
- Create: `README.md`

- [ ] **Step 1: Create `docs/research.md`**

```md
# Research

## Environment
- OS: Linux
- Node: v26.2.0
- agy path: /home/daniel/.local/bin/agy
- agy version: 1.0.4
- Antigravity version: unknown
- Date: 2026-06-03

## Official Sources Checked
- Hono Node.js documentation confirmed `@hono/node-server` and `pnpm create hono` with `nodejs` template.
- Hono testing documentation confirmed `app.request()` / `hono/testing` for route tests.
- OpenAI API reference was checked for `/v1/chat/completions`, `/v1/models`, and SSE behavior.

## Existing Proxy Projects Checked
- Existing Gemini/OpenAI-compatible proxy projects were reviewed only for architecture categories and risks.
- No code was copied.

## Local Files Checked
- `~/.gemini/antigravity-cli/` exists.
- `~/.gemini/antigravity-cli/antigravity-oauth-token` exists and was not read.
- `~/.gemini/antigravity-cli/settings.json` exists and is effectively empty.
- `~/.gemini/antigravity-cli/cache/projects.json` exists.

## Commands Tested
- `command -v agy`
- `agy --version`
- `agy --help`
- `agy changelog`
- `agy help plugin`

## Models Discovered
- No models were confirmed as available on the local account.
- Binary strings include model-like names, but these are not treated as availability evidence.

## Auth Observations
- OAuth token file exists.
- Token content was not read.
- The proxy must never log token, cookies, authorization headers, or session data.

## Streaming Observations
- `agy` changelog mentions streamer fixes.
- Real CLI/API streaming behavior remains unknown until controlled live-probe is approved.

## Unknowns
- Real request flow.
- Real model discovery.
- Real streaming response format.
- Real error response format.
- Official local server, IPC, or API availability.

## Risks
- Direct use of private/internal APIs may violate terms or cause account risk.
- `agy --print` consumes account quota.
- Token replay is forbidden.
```

- [ ] **Step 2: Create `docs/protocol.md`**

```md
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
```

- [ ] **Step 3: Create `docs/risks.md`**

```md
# Risks

## Secrets
- `~/.gemini/antigravity-cli/antigravity-oauth-token` is a secret.
- Do not read, copy, commit, print, or log token contents.
- Redact authorization, cookie, access_token, refresh_token, id_token, api_key, proxy_api_key, bearer, oauth, and session.

## Terms And Account Safety
- Direct private API replay may violate terms or create account risk.
- The safe first real adapter path is to use documented CLI behavior such as `agy --print`, if approved.

## Quota
- `agy --print` or any real prompt may consume account quota or G1 credits.
- Controlled live-probes require explicit user approval.

## Unsupported Features
- Tool calling, embeddings, multimodal input, and `/v1/responses` remain disabled until real support is confirmed.
```

- [ ] **Step 4: Create `docs/model-mapping.md`**

```md
# Model Mapping

## MVP Mock Models
- `gemini-3.5-flash-high`
- `gemini-3.5-flash-medium`
- `gemini-3.5-flash`
- `claude-sonnet`

## MVP Aliases
- `gpt-4o` -> `gemini-3.5-flash-high`
- `gpt-4.1` -> `gemini-3.5-flash-high`

## Real Models
No real account model availability has been confirmed. Do not hardcode binary-string model names as available models.
```

- [ ] **Step 5: Create `docs/npm-publishing.md`**

```md
# npm Publishing

## Preflight
Run:

```bash
pnpm typecheck
pnpm test
pnpm build
npm pack --dry-run
```

## Local Package Install Test
Run:

```bash
pnpm pack
pnpm add -g ./antigravity-openai-proxy-*.tgz
antigravity-openai-proxy version
antigravity-openai-proxy doctor
```

## Publish
Publish only after package contents, CLI execution, and docs are verified.
```

- [ ] **Step 6: Create `README.md`**

```md
# antigravity-openai-proxy

Local OpenAI-compatible gateway for Google Antigravity CLI workflows.

## Status

MVP uses a mock Antigravity adapter only. The real `agy` adapter is blocked until `docs/protocol.md` documents a safely discovered protocol.

## Install

```bash
pnpm add -g antigravity-openai-proxy
antigravity-openai-proxy start --api-key local-dev-key
```

Or:

```bash
pnpm dlx antigravity-openai-proxy start --api-key local-dev-key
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
```

- [ ] **Step 7: Commit**

```bash
git add docs README.md
git commit -m "docs: add mvp research and safety documentation"
```

---

### Task 11: Final Verification

**Files:**
- Modify only files needed to fix verification failures.

- [ ] **Step 1: Run full test suite**

Run: `pnpm test`

Expected: PASS.

- [ ] **Step 2: Run typecheck**

Run: `pnpm typecheck`

Expected: PASS.

- [ ] **Step 3: Run build**

Run: `pnpm build`

Expected: PASS and `dist/cli/index.js` exists.

- [ ] **Step 4: Verify CLI version**

Run: `node dist/cli/index.js version`

Expected output: `0.1.0`.

- [ ] **Step 5: Verify package contents**

Run: `npm pack --dry-run`

Expected: package includes `dist`, `README.md`, and `LICENSE` if `LICENSE` has been added before release. If `LICENSE` is missing, add it before publishing; MVP verification may document this as release-prep remaining work.

- [ ] **Step 6: Commit verification fixes**

If any fixes were needed:

```bash
git add <changed-files>
git commit -m "fix: stabilize mvp verification"
```

If no fixes were needed, do not create an empty commit.

---

## Self-Review

Spec coverage:

- Project scaffold: Task 1.
- TypeScript/Hono/CLI package: Tasks 1, 6, 9.
- Config priority: Task 2.
- Auth: Task 6.
- Redaction: Task 3.
- Model registry: Task 4.
- Mock adapter: Task 5.
- `/health`: Task 6.
- `/v1/models`: Task 6.
- `/debug/models`: Task 6.
- `/v1/chat/completions`: Task 7.
- SSE streaming: Task 7.
- Doctor safety checks: Tasks 8 and 9.
- Docs: Task 10.
- Build/test/package verification: Task 11.

Known intentional gaps:

- Real `AgyCliAdapter` is excluded from MVP and requires a separate controlled-probe plan.
- `/v1/responses` and `/v1/embeddings` are excluded until real protocol support is confirmed.
- Tool calling is excluded until real protocol support is confirmed.

Placeholder scan:

- No implementation step depends on unspecified functions.
- Real protocol unknowns are explicit documentation gates, not implementation placeholders.

Type consistency:

- `ChatCompletionRequest`, `AntigravityChatRequest`, and mapper property names are consistent.
- `ModelRegistry` is injected into `createServer` and reused by models/debug/chat routes.
- `OpenAIHttpError` is used by route code and handled by middleware.

---

Plan complete and saved to `docs/superpowers/plans/2026-06-03-antigravity-openai-proxy-mvp.md`. Two execution options:

1. Subagent-Driven (recommended) - dispatch a fresh subagent per task, review between tasks, fast iteration.

2. Inline Execution - execute tasks in this session using executing-plans, batch execution with checkpoints.

Which approach?
