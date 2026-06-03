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
