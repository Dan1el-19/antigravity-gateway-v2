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
