/** Run after bun run build. Check the actual static output, including the SPA fragments. */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const site = 'https://alg0.dev'
const read = (file) => readFileSync(join('dist', file), 'utf8')
const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1])
const schema = (html) =>
  JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])['@graph']
const urls = readdirSync('dist')
  .filter((name) => /^sitemap-\d+\.xml$/.test(name))
  .flatMap((file) => all(read(file), /<loc>(.*?)<\/loc>/g))
const pages = new Set(urls)
const titles = new Set()
const descriptions = new Set()
const sizes = new Map()
const algorithms = new Set()

assert(pages.has(site + '/'))
assert.equal(pages.size, urls.length, 'Duplicate URL in sitemap')

for (const url of pages) {
  const { pathname, origin } = new URL(url)
  assert.equal(origin, site)
  assert(pathname.endsWith('/'), url)
  const html = read(pathname + 'index.html')
  const lang = pathname.startsWith('/es/') ? 'es' : 'en'
  const en = pathname.replace(/^\/es\//, '/')
  const head = html.slice(0, html.indexOf('</head>'))
  assert(head.includes(`<html lang="${lang}"`), url)
  assert(head.includes(`rel="canonical" href="${url}"`), url)
  assert(!head.includes('noindex'), url)
  assert.equal(all(html, /<h1\b/g).length, 1, url)

  for (const [locale, path] of Object.entries({ en, es: '/es' + en, 'x-default': en })) {
    assert(pages.has(site + path), path)
    assert(head.includes(`hreflang="${locale}" href="${site}${path}"`), url)
  }
  for (const href of all(html, /<a\b[^>]*? href="(\/[^"]*)"/g)) {
    assert(pages.has(site + href), `${url} links to ${href}`)
  }

  const title = head.match(/<title>(.+?)<\/title>/)[1]
  const description = head.match(/name="description" content="([^"]+)"/)[1]
  assert(!titles.has(title), title)
  assert(!descriptions.has(description) && !description.endsWith('...'), description)
  titles.add(title)
  descriptions.add(description)
  const graph = schema(head)
  const page = graph[0]
  assert.equal(page.url, url)
  assert.equal(page.inLanguage, lang)
  const modules = all(head, /rel="modulepreload" href="([^"]+)"/g)
  const js = modules.reduce((bytes, file) => bytes + statSync(join('dist', file)).size, 0)
  assert(js > 0, url)
  sizes.set(page['@type'], Math.max(js, sizes.get(page['@type']) ?? 0))

  if (page['@type'] === 'LearningResource') {
    const id = en.split('/')[1]
    algorithms.add(id)
    assert.deepEqual(schema(read(`algorithm-content/${lang}/${id}/index.html`)), graph, url)
    assert.deepEqual(all(html, /data-code-language-block="([^"]+)"/g), ['javascript'], url)
  } else {
    assert(!html.includes('data-code-panel-shell'), url)
    assert(!modules.some((file) => file.includes('AlgoStage')), url)
  }
}
assert(algorithms.size > 0)
for (const id of algorithms) {
  for (const lang of ['javascript', 'python', 'java', 'cpp', 'rust']) {
    const code = read(`algorithm-code/${id}/${lang}/index.html`)
    assert.deepEqual(all(code, /data-code-language-block="([^"]+)"/g), [lang], id)
    assert(code.includes('data-code-line="1"'), id)
  }
}
assert(read('404.html').includes('noindex'))
console.log(
  `${pages.size} pages, ${algorithms.size} algorithms. Largest preloaded JS by page type (bytes)`,
  Object.fromEntries(sizes),
)
