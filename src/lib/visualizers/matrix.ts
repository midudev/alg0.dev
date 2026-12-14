import type { MatrixState, Step } from '@lib/types'
import { highlightColors } from '@lib/highlight-colors'
import { svgEl } from './concept/dom'
import { caption, disc, prism } from './solids'

function hanoi(svg: SVGSVGElement, board: MatrixState) {
  svg.setAttribute('viewBox', '0 0 580 240')
  const tones = ['', '#52dec1', '#7aaafa', '#a596fc']
  for (let col = 0; col < 3; col++) {
    const x = 100 + col * 190
    disc(svg, x, 163, 90, 31, 10, 'var(--tile-alt)')
    svg.append(
      svgEl('rect', { x: x - 5, y: 32, width: 10, height: 131, rx: 5, fill: 'var(--edge-3d)' }),
    )
    for (let row = board.rows - 1; row >= 0; row--) {
      const size = Number(board.values[row][col])
      if (!size) continue
      const y = 125 - 35 * (board.rows - 1 - row)
      const tone = board.highlights[`${row},${col}`] === 'found' ? '#36e2ae' : tones[size]
      const disk = disc(svg, x, y, 18 + size * 19, 12, 24, tone)
      disk.append(caption(0, 22, size, 15, '#fff'))
    }
    svg.append(caption(x, 222, `${String.fromCharCode(65 + col)} · ${col}`, 15))
  }
}

function terrain(svg: SVGSVGElement, board: MatrixState) {
  const { rows, cols, layout, values, highlights } = board
  const queens = layout === 'queens'
  const width = 42,
    depth = 22
  svg.setAttribute('viewBox', `0 0 ${(rows + cols) * width + 54} ${(rows + cols) * depth + 80}`)
  const origin = rows * width + 27
  // Back to front so walls and pieces occlude only the rear tile edges.
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = origin + (c - r) * width,
        y = 62 + (c + r) * depth
      const key = `${r},${c}`,
        state = highlights[key],
        value = values[r][c]
      const wall = value === 'W'
      const base = (r + c) % 2 ? 'var(--tile)' : 'var(--tile-alt)'
      const accent = state && highlightColors[state]
      const tone = wall
        ? '#7790ae'
        : accent
          ? `color-mix(in srgb,${accent} ${state === 'visited' ? 32 : 78}%,var(--tile))`
          : base
      const height = wall ? 23 : state === 'current' || state === 'checking' ? 15 : 9
      const tile = prism(svg, x, y, 40.5, 21, height, tone)
      if (value === 'Q') {
        disc(tile, 0, -height - 4, 17, 7, 5, '#182742')
        tile.append(
          svgEl('path', {
            d: 'M-14 -20l-5 -19 11 8 8 -14 8 14 11 -8 -5 19z M-14 -17h28v5h-28z',
            fill: '#ffe29e',
            stroke: '#704716',
            strokeWidth: 1.2,
            strokeLinejoin: 'round',
          }),
        )
      } else if (value === 'S' || value === 'E') {
        tile.append(caption(0, -height - 6, value, 17, '#081625'))
      } else if (
        state === 'current' ||
        state === 'path' ||
        state === 'checking' ||
        state === 'conflict'
      ) {
        disc(tile, 0, -height - 3, 10, 5, 4, state === 'conflict' ? '#912536' : '#f6fcff')
      }
      if (!r) svg.append(caption(x + 45, y - 36, c, 12))
      if (!c) svg.append(caption(x - 45, y - 36, r, 12))
    }
}

function table(svg: SVGSVGElement, board: MatrixState) {
  const { layout, rows, cols, values, highlights, rowLabels, colLabels } = board
  const sudoku = layout === 'sudoku',
    sieve = layout === 'sieve'
  const w = sudoku ? 67 : 54,
    h = sudoku ? 54 : 40
  const dx = (c: number) => c * w + (sudoku && c >= 2 ? 8 : 0)
  const dy = (r: number) => r * h + (sudoku && r >= 2 ? 8 : 0)
  const offset = rowLabels ? 40 : 10
  svg.setAttribute('viewBox', `0 0 ${offset + dx(cols) + 14} ${offset + dy(rows) + 12}`)
  for (let c = 0; c < cols; c++) {
    const x = offset + dx(c)
    if (rowLabels) svg.append(caption(x + w / 2, 16, colLabels?.[c] ?? c, 15))
    for (let r = 0; r < rows; r++) {
      const y = offset + dy(r)
      if (!c && rowLabels) svg.append(caption(16, y + h / 2 - 5, rowLabels[r], 15))
      const state = highlights[`${r},${c}`],
        v = values[r][c]
      const dim = sieve && (state === 'placed' || state === 'sorted')
      const active = state && state !== 'given' && !dim
      const tone = active ? highlightColors[state] : (r + c) % 2 ? 'var(--tile)' : 'var(--tile-alt)'
      const g = svgEl('g', { transform: `translate(${x} ${y - (active ? 4 : 0)})` })
      const a = w - 10,
        b = h - 10
      g.append(
        svgEl('path', {
          d: `M0 ${b}v6h${a}l6 -5V-5l-6 5v${b}Z`,
          fill: `color-mix(in srgb,${tone} 44%,#08172c)`,
        }),
        svgEl('path', { d: `M0 0l6 -5h${a}l-6 5Z`, fill: `color-mix(in srgb,${tone} 80%,white)` }),
        svgEl('rect', { width: a, height: b, rx: 2, fill: tone }),
      )
      if (v !== '' && (!sudoku || v !== 0))
        g.append(caption(a / 2, b / 2, v, sudoku ? 22 : 16, active ? '#091935' : 'var(--ink-3d)'))
      if (dim)
        g.append(
          svgEl('line', {
            x1: 8,
            y1: b - 6,
            x2: a - 8,
            y2: 6,
            stroke: 'var(--ink-3d)',
            strokeWidth: 1.5,
          }),
        )
      svg.append(g)
    }
  }
}

export function renderMatrixVisualizer(root: HTMLElement, step: Step) {
  root.className = 'prism-scene flex-1 flex items-center justify-center min-h-0 w-full'
  const board = step.matrix
  root.replaceChildren()
  if (!board) return
  const svg = svgEl('svg', { width: '100%', height: '100%', 'aria-hidden': 'true' })
  svg.style.maxWidth = '860px'
  if (board.layout === 'hanoi') hanoi(svg, board)
  else if (board.layout === 'queens' || board.layout === 'maze') terrain(svg, board)
  else table(svg, board)
  root.setAttribute('role', 'img')
  root.setAttribute(
    'aria-label',
    `${board.rows} × ${board.cols}. ${board.values.map((r) => r.join(' ')).join('; ')}. ${step.description}`,
  )
  root.append(svg)
}
