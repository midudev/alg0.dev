/**
 * Graph visualizer — plain DOM (SVG), no React.
 */
import { disc } from './solids'
import type { GraphState, Step } from '@lib/types'
import type { Locale } from '@i18n/translations'
import { playbackLabels } from '@i18n/translations'

const NODE_RADIUS = 22

const colors = {
  nodeDefault: 'var(--tile-alt)',
  nodeVisited: '#5ee4c3',
  nodeCurrent: '#ffbc55',
  edgeDefault: 'var(--edge-3d)',
  edgeVisited: '#46c9ae',
  edgeCurrent: '#ffbc55',
  strokeDefault: 'var(--edge-3d)',
  strokeVisited: '#3ad5a6',
  strokeCurrent: '#e59127',
  weightText: 'var(--ink-3d)',
  weightBg: 'var(--surface)',
}

const SVG_NS = 'http://www.w3.org/2000/svg'

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | undefined> = {},
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue
    node.setAttribute(k, String(v))
  }
  return node
}

function buildGraph({ nodes, edges, directed }: GraphState) {
  const svg = svgEl('svg', {
    viewBox: directed ? '0 0 400 340' : '0 0 500 350',
    class: 'w-full max-w-3xl',
  })
  svg.style.maxHeight = 'min(55vh, 480px)'
  svg.style.height = 'auto'
  svg.setAttribute('aria-hidden', 'true')

  const defs = svgEl('defs')
  // User-space units: the default bounding box is empty for horizontal and vertical edges,
  // which would make the highlighted edge disappear.
  const filter = svgEl('filter', {
    id: 'glow',
    filterUnits: 'userSpaceOnUse',
    x: '-10%',
    y: '-10%',
    width: '120%',
    height: '120%',
  })
  const blur = svgEl('feGaussianBlur', { stdDeviation: '3', result: 'coloredBlur' })
  const merge = svgEl('feMerge')
  merge.append(
    svgEl('feMergeNode', { in: 'coloredBlur' }),
    svgEl('feMergeNode', { in: 'SourceGraphic' }),
  )
  filter.append(blur, merge)
  defs.append(filter)
  svg.append(defs)

  const byId = new Map(nodes.map((node) => [node.id, node]))
  const lines = edges.map(({ from, to, weight }) => {
    const start = byId.get(from)
    const end = byId.get(to)
    if (!start || !end) return
    const line = svgEl('line', {
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
      'stroke-linecap': 'round',
    })
    svg.append(line)
    if (directed) {
      const angle = Math.atan2(end.y - start.y, end.x - start.x)
      const arrow = svgEl('path', {
        d: 'M-10 -5L0 0L-10 5Z',
        transform: `translate(${end.x - 30 * Math.cos(angle)} ${end.y - 30 * Math.sin(angle)}) rotate(${(angle * 180) / Math.PI})`,
      })
      svg.append(arrow)
      return { line, arrow }
    }
    if (weight == null) return { line }
    const x = (start.x + end.x) / 2
    const y = (start.y + end.y) / 2
    const badge = svgEl('circle', { cx: x, cy: y, r: 10, fill: colors.weightBg, 'stroke-width': 1 })
    const text = svgEl('text', {
      x,
      y,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-size': '9',
      'font-weight': '600',
      'font-family': 'var(--font-mono)',
    })
    text.textContent = String(weight)
    svg.append(badge, text)
    return { line, badge, text }
  })

  const pulse = svgEl('circle', {
    r: NODE_RADIUS + 4,
    fill: 'none',
    stroke: colors.nodeCurrent,
    'stroke-width': 2,
    opacity: 0.25,
  })
  pulse.append(
    svgEl('animate', {
      attributeName: 'r',
      values: `${NODE_RADIUS + 3};${NODE_RADIUS + 10};${NODE_RADIUS + 3}`,
      dur: '1.5s',
      repeatCount: 'indefinite',
    }),
    svgEl('animate', {
      attributeName: 'opacity',
      values: '0.3;0;0.3',
      dur: '1.5s',
      repeatCount: 'indefinite',
    }),
  )
  const vertices = nodes.map(({ x, y, label }) => {
    disc(svg, x, y, NODE_RADIUS + 3, 20, 9, 'var(--tile)')
    const circle = svgEl('ellipse', {
      cx: x,
      cy: y,
      rx: NODE_RADIUS + 3,
      ry: 20,
      'stroke-width': 1.5,
    })
    const text = svgEl('text', {
      x,
      y,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-size': '13',
      'font-weight': '600',
      'font-family': 'var(--font-mono)',
    })
    text.textContent = label
    svg.append(circle, text)
    return { circle, text }
  })
  return { svg, lines, vertices, pulse }
}

const graphs = new WeakMap<HTMLElement, ReturnType<typeof buildGraph> & { key: string }>()

