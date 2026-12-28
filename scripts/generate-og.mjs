/**
 * Generate the site icons and social previews locally with bun run og:generate.
 * Requires ImageMagick for ICO and JPEG encoding and the site fonts as TTF.
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { algorithmCatalog, catalogCategories } from '../src/lib/algorithms/catalog.ts'

const root = join(import.meta.dirname, '..')
const outDir = join(root, 'public', 'og')
const fontDir = join(root, 'fonts-src', 'og')
mkdirSync(outDir, { recursive: true })

const FONT_PIXEL = join(fontDir, 'GeistPixel-Square.ttf')
const FONT_MONO = join(fontDir, 'GeistMono.ttf')
const font = {
  fontFiles: [FONT_PIXEL, FONT_MONO],
  loadSystemFonts: false,
  defaultFontFamily: 'Geist Pixel Square',
}

// Pixel art on the same grid as the favicon, using the sidebar's category colours.
const artwork = {
  Concepts: {
    color: '#38bdf8',
    pixels: [
      '...######...',
      '..########..',
      '.###....###.',
      '.##......##.',
      '.##......##.',
      '.###....###.',
      '..###..###..',
      '...######...',
      '....####....',
      '............',
      '....####....',
      '.....##.....',
    ],
  },
  'Data Structures': {
    color: '#a78bfa',
    pixels: [
      '############',
      '############',
      '............',
      '............',
      '############',
      '############',
      '............',
      '............',
      '############',
      '############',
    ],
  },
  Sorting: {
    color: '#34d399',
    pixels: [
      '.........##',
      '.........##',
      '.........##',
      '......##.##',
      '......##.##',
      '......##.##',
      '...##.##.##',
      '...##.##.##',
      '...##.##.##',
      '##.##.##.##',
      '##.##.##.##',
      '##.##.##.##',
    ],
  },
  Searching: {
    color: '#fbbf24',
    pixels: [
      '..#####.....',
      '.#######....',
      '###...###...',
      '##.....##...',
      '##.....##...',
      '##.....##...',
      '###...###...',
      '.########...',
      '..########..',
      '........###.',
      '.........###',
      '..........##',
    ],
  },
  Graphs: {
    color: '#22d3ee',
    pixels: [
      '....####....',
      '....####....',
      '....####....',
      '....####....',
      '.....##.....',
      '.##########.',
      '.##########.',
      '.##......##.',
      '####....####',
      '####....####',
      '####....####',
      '####....####',
    ],
  },
  'Dynamic Programming': {
    color: '#fb923c',
    pixels: [
      '###.###.###',
      '###.###.###',
      '###.###.###',
      '...........',
      '###.###.###',
      '###.###.###',
      '###.###.###',
      '...........',
      '###.###.###',
      '###.###.###',
      '###.###.###',
    ],
  },
  Backtracking: {
    color: '#fb7185',
    pixels: [
      '....##......',
      '...###......',
      '..###.......',
      '.#########..',
      '###########.',
      '.###.....###',
      '..###.....##',
      '...###....##',
      '....##...###',
      '......#####.',
      '......####..',
    ],
  },
  'Divide and Conquer': {
    color: '#818cf8',
    pixels: [
      '#####..#####',
      '#####..#####',
      '##........##',
      '##..####..##',
      '....####....',
      '....####....',
      '##..####..##',
      '##........##',
      '#####..#####',
      '#####..#####',
    ],
  },
  Math: {
    color: '#e879f9',
    pixels: [
      '.###########',
      '############',
      '##.##...##..',
      '...##...##..',
      '...##...##..',
      '...##...##..',
      '...##...##..',
      '..###...##..',
      '..##....###.',
      '.###.....###',
      '.##.......##',
    ],
  },
  Compression: {
    color: '#a3e635',
    pixels: [
      '##........##',
      '###......###',
      '.###....###.',
      '..###..###..',
      '#####..#####',
      '............',
      '............',
      '#####..#####',
      '..###..###..',
      '.###....###.',
      '###......###',
      '##........##',
    ],
  },
}

function ensureFonts() {
  if (existsSync(FONT_PIXEL) && existsSync(FONT_MONO)) return

  // Convert site woff2 sources → TTF for resvg (one-time local helper)
  try {
    execFileSync(
      'python3',
      [
        '-c',
        `
from fontTools.ttLib import TTFont
from pathlib import Path
pairs = [
  ('fonts-src/GeistPixel-Square.woff2', 'fonts-src/og/GeistPixel-Square.ttf'),
  ('fonts-src/GeistMono-Variable.woff2', 'fonts-src/og/GeistMono.ttf'),
]
for src, dst in pairs:
  font = TTFont(src)
  font.flavor = None
  Path(dst).parent.mkdir(parents=True, exist_ok=True)
  font.save(dst)
  print('wrote', dst)
`,
      ],
      {
        cwd: root,
        stdio: 'pipe',
      },
    )
  } catch (error) {
    console.error(
      'Missing Geist TTF fonts and could not convert from woff2.\n' +
        'Run once with fonttools: python3 -m pip install fonttools brotli\n' +
        `Expected: ${FONT_PIXEL}`,
    )
    process.exit(1)
  }

  if (!existsSync(FONT_PIXEL) || !existsSync(FONT_MONO)) {
    console.error('Font conversion failed.')
    process.exit(1)
  }
}

function escapeXml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const favicon = readFileSync(join(root, 'public/favicon.svg'), 'utf8')
const logo = new Resvg(favicon).render().asPng().toString('base64')

function generateIcons() {
  const lightIcon = favicon.replace('#fff', '#171717').replace('#000', '#fff')
  writeFileSync(join(root, 'public/favicon-light.svg'), lightIcon)

  // All three ICO sizes divide 96 evenly, keeping the pixel grid sharp.
  const input = new Resvg(favicon, { fitTo: { mode: 'width', value: 96 } }).render().asPng()
  execFileSync(
    'magick',
    ['png:-', '-filter', 'box', '-define', 'icon:auto-resize=48,32,16', join(root, 'public/favicon.ico')],
    { input },
  )

  // iOS rounds the corners itself.
  const appleIcon = new Resvg(favicon, { background: '#fff', fitTo: { mode: 'width', value: 180 } })
  writeFileSync(join(root, 'public/apple-touch-icon.png'), appleIcon.render().asPng())
}

// Sample the dark glyph inside the tile's two-pixel margin.
function homeArtwork() {
  const { pixels } = new Resvg(favicon, { fitTo: { mode: 'width', value: 16 } }).render()
  const tile = pixels.subarray(8 * 4, 8 * 4 + 3)
  return {
    color: `#${tile.toString('hex')}`,
    pixels: Array.from({ length: 12 }, (_, y) =>
      Array.from({ length: 12 }, (_, x) =>
        pixels[((y + 2) * 16 + x + 2) * 4] === tile[0] ? '.' : '#',
      ).join(''),
    ),
  }
}

function illustration({ pixels, color }) {
  const width = pixels[0].length
  const height = pixels.length
  const unit = 372 / Math.max(width, height)
  const blocks = []
  // Paint from back to front so each block covers its neighbours' hidden faces.
  for (const [y, row] of pixels.entries()) {
    for (let x = 0; x < width; x++) {
      if (row[x] !== '#') continue
      const left = (x - width / 2) * unit
      const top = (y - height / 2) * unit - left * 0.3
      blocks.push(`<use href="#block" transform="translate(${left} ${top}) scale(${unit / 32})"/>`)
    }
  }

  return `
    <defs>
      <g id="block" fill="${color}" stroke="#020907" stroke-width="1.25" stroke-linejoin="round">
        <path d="M0 0l-24 -13 32 -9.6 24 13Z"/>
        <path d="M0 0l-24 -13 32 -9.6 24 13Z" fill="white" fill-opacity=".4"/>
        <path d="M0 0l-24 -13v32l24 13Z" fill="#060908"/>
        <path d="M0 0l-24 -13v32l24 13Z" fill-opacity=".44"/>
        <path d="M0 0l32 -9.6v32L0 32Z"/>
      </g>
    </defs>
    <g transform="translate(920 325)">
      ${blocks.reverse().join('')}
    </g>`
}

function measure(text) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="200">
    <text y="120" font-family="Geist Pixel Square" font-size="100">${escapeXml(text)}</text>
  </svg>`
  return new Resvg(svg, { font }).getBBox().width
}

// Find the most balanced wrap, then fit even the longest title to the left column.
function headline(title) {
  const words = title.split(' ')
  let lines = [title]
  let width = measure(title)
  if (width > 535) {
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
      const widest = Math.max(...pair.map(measure))
      if (widest < width) {
        lines = pair
        width = widest
      }
    }
  }
  const size = Math.min(115, Math.floor((570 * 100) / width))
  return lines
    .map((line, i) => {
      const y = 316 + size * (0.34 + i - (lines.length - 1) / 2)
      return `<text x="74" y="${y}" font-size="${size}">${escapeXml(line)}</text>`
    })
    .join('')
}

function buildSvg(title, subtitle, art) {
  return `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect x="11" y="11" width="2" height="2" fill="#39413e"/>
      </pattern>
      <linearGradient id="fade">
        <stop offset="0.35" stop-color="#050606"/>
        <stop offset="0.7" stop-color="#050606" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="halo">
        <stop stop-color="${art.color}" stop-opacity=".17"/>
        <stop offset="1" stop-color="${art.color}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="#050606"/>
    <rect width="1200" height="630" fill="url(#dots)"/>
    <rect width="1200" height="630" fill="url(#fade)"/>
    <circle cx="905" cy="315" r="385" fill="url(#halo)"/>
    <image x="80" y="68" width="64" height="64" href="data:image/png;base64,${logo}"/>
    <g font-family="Geist Pixel Square" fill="#fafafa">
      <text x="162" y="114" font-size="44">alg0.dev</text>
      ${headline(title)}
    </g>
    <path d="M81 507v28l23 -14Z" fill="${art.color}"/>
    <text x="126" y="533" fill="#c6ccca" font-size="34" font-family="Geist Mono">${escapeXml(subtitle)}</text>
    ${illustration(art)}
  </svg>`
}

function generate(slug, title, subtitle, art) {
  const png = new Resvg(buildSvg(title, subtitle, art), { font }).render().asPng()
  if (slug === 'default') writeFileSync(join(root, 'public/og-image.png'), png)
  execFileSync(
    'magick',
    ['png:-', '-quality', '85', '-strip', '-sampling-factor', '4:4:4', join(outDir, `${slug}.jpg`)],
    { input: png },
  )
}

ensureFonts()
generateIcons()
generate('default', 'Algorithm Visualizer', 'Learn step by step', homeArtwork())
copyFileSync(join(outDir, 'default.jpg'), join(root, 'public/og-image.jpg'))

for (const { name, algorithms } of catalogCategories) {
  const slug = name.toLowerCase().replaceAll(' ', '-')
  generate(`category-${slug}`, name, 'Algorithm Visualizer', artwork[name])
  for (const algorithm of algorithms) {
    generate(algorithm.id, algorithm.name, name, artwork[name])
  }
}

console.log(
  `Generated previews for the home page, ${catalogCategories.length} categories and ${algorithmCatalog.length} algorithms.`,
)
