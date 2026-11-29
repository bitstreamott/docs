# Engineering docs

This section is for people working on Bitstream itself. Bitstream lives in five repositories under [github.com/bitstreamott](https://github.com/bitstreamott):

| Repository | What | Visibility |
|---|---|---|
| `bitstream` | The installer, compose and Helm examples, releases with the binaries | Public |
| `web` | The web panel (Vue 3 + TypeScript) | Public |
| `docs` | This site | Public |
| `spec` | The API contracts | Public |
| `core` | The Go services `bs-control`, `bs-node`, `bs-license` | Private |

## Contracts

- `openapi/admin.yaml` in `spec`: the admin API contract. Rendered in the [admin API reference](/reference/admin-api).
- `client-api.md` in `spec`: the Xtream compatible client API contract. Summarized in the [client API reference](/reference/client-api).
- How the parts fit together: [architecture](/explanation/architecture) and the [node protocol](/reference/node-protocol).

## Web panel

- `README.md` and `docs/ARCHITECTURE.md` in `web`: how the panel is built and how to run it.
- The panel talks to the backend only through the admin API contract.

## Working on this site

See `README.md` in `docs` for how to run the site, add a page, and add a translation.
