<p align="center"><img src=".github/assets/banner.png" alt="Bitstream: IPTV and streaming panel" width="100%"></p>

# Bitstream docs site

**English** | [Português](README.pt-BR.md) | [Español](README.es.md)

The public documentation for [Bitstream](https://github.com/bitstreamott/bitstream), built with [VitePress](https://vitepress.dev). Published at https://bitstreamott.github.io/docs/.

## Run it

Needs Node.js 20.19 or newer and pnpm 12 (`corepack enable`).

```sh
pnpm install
pnpm docs:dev       # http://localhost:5173, reloads on save
pnpm docs:build     # static site in .vitepress/dist, fails on dead links
pnpm docs:preview   # serve the build
```

The site is served from `/` by default. The workflow `.github/workflows/docs.yml` builds it with `DOCS_BASE=/docs/` for https://bitstreamott.github.io/docs/. Publishing is in `guides/docs-site.md`.

`docs:dev` and `docs:build` first run `scripts/prepare.mjs`, which:

1. Copies `../spec/openapi/admin.yaml` (the bitstreamott/spec repo checked out next to this one) to `public/openapi/admin.yaml` for the API reference page. If `../spec` is missing, the copy already in `public/` is used. Commit the copy. CI checks out spec at the tag pinned in the workflow (`SPEC_REF`).
2. Fails the build if a site page contains an em dash (house style). The engineering notes are skipped.

## Layout

The site follows [Diátaxis](https://diataxis.fr):

| Folder | Kind | Rule of thumb |
|---|---|---|
| `tutorials/` | Learning | One path from zero to a result. No choices, no theory. |
| `guides/` | How-to | One task for someone who knows the basics. |
| `reference/` | Reference | Facts to look up: flags, keys, endpoints, ports. |
| `explanation/` | Explanation | Why it works this way. |
| `contributing/` | Links to the engineering docs | |
| `pt-BR/`, `es/` | Translations | |

`status.md` lists what works and what is coming next. Update it when a part ships, then remove the matching "Coming next" badges and callouts.

`reviews/` is left out of the build (`srcExclude` in `.vitepress/config.mts`). Engineering notes (plan, research, QA reviews) live in the private core repository, not here. Public pages may name a concept or a package of the backend, never paste its code.

Config is in `.vitepress/config.mts` (sidebar, nav, locales, search). Theme colors are in `.vitepress/theme/custom.css`, matching the panel tokens in `src/style.css` of bitstreamott/web.

## Add a page

1. Create the Markdown file in the right folder.
2. Add it to the sidebar in `.vitepress/config.mts`.
3. Run `pnpm docs:build`. It fails on broken links.

Writing rules:

- Second person, short sentences, plain words. No em dashes.
- Every command, flag, env var and endpoint must exist in the code or in bitstreamott/spec. Check before you write it.
- Something not built yet gets `<Badge type="warning" text="Coming next" />` in the title and a `::: warning Coming next` box saying what is missing.
- Warnings go in `::: warning` or `::: danger` boxes.
- Diagrams: a fenced `mermaid` block.
- Use legal test sources only (`bs-node dev-source`, Mux or Apple test streams). Never real TV channels.

## Add a translation

Locales are in `.vitepress/config.mts` under `locales`. English is the root. To translate a page, copy it to the same path under `pt-BR/` (or `es/`), translate it, and add it to that locale's sidebar. Links to pages that are not translated yet point to the English page and say "(em inglês)" / "(en inglés)".

## Admin API reference

`reference/admin-api.md` embeds `public/api-reference.html` in an iframe. That page loads [Scalar](https://github.com/scalar/scalar) from jsDelivr, pinned to an exact version, and renders `public/openapi/admin.yaml`. The iframe keeps Scalar's styles away from the docs theme. To upgrade Scalar, change the version in `public/api-reference.html` and check the page in light and dark mode.

## Dependencies

Versions in `package.json` are pinned exactly. `pnpm-workspace.yaml` allows esbuild's install script and hoists a few Mermaid dependencies that `vitepress-plugin-mermaid` pre-bundles by name.

## License

The docs text, like the rest of the public Bitstream repositories, is under the GNU Affero General Public License v3.0 only. See [LICENSE](LICENSE).
