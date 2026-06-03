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
pnpm add -g ./antigravity-gateway-v2-*.tgz
antigravity-gateway-v2 version
antigravity-gateway-v2 doctor
```

## Publish
Publish only after package contents, CLI execution, and docs are verified.