export function renderGraphVisualizer(root: HTMLElement, step: Step, locale: Locale = 'en'): void {
  const t = playbackLabels[locale]
  const { graph } = step

  root.className =
    'prism-scene flex-1 flex flex-col items-center justify-center gap-5 w-full min-h-0'

  if (!graph) {
    root.replaceChildren()
    root.removeAttribute('role')
    root.removeAttribute('aria-label')
    return
  }

  const {
    nodes,
    edges,
    visitedNodes = [],
    currentNode,
    visitedEdges = [],
    currentEdge,
    distances,
  } = graph

  const isEdgeVisited = (from: number, to: number) =>
    visitedEdges.some(([a, b]) => (a === from && b === to) || (a === to && b === from))

  const isEdgeCurrent = (from: number, to: number) =>
    currentEdge != null &&
    ((currentEdge[0] === from && currentEdge[1] === to) ||
      (currentEdge[0] === to && currentEdge[1] === from))

  const currentNodeLabel =
    currentNode != null ? nodes.find((n) => n.id === currentNode)?.label : null
  const visitedLabels = visitedNodes
    .map((id) => nodes.find((n) => n.id === id)?.label)
    .filter(Boolean)

  root.setAttribute('role', 'img')
  root.setAttribute(
    'aria-label',
    [step.description, currentNodeLabel, visitedLabels.join(' → ')].filter(Boolean).join('. '),
  )

  // Server-rendered steps contain independent copies of the same topology.
  const key = JSON.stringify([nodes, edges, graph.directed])
  let chart = graphs.get(root)
  if (chart?.key !== key || chart.svg.parentNode !== root) {
    chart = { key, ...buildGraph(graph) }
    graphs.set(root, chart)
    root.replaceChildren(chart.svg)
  }
  const { svg, lines, vertices, pulse } = chart
  while (svg.nextSibling) svg.nextSibling.remove()

  for (const [i, edge] of edges.entries()) {
    const parts = lines[i]
    if (!parts) continue
    const { line, badge, text } = parts
    const current = isEdgeCurrent(edge.from, edge.to)
    const visited = isEdgeVisited(edge.from, edge.to)
    const color = current ? colors.edgeCurrent : visited ? colors.edgeVisited : colors.edgeDefault
    if (line.getAttribute('stroke') === color) continue
    line.setAttribute('stroke', color)
    parts.arrow?.setAttribute('fill', color)
    line.setAttribute('stroke-width', current ? '3' : '2')
    if (current) line.setAttribute('filter', 'url(#glow)')
    else line.removeAttribute('filter')
    badge?.setAttribute('stroke', visited || current ? color : colors.strokeDefault)
    text?.setAttribute(
      'fill',
      current ? colors.strokeCurrent : visited ? colors.strokeVisited : colors.weightText,
    )
  }

  if (!currentNodeLabel) pulse.remove()
  for (const [i, node] of nodes.entries()) {
    const { circle, text } = vertices[i]
    const current = node.id === currentNode
    const visited = visitedNodes.includes(node.id)
    const fill = current ? colors.nodeCurrent : visited ? colors.nodeVisited : colors.nodeDefault
    if (circle.getAttribute('fill') === fill) continue
    circle.setAttribute('fill', fill)
    circle.setAttribute(
      'stroke',
      current ? colors.strokeCurrent : visited ? colors.strokeVisited : colors.strokeDefault,
    )
    text.setAttribute('fill', current || visited ? '#071525' : 'var(--foreground)')
    if (current) {
      circle.setAttribute('filter', 'url(#glow)')
      pulse.setAttribute('cx', String(node.x))
      pulse.setAttribute('cy', String(node.y))
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) circle.before(pulse)
    } else circle.removeAttribute('filter')
  }

  for (const type of ['queue', 'stack'] as const) {
    const values = graph[type]
    if (!values) continue
    const row = document.createElement('div')
    row.className = 'flex items-center gap-2.5'
    row.setAttribute('aria-label', `${t[type]}: ${values.join(', ') || t.empty}`)
    const label = document.createElement('span')
    label.className = 'text-[11px] text-neutral-500 font-medium uppercase tracking-wider'
    label.textContent = t[type]
    const chips = document.createElement('div')
    chips.className = 'flex gap-1'
    chips.setAttribute('aria-hidden', 'true')
    if (!values.length) {
      chips.className = 'text-xs text-neutral-600 italic'
      chips.textContent = t.empty
    }
    for (const nodeId of values) {
      const chip = document.createElement('span')
      chip.className =
        'text-xs font-mono iso-block is-idle px-2.5 py-1 rounded-md'
      chip.textContent = nodes.find((n) => n.id === nodeId)?.label ?? String(nodeId)
      chips.append(chip)
    }
    row.append(label, chips)
    root.append(row)
  }

  if (distances) {
    const row = document.createElement('div')
    row.className = 'flex items-center gap-2.5 flex-wrap justify-center'
    const metric = graph.metric === 'key' ? (locale === 'es' ? 'Claves' : 'Keys') : t.distances
    row.setAttribute(
      'aria-label',
      `${metric}: ${Object.entries(distances)
        .map(([id, d]) => `${id}:${d}`)
        .join(', ')}`,
    )
    const label = document.createElement('span')
    label.className = 'text-[11px] text-neutral-500 font-medium uppercase tracking-wider'
    label.textContent = metric
    const chips = document.createElement('div')
    chips.className = 'flex gap-1 flex-wrap'
    chips.setAttribute('aria-hidden', 'true')
    for (const [nodeId, dist] of Object.entries(distances)) {
      const chip = document.createElement('span')
      chip.className =
        'text-xs font-mono iso-block is-idle px-2 py-1 rounded-md'
      const nodeLabel = nodes.find((n) => n.id === Number(nodeId))?.label ?? nodeId
      chip.textContent = `${nodeLabel}: ${dist === Infinity ? '∞' : dist}`
      chips.append(chip)
    }
    row.append(label, chips)
    root.append(row)
  }
}
