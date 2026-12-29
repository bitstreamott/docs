import { defineConfig, type DefaultTheme } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// Base path the site is served from. GitHub Pages project sites live under
// /<repo>/, so the workflow sets DOCS_BASE=/<repo>/. Default: the domain root.
const base = `/${(process.env.DOCS_BASE ?? '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')

const enSidebar: DefaultTheme.Sidebar = [
  {
    text: 'Tutorials',
    items: [
      { text: 'Install your first server', link: '/tutorials/install' },
      { text: 'Add your first channel', link: '/tutorials/first-channel' },
      { text: 'Become a reseller', link: '/tutorials/reseller' },
    ],
  },
  {
    text: 'How-to guides',
    collapsed: false,
    items: [
      { text: 'Add a node on another machine', link: '/guides/add-node' },
      { text: 'Cloudflare and HTTPS', link: '/guides/cloudflare-https' },
      { text: 'Panel on Cloudflare Pages', link: '/guides/cloudflare-pages' },
      { text: 'External Postgres and Redis', link: '/guides/external-database' },
      { text: 'Database and Redis security', link: '/guides/database-access' },
      { text: 'Panel access and emergency access', link: '/guides/panel-access' },
      { text: 'Your brand on the panel', link: '/guides/branding' },
      { text: 'Notice videos', link: '/guides/notice-videos' },
      { text: 'Several control replicas', link: '/guides/multi-replica' },
      { text: 'Fallback sources', link: '/guides/fallback-sources' },
      { text: 'Scheduled restarts', link: '/guides/scheduled-restarts' },
      { text: 'On-demand channels', link: '/guides/on-demand' },
      { text: 'Catch-up and adult content', link: '/guides/catch-up' },
      { text: 'DASH sources and output', link: '/guides/dash' },
      { text: 'Server tree and relays', link: '/guides/server-tree' },
      { text: 'Import an M3U list', link: '/guides/import-m3u' },
      { text: 'Movie details from TMDB', link: '/guides/tmdb' },
      { text: 'How movies reach players', link: '/guides/vod-sources' },
      { text: 'Categories, bouquets and plans', link: '/guides/bouquets-plans' },
      { text: 'EPG sources and mapping', link: '/guides/epg' },
      { text: 'Update the panel', link: '/guides/update' },
      { text: 'Backups and restore', link: '/guides/backups' },
      { text: 'Admin tools (mass delete, mass edit, order)', link: '/guides/tools' },
      { text: 'API keys and request signing', link: '/guides/api-keys' },
      { text: 'Permissions and roles', link: '/guides/roles' },
      { text: 'AI explanations', link: '/guides/ai' },
      { text: 'Read the logs', link: '/guides/logs' },
      { text: 'Tune detection', link: '/guides/detection-thresholds' },
      { text: 'IP location (GeoIP)', link: '/guides/geoip' },
      { text: 'Tune CPU and memory', link: '/guides/tuning' },
      { text: 'Add a proxy', link: '/guides/proxies' },
      { text: 'Install a node or proxy from the panel', link: '/guides/install-over-ssh' },
      { text: 'Add or replace a panel proxy', link: '/guides/panel-proxies' },
      { text: 'Plugin store', link: '/guides/plugin-store' },
      { text: 'Publish the docs on GitHub Pages', link: '/guides/docs-site' },
    ],
  },
  {
    text: 'Reference',
    collapsed: false,
    items: [
      { text: 'Admin API', link: '/reference/admin-api' },
      { text: 'Client API (Xtream)', link: '/reference/client-api' },
      { text: 'Legacy API (XUI)', link: '/reference/legacy-api' },
      { text: 'Configuration', link: '/reference/configuration' },
      { text: 'Node protocol', link: '/reference/node-protocol' },
      { text: 'Redis keys', link: '/reference/redis' },
      { text: 'install.sh options', link: '/reference/installer' },
      { text: 'Ports and firewall', link: '/reference/ports' },
      { text: 'Modules', link: '/reference/modules' },
    ],
  },
  {
    text: 'Explanation',
    collapsed: false,
    items: [
      { text: 'Architecture overview', link: '/explanation/architecture' },
      { text: 'Recommended architecture', link: '/explanation/recommended-architecture' },
      { text: 'One node per machine', link: '/explanation/one-node-per-machine' },
      { text: 'Low-cost deployment', link: '/explanation/low-cost-deployment' },
      { text: 'How a viewer connects', link: '/explanation/viewer-flow' },
      { text: 'Stream engine design', link: '/explanation/stream-engine' },
      { text: 'Why the node serves video in Go', link: '/explanation/node-delivery-go-vs-nginx' },
      { text: 'When to use proxy servers', link: '/explanation/proxies' },
      { text: 'Why panel proxies', link: '/explanation/panel-proxies' },
      { text: 'Security model', link: '/explanation/security' },
      { text: 'What we improved', link: '/explanation/improvements' },
      { text: 'Free, with a license', link: '/explanation/licensing' },
    ],
  },
  {
    text: 'Contributing',
    collapsed: true,
    items: [{ text: 'Engineering docs', link: '/contributing/' }],
  },
]

const ptSidebar: DefaultTheme.Sidebar = [
  {
    text: 'Tutoriais',
    items: [
      { text: 'Instale seu primeiro servidor', link: '/pt-BR/tutorials/install' },
      { text: 'Adicione seu primeiro canal', link: '/pt-BR/tutorials/first-channel' },
      { text: 'Seja um revendedor', link: '/pt-BR/tutorials/reseller' },
    ],
  },
  {
    text: 'Guias',
    items: [
      { text: 'Atualizar o painel', link: '/pt-BR/guides/update' },
      { text: 'Backup e restauração', link: '/pt-BR/guides/backups' },
      { text: 'Loja de plugins', link: '/pt-BR/guides/plugin-store' },
    ],
  },
  {
    text: 'Explicações',
    items: [
      { text: 'Gratuito, com licença', link: '/pt-BR/explanation/licensing' },
      { text: 'Implantação de baixo custo', link: '/pt-BR/explanation/low-cost-deployment' },
      { text: 'Por que o node serve vídeo em Go', link: '/pt-BR/explanation/node-entrega-go-vs-nginx' },
    ],
  },
  {
    text: 'Em inglês',
    items: [
      { text: 'Guias, referência e explicações', link: '/guides/add-node' },
    ],
  },
]

export default withMermaid(
  defineConfig({
    title: 'Bitstream',
    description: 'Run your own IPTV service: channels, VOD, resellers and servers from one panel.',
    base,
    cleanUrls: true,
    lastUpdated: true,
    // README.md explains how to work on this site; it is not a page.
    // reviews/ holds working notes with raw HTML-like text; not built as pages.
    srcExclude: ['README.md', 'README.*.md', 'reviews/**'],
    // head is not rewritten by VitePress, so it gets the base by hand.
    head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo-mark.svg` }]],
    themeConfig: {
      logo: '/logo-mark.svg',
      siteTitle: 'Bitstream',
      search: {
        provider: 'local',
        options: {
          locales: {
            'pt-BR': {
              translations: {
                button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
                modal: {
                  noResultsText: 'Nada encontrado para',
                  resetButtonTitle: 'Limpar busca',
                  footer: { selectText: 'abrir', navigateText: 'navegar', closeText: 'fechar' },
                },
              },
            },
          },
        },
      },
    },
    locales: {
      root: {
        label: 'English',
        lang: 'en',
        themeConfig: {
          nav: [
            { text: 'Tutorials', link: '/tutorials/install' },
            { text: 'Guides', link: '/guides/add-node' },
            { text: 'Reference', link: '/reference/admin-api' },
            { text: 'Explanation', link: '/explanation/architecture' },
          ],
          sidebar: enSidebar,
          outline: { level: [2, 3] },
          lastUpdated: { text: 'Last updated' },
          footer: { message: 'Bitstream documentation' },
        },
      },
      'pt-BR': {
        label: 'Português (Brasil)',
        lang: 'pt-BR',
        link: '/pt-BR/',
        themeConfig: {
          nav: [
            { text: 'Tutoriais', link: '/pt-BR/tutorials/install' },
            { text: 'Guias (inglês)', link: '/guides/add-node' },
            { text: 'Referência (inglês)', link: '/reference/admin-api' },
          ],
          sidebar: ptSidebar,
          outline: { level: [2, 3], label: 'Nesta página' },
          lastUpdated: { text: 'Atualizado em' },
          docFooter: { prev: 'Anterior', next: 'Próximo' },
          darkModeSwitchLabel: 'Tema',
          sidebarMenuLabel: 'Menu',
          returnToTopLabel: 'Voltar ao topo',
          langMenuLabel: 'Idioma',
          footer: { message: 'Documentação do Bitstream' },
        },
      },
      es: {
        label: 'Español (próximamente)',
        lang: 'es',
        link: '/es/',
        themeConfig: {
          nav: [{ text: 'Documentación (próximamente)', link: '/es/' }],
          sidebar: [{ text: 'Guías', items: [{ text: 'Actualizar el panel', link: '/es/guides/update' }, { text: 'Copias de seguridad', link: '/es/guides/backups' }, { text: 'Tienda de plugins', link: '/es/guides/plugin-store' }] }],
        },
      },
    },
    mermaid: {},
    // Mermaid is one large chunk, loaded only on pages with diagrams.
    // Pre-bundling mermaid lets the dev server turn its CommonJS deps (dayjs) into ESM.
    vite: { build: { chunkSizeWarningLimit: 4000 }, optimizeDeps: { include: ['mermaid'] } },
  }),
)
