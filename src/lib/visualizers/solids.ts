import { $$ } from '@lib/dom'
import { svgEl } from './concept/dom'

export function caption(
  x: number,
  y: number,
  value: string | number,
  size = 16,
  fill = 'var(--ink-3d)',
) {
  const text = svgEl('text', {
    x,
    y,
    fill,
    fontSize: size,
    fontWeight: 650,
    textAnchor: 'middle',
    dominantBaseline: 'central',
  })
  text.textContent = String(value)
  return text
}

export function prism(
  parent: SVGElement,
  x: number,
  y: number,
  rx: number,
  ry: number,
  h: number,
  tone: string,
) {
  const g = svgEl('g', { transform: `translate(${x} ${y})` })
  const side = (sign: number, weight: number) =>
    svgEl('path', {
      d: `M0 ${ry - h}l${rx * sign} ${-ry}v${h}l${-rx * sign} ${ry}z`,
      fill: `color-mix(in srgb,${tone} ${weight}%,#071428)`,
    })
  g.append(
    side(-1, 65),
    side(1, 38),
    svgEl('path', {
      d: `M0 ${-h - ry}l${rx} ${ry} -${rx} ${ry} -${rx} ${-ry}z`,
      fill: tone,
      stroke: `color-mix(in srgb,${tone} 70%,white)`,
      strokeWidth: 0.9,
      strokeLinejoin: 'round',
    }),
  )
  parent.append(g)
  return g
}

export function disc(
  parent: SVGElement,
  x: number,
  y: number,
  rx: number,
  ry: number,
  h: number,
  tone: string,
) {
  const g = svgEl('g', { transform: `translate(${x} ${y})` })
  g.append(
    svgEl('path', {
      d: `M${-rx} 0v${h}a${rx} ${ry} 0 0 0 ${2 * rx} 0v-${h}Z`,
      fill: `color-mix(in srgb,${tone} 50%,#08172c)`,
    }),
    svgEl('ellipse', {
      rx,
      ry,
      fill: tone,
      stroke: `color-mix(in srgb,${tone} 68%,white)`,
      strokeWidth: 1.2,
    }),
  )
  parent.append(g)
  return g
}

/** Tree or graph vertex: a raised disc with its label. Without a tone it stays neutral. */
export function vertex(
  parent: SVGElement,
  x: number,
  y: number,
  r: number,
  label: string | number,
  tone?: string,
  size = 14,
) {
  if (tone)
    parent.append(
      svgEl('ellipse', { cx: x, cy: y + 4, rx: r + 8, ry: r + 2, fill: tone, opacity: 0.16 }),
    )
  const g = disc(parent, x, y, r + 3, r * 0.82, 8, tone ?? 'var(--tile-alt)')
  g.append(caption(0, 0, label, size, tone ? '#071525' : 'var(--ink-3d)'))
  return g
}

/**
 * Turn the flat cells of a concept scene into solids (see `.iso-block` in global.css).
 * A cell takes its tone from its inline text color; theme variables mean "idle".
 * Bordered boxes without an inline color are panels and stay flat.
 */
export function solidify(scene: HTMLElement) {
  for (const el of $$<HTMLElement>('.border:not(.border-dashed, .truncate)', scene)) {
    const { color } = el.style
    const coin = el.matches('.rounded-full.w-8, .rounded-full.w-10')
    if (coin) el.classList.add('iso-coin')
    else if (color && el.matches('.rounded, .rounded-md, .rounded-lg')) el.classList.add('iso-block')
    else continue
    el.classList.toggle('is-base', color === 'var(--block)')
    el.classList.toggle(
      'is-idle',
      color.startsWith('var(--viz') || (!color && el.matches('.text-neutral-400')),
    )
  }
}
