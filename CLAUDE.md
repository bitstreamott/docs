# CLAUDE.md (bitstreamott/docs, public)

VitePress site (Diátaxis), published at https://bitstreamott.github.io/docs/ (`DOCS_BASE=/docs/`). Workspace layout: see `../CLAUDE.md`.

```bash
pnpm install && pnpm docs:dev      # copies ../spec/openapi/admin.yaml into public/openapi first
pnpm docs:build                    # fails on dead links and em dashes
```

- English at the root, translations in `pt-BR/` and `es/`. Plain human language, short sentences, no em dashes.
- Every command, flag, env var and endpoint must exist in core or in `../spec`. Check before you write it.
- The backend (core) is private: name concepts and packages, never paste its code or link to its files.
- Test streams must be legal (ffmpeg lavfi, Mux or Apple test streams). Never real TV channels.
