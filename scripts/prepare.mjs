// Runs before `vitepress dev` and `vitepress build`.
// 1. Copies the admin OpenAPI spec into public/ so the API reference page can load it.
//    When ../spec is not there (docs/ checked out alone), the copy already in public/ is used.
// 2. Fails on em dashes in the site pages (house style). Internal engineering notes are skipped.
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const docs = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(docs, '..', 'spec', 'openapi', 'admin.yaml')
const dst = join(docs, 'public', 'openapi', 'admin.yaml')

if (existsSync(src)) {
  copyFileSync(src, dst)
  console.log('copied spec/openapi/admin.yaml to public/openapi/')
} else if (existsSync(dst)) {
  console.warn('spec/openapi/admin.yaml not found, using the copy in public/openapi/')
} else {
  console.error('no admin.yaml: put one in public/openapi/ or run from the repository')
  process.exit(1)
}

// Pages written for this site. PLAN.md, ARCHITECTURE.md, research/ and reviews/
// belong to the engineering team and keep their own style.
const skip = new Set(['node_modules', '.vitepress', 'public', 'research', 'reviews', 'scripts'])
const skipFiles = new Set(['PLAN.md', 'ARCHITECTURE.md'])
const bad = []
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) {
      if (!skip.has(name)) walk(p)
    } else if (name.endsWith('.md') && !(dir === docs && skipFiles.has(name))) {
      readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        if (line.includes('—')) bad.push(`${relative(docs, p)}:${i + 1}`)
      })
    }
  }
}
walk(docs)
if (bad.length) {
  console.error('em dashes found (use a period, comma or colon instead):\n  ' + bad.join('\n  '))
  process.exit(1)
}
