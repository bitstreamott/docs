# Sitio de documentación de Bitstream

[English](README.md) | [Português](README.pt-BR.md) | **Español**

La documentación pública de [Bitstream](https://github.com/bitstreamott/bitstream), hecha con [VitePress](https://vitepress.dev). Publicada en https://bitstreamott.github.io/docs/.

## Ejecutar

Necesita Node.js 20.19 o más nuevo y pnpm 12 (`corepack enable`).

```sh
pnpm install
pnpm docs:dev       # http://localhost:5173, recarga al guardar
pnpm docs:build     # sitio estático en .vitepress/dist, falla con enlaces rotos
pnpm docs:preview   # sirve el build
```

El sitio se sirve en `/` por defecto. El workflow `.github/workflows/docs.yml` genera el build con `DOCS_BASE=/docs/` para https://bitstreamott.github.io/docs/. La publicación está en `guides/docs-site.md`.

`docs:dev` y `docs:build` ejecutan antes `scripts/prepare.mjs`, que:

1. Copia `../spec/openapi/admin.yaml` (el repositorio bitstreamott/spec descargado junto a este) a `public/openapi/admin.yaml`, para la página de referencia de la API. Si `../spec` no existe, usa la copia que ya está en `public/`. Haz commit de la copia. El CI descarga spec en el tag fijado en el workflow (`SPEC_REF`).
2. Falla el build si una página del sitio tiene una raya (regla de la casa). Las notas de ingeniería quedan fuera.

## Organización

El sitio sigue [Diátaxis](https://diataxis.fr):

| Carpeta | Tipo | Regla práctica |
|---|---|---|
| `tutorials/` | Aprender | Un camino de cero a un resultado. Sin opciones, sin teoría. |
| `guides/` | Cómo hacer | Una tarea, para quien ya sabe lo básico. |
| `reference/` | Referencia | Datos para consultar: flags, claves, endpoints, puertos. |
| `explanation/` | Explicación | Por qué funciona así. |
| `contributing/` | Enlaces a la documentación de ingeniería | |
| `pt-BR/`, `es/` | Traducciones | |

`status.md` lista lo que funciona y lo que viene después. Actualízalo cuando se entregue una parte y quita las insignias y avisos "Coming next" que correspondan.

`reviews/` queda fuera del build (`srcExclude` en `.vitepress/config.mts`). Las notas de ingeniería (plan, investigación, revisiones de QA) están en el repositorio privado core, no aquí. Una página pública puede nombrar un concepto o un paquete del backend, pero nunca pegar su código.

La configuración está en `.vitepress/config.mts` (menú lateral, navegación, idiomas, búsqueda). Los colores del tema están en `.vitepress/theme/custom.css`, iguales a los del panel en `src/style.css` de bitstreamott/web.

## Agregar una página

1. Crea el archivo Markdown en la carpeta correcta.
2. Agrégalo al menú lateral en `.vitepress/config.mts`.
3. Ejecuta `pnpm docs:build`. Falla con enlaces rotos.

Reglas de escritura:

- Segunda persona, frases cortas, palabras simples. Sin rayas.
- Todo comando, flag, variable de entorno y endpoint tiene que existir en el código o en bitstreamott/spec. Revísalo antes de escribir.
- Lo que aún no existe lleva `<Badge type="warning" text="Coming next" />` en el título y un cuadro `::: warning Coming next` que dice qué falta.
- Los avisos van en cuadros `::: warning` o `::: danger`.
- Diagramas: un bloque `mermaid`.
- Usa solo fuentes de prueba legales (`bs-node dev-source`, streams de prueba de Mux o de Apple). Nunca canales de TV reales.

## Agregar una traducción

Los idiomas están en `.vitepress/config.mts`, en `locales`. El inglés es la raíz. Para traducir una página, cópiala a la misma ruta en `pt-BR/` (o `es/`), tradúcela y agrégala al menú lateral de ese idioma. Los enlaces a páginas aún sin traducir apuntan a la página en inglés y dicen "(em inglês)" / "(en inglés)".

## Referencia de la API de admin

`reference/admin-api.md` muestra `public/api-reference.html` en un iframe. Esa página carga [Scalar](https://github.com/scalar/scalar) desde jsDelivr, en una versión exacta, y muestra `public/openapi/admin.yaml`. El iframe mantiene los estilos de Scalar lejos del tema de la documentación. Para actualizar Scalar, cambia la versión en `public/api-reference.html` y revisa la página en los temas claro y oscuro.

## Dependencias

Las versiones en `package.json` son fijas. `pnpm-workspace.yaml` permite el script de instalación de esbuild y eleva algunas dependencias de Mermaid que `vitepress-plugin-mermaid` preempaqueta por nombre.

## Licencia

El texto de la documentación, como el resto de los repositorios públicos de Bitstream, está bajo la GNU Affero General Public License v3.0 only. Ver [LICENSE](LICENSE).
