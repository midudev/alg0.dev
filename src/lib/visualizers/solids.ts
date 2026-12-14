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
