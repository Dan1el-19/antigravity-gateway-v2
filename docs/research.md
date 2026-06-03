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
