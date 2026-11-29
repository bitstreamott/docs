# Site de documentação do Bitstream

[English](README.md) | **Português** | [Español](README.es.md)

A documentação pública do [Bitstream](https://github.com/bitstreamott/bitstream), feita com [VitePress](https://vitepress.dev). Publicada em https://bitstreamott.github.io/docs/.

## Rodar

Precisa de Node.js 20.19 ou mais novo e pnpm 12 (`corepack enable`).

```sh
pnpm install
pnpm docs:dev       # http://localhost:5173, recarrega ao salvar
pnpm docs:build     # site estático em .vitepress/dist, falha com links quebrados
pnpm docs:preview   # serve o build
```

O site é servido em `/` por padrão. O workflow `.github/workflows/docs.yml` gera o build com `DOCS_BASE=/docs/` para https://bitstreamott.github.io/docs/. A publicação está em `guides/docs-site.md`.

`docs:dev` e `docs:build` rodam antes o `scripts/prepare.mjs`, que:

1. Copia `../spec/openapi/admin.yaml` (o repositório bitstreamott/spec baixado ao lado deste) para `public/openapi/admin.yaml`, para a página de referência da API. Se `../spec` não existir, usa a cópia que já está em `public/`. Faça commit da cópia. O CI baixa o spec na tag fixada no workflow (`SPEC_REF`).
2. Falha o build se uma página do site tiver travessão (regra da casa). As notas de engenharia ficam de fora.

## Organização

O site segue o [Diátaxis](https://diataxis.fr):

| Pasta | Tipo | Regra prática |
|---|---|---|
| `tutorials/` | Aprender | Um caminho do zero a um resultado. Sem escolhas, sem teoria. |
| `guides/` | Como fazer | Uma tarefa, para quem já sabe o básico. |
| `reference/` | Referência | Fatos para consultar: flags, chaves, endpoints, portas. |
| `explanation/` | Explicação | Por que funciona assim. |
| `contributing/` | Links para a documentação de engenharia | |
| `pt-BR/`, `es/` | Traduções | |

`status.md` lista o que funciona e o que vem a seguir. Atualize quando uma parte for entregue e tire os selos e avisos "Coming next" correspondentes.

`reviews/` fica fora do build (`srcExclude` em `.vitepress/config.mts`). As notas de engenharia (plano, pesquisa, revisões de QA) ficam no repositório privado core, não aqui. Uma página pública pode citar um conceito ou um pacote do backend, mas nunca colar o código dele.

A configuração fica em `.vitepress/config.mts` (menu lateral, navegação, idiomas, busca). As cores do tema ficam em `.vitepress/theme/custom.css`, iguais às do painel em `src/style.css` do bitstreamott/web.

## Adicionar uma página

1. Crie o arquivo Markdown na pasta certa.
2. Adicione no menu lateral em `.vitepress/config.mts`.
3. Rode `pnpm docs:build`. Ele falha com links quebrados.

Regras de escrita:

- Segunda pessoa, frases curtas, palavras simples. Sem travessões.
- Todo comando, flag, variável de ambiente e endpoint precisa existir no código ou no bitstreamott/spec. Confira antes de escrever.
- O que ainda não existe ganha `<Badge type="warning" text="Coming next" />` no título e um quadro `::: warning Coming next` dizendo o que falta.
- Avisos vão em quadros `::: warning` ou `::: danger`.
- Diagramas: um bloco `mermaid`.
- Use só fontes de teste legais (`bs-node dev-source`, streams de teste da Mux ou da Apple). Nunca canais de TV reais.

## Adicionar uma tradução

Os idiomas ficam em `.vitepress/config.mts`, em `locales`. O inglês é a raiz. Para traduzir uma página, copie para o mesmo caminho em `pt-BR/` (ou `es/`), traduza e adicione no menu lateral desse idioma. Links para páginas ainda não traduzidas apontam para a página em inglês e dizem "(em inglês)" / "(en inglés)".

## Referência da API de admin

`reference/admin-api.md` mostra `public/api-reference.html` num iframe. Essa página carrega o [Scalar](https://github.com/scalar/scalar) do jsDelivr, numa versão exata, e mostra `public/openapi/admin.yaml`. O iframe mantém os estilos do Scalar longe do tema da documentação. Para atualizar o Scalar, mude a versão em `public/api-reference.html` e confira a página nos temas claro e escuro.

## Dependências

As versões no `package.json` são fixas. `pnpm-workspace.yaml` permite o script de instalação do esbuild e eleva algumas dependências do Mermaid que o `vitepress-plugin-mermaid` pré-empacota pelo nome.

## Licença

O texto da documentação, como o resto dos repositórios públicos do Bitstream, está sob a GNU Affero General Public License v3.0 only. Veja [LICENSE](LICENSE).
