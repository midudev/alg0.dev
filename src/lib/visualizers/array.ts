import type { Step } from '@lib/types'
import { highlightColors } from '@lib/highlight-colors'

function buildChart(root: HTMLElement, length: number) {
  const bars = document.createElement('div')
  bars.className = 'prism-chart'
  bars.setAttribute('aria-hidden', 'true')
  bars.style.setProperty('--count', String(length))
  const columns = Array.from({ length }, (_, index) => {
    const col = document.createElement('div')
    col.className = 'prism-slot'
    const bar = document.createElement('div')
    bar.className = 'prism-bar'
    const label = document.createElement('span')
    const cell = document.createElement('small')
    cell.textContent = String(index)
    bar.append(label)
    col.append(bar, cell)
    bars.append(col)
    return { label, bar, col }
  })
  root.replaceChildren(bars)
  return { bars, columns }
}

const charts = new WeakMap<HTMLElement, ReturnType<typeof buildChart>>()

export function renderArrayVisualizer(root: HTMLElement, step: Step): void {
  const { array = [], highlights = {}, sorted = [] } = step
  root.className = 'flex-1 flex items-center justify-center w-full min-h-0 prism-scene'
  if (array.length === 0) {
    root.replaceChildren()
    root.removeAttribute('role')
    root.removeAttribute('aria-label')
    return
  }
  const maxValue = Math.max(...array, 1)
  root.setAttribute('role', 'img')
  root.setAttribute('aria-label', `[${array.join(', ')}]. ${step.description ?? ''}`)
  let chart = charts.get(root)
  if (!chart || chart.bars.parentNode !== root || chart.columns.length !== array.length) {
    chart = buildChart(root, array.length)
    charts.set(root, chart)
  }
  for (const [index, value] of array.entries()) {
    const { label, bar, col } = chart.columns[index]
    const state = highlights[index] ?? (sorted.includes(index) ? 'sorted' : undefined)
    if (label.textContent !== String(value)) label.textContent = String(value)
    bar.style.height = `max(2px, ${(100 * value) / maxValue}%)`
    col.style.setProperty('--tone', state ? highlightColors[state] : 'var(--block)')
    col.classList.toggle('is-lit', !!state)
  }
}
