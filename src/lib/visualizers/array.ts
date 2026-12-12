/**
 * Array (bar chart) visualizer — plain DOM, no React.
 * Call `renderArrayVisualizer(root, step)` whenever the step changes.
 */
import type { Step } from '@lib/types'
import { highlightColors, DEFAULT_BAR_COLOR } from '@lib/highlight-colors'

function buildChart(root: HTMLElement, length: number) {
  const gap = length > 12 ? '2px' : '4px'
  const bars = document.createElement('div')
  bars.className = 'flex items-end w-full max-w-5xl'
  bars.style.height = 'clamp(200px, 46vh, 420px)'
  bars.style.gap = gap
  bars.setAttribute('aria-hidden', 'true')

  const indices = document.createElement('div')
  indices.className = 'flex w-full max-w-5xl'
  indices.style.gap = gap
  indices.setAttribute('aria-hidden', 'true')

  const columns = Array.from({ length }, (_, index) => {
    const col = document.createElement('div')
    col.className = 'flex-1 flex flex-col items-center justify-end h-full relative'
    const label = document.createElement('span')
    label.className = 'text-[11px] font-mono font-semibold mb-2'
    const bar = document.createElement('div')
    bar.className = 'w-full rounded-t-sm relative'
    col.append(label, bar)
    bars.append(col)

    const cell = document.createElement('div')
    cell.className = 'flex-1 text-center text-[10px] font-mono py-1 rounded-md'
    cell.textContent = String(index)
    indices.append(cell)
    return { label, bar, cell }
  })
  root.replaceChildren(bars, indices)
  return { bars, columns }
}

const charts = new WeakMap<HTMLElement, ReturnType<typeof buildChart>>()

export function renderArrayVisualizer(root: HTMLElement, step: Step): void {
  const { array = [], highlights = {}, sorted = [] } = step

  root.className = 'flex-1 flex flex-col items-center justify-center gap-5 w-full min-h-0'

  if (array.length === 0) {
    root.replaceChildren()
    root.removeAttribute('role')
    root.removeAttribute('aria-label')
    return
  }

  const maxValue = Math.max(...array, 1)

  const activeHighlights = Object.entries(highlights)
    .filter(([, type]) => type)
    .map(([idx, type]) => `index ${idx}: ${type}`)
    .join(', ')

  root.setAttribute('role', 'img')
  root.setAttribute(
    'aria-label',
    `Array visualization: ${array.length} elements [${array.join(', ')}]${activeHighlights ? `. Active: ${activeHighlights}` : ''}`,
  )

  let chart = charts.get(root)
  if (!chart || chart.bars.parentNode !== root || chart.columns.length !== array.length) {
    chart = buildChart(root, array.length)
    charts.set(root, chart)
  }

  for (let index = 0; index < array.length; index++) {
    const value = array[index]
    const { label, bar, cell } = chart.columns[index]
    const highlight = highlights[index]
    const accent = highlight
      ? highlightColors[highlight]
      : sorted.includes(index)
        ? highlightColors.sorted
        : null
    const color = accent ?? DEFAULT_BAR_COLOR
    if (label.textContent !== String(value)) label.textContent = String(value)
    label.style.color = color
    bar.style.height = `${Math.max((value / maxValue) * 100, 2)}%`
    bar.style.backgroundColor = color
    bar.style.opacity = accent ? '1' : '0.6'
    cell.style.backgroundColor = accent ? `${accent}12` : ''
    cell.style.color = accent ?? 'var(--viz-faint)'
    cell.style.borderBottom = highlight ? `2px solid ${color}40` : '2px solid transparent'
  }
}
