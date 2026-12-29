/**
 * Subsets the original fonts in `fonts-src/` into `src/assets/fonts/`.
 * Vite fingerprints them at build time, so they ship under `/_astro/` with an
 * immutable cache policy.
 *
 * The site only ships English and Spanish copy plus code samples, so the full
 * fonts (Cyrillic, Greek, Vietnamese, thousands of symbols) are mostly dead
 * weight. Run `bun run fonts:subset` after replacing a font or after adding
 * characters to the site copy, code samples or visualizations.
 */
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import subsetFont from 'subset-font'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR = join(root, 'fonts-src')
const OUT_DIR = join(root, 'src/assets/fonts')

// Keep printable ASCII, Spanish input and typographic punctuation even if a
// particular character is absent from the current catalog. Include every other
// character used by server templates, client renderers and translated lessons.
const characters = new Set('¡¿ÁÉÍÓÚÜÑáéíóúüñ «»‘’“”…–—')
for (let code = 32; code <= 126; code++) characters.add(String.fromCharCode(code))
const source = join(root, 'src')
for (const path of await readdir(source, { recursive: true })) {
  if (!/\.(?:astro|ts|css)$/.test(path)) continue
  const text = await readFile(join(source, path), 'utf8')
  for (const char of text) {
    if (char.codePointAt(0) > 126) characters.add(char)
  }
}
const CHARSET = [...characters].sort().join('')

/** The UI only uses weights 400–600 (code up to 700), so variable axes are clipped. */
const FONTS = [
  {
    file: 'Geist-Variable.woff2',
    variationAxes: { wght: { min: 400, max: 600 } },
  },
  {
    file: 'GeistMono-Variable.woff2',
    output: 'GeistMono-Numbers.woff2',
    charset: ' 0123456789./—×',
    variationAxes: { wght: { min: 400, max: 700 } },
  },
  {
    file: 'GeistMono-Variable.woff2',
    variationAxes: {
      wght: {
        min: 400,
        max: 700,
      },
    },
  },
  // Its automatic hinting distorts the pixel grid, and only Windows applies it:
  // at 14px the x-height grows a whole pixel and the strokes look too thin.
  { file: 'GeistPixel-Square.woff2', noHinting: true },
]

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`

await mkdir(OUT_DIR, { recursive: true })

for (const { file, output = file, charset = CHARSET, variationAxes, noHinting } of FONTS) {
  const original = await readFile(join(SRC_DIR, file))
  const subset = await subsetFont(original, charset, {
    targetFormat: 'woff2',
    variationAxes,
    noHinting,
  })
  await writeFile(join(OUT_DIR, output), subset)

  const { size } = await stat(join(SRC_DIR, file))
  const saved = Math.round((1 - subset.length / size) * 100)
  console.log(`${output}: ${kb(size)} → ${kb(subset.length)} (-${saved}%)`)
}
