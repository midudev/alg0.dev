/**
 * Concept visualizer: CallStack.
 */
import type { CallStackState } from '@lib/types'
import { applyStyles } from '@lib/visualizers/concept/dom'

const FRAME_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  waiting: { bg: 'var(--subtle)', border: 'var(--viz-border)', text: 'var(--viz-text)' },
  active: { bg: 'rgba(251,146,60,0.12)', border: 'rgba(251,146,60,0.35)', text: '#fb923c' },
  base: { bg: 'rgba(74,222,128,0.12)', border: 'rgba(74,222,128,0.35)', text: '#4ade80' },
  resolved: { bg: 'rgba(52,211,153,0.08)', border: 'rgba(52,211,153,0.2)', text: '#34d399' },
}

export function renderCallStack(state: CallStackState): HTMLElement {
  const { frames } = state
  const wrap = document.createElement('div')
  wrap.className = 'flex-1 flex flex-col items-center justify-center gap-4 w-full'

  if (frames.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'text-neutral-500 font-mono text-sm'
    empty.textContent = 'Call stack is empty'
    wrap.append(empty)
    return wrap
  }

  wrap.className = 'flex-1 flex flex-col items-center justify-center gap-3 w-full'

  const title = document.createElement('div')
  title.className = 'text-neutral-500 font-mono text-[11px] mb-1'
  title.textContent = 'Call Stack'
  wrap.append(title)

  const list = document.createElement('div')
  list.className = 'iso-tower flex flex-col w-full max-w-md'

  // The floor skips the depth and "top" columns.
  list.style.setProperty('--floor-left', '22px')
  list.style.setProperty('--floor-right', '62px')

  const reversed = [...frames].reverse()
  reversed.forEach((frame, visualIdx) => {
    const logicalIdx = frames.length - 1 - visualIdx
    const colors = FRAME_COLORS[frame.state] ?? FRAME_COLORS.waiting
    const isTop = logicalIdx === frames.length - 1

    const row = document.createElement('div')
    row.className = 'relative flex items-center transition-[color,background-color,border-color,opacity,transform] duration-400'
    // Upper frames cover the top face of the one below.
    row.style.zIndex = String(logicalIdx)

    const depth = document.createElement('div')
    depth.className = 'w-6 text-right text-[10px] font-mono mr-3 transition-colors duration-300'
    applyStyles(depth, { color: colors.text })
    depth.textContent = String(logicalIdx)

    const box = document.createElement('div')
    box.className =
      'flex-1 rounded-lg px-4 py-2.5 font-mono text-sm border transition-[color,background-color,border-color,opacity,transform] duration-400 relative'
    applyStyles(box, {
      backgroundColor: colors.bg,
      borderColor: colors.border,
      color: colors.text,
      boxShadow:
        frame.state === 'active' || frame.state === 'base' ? `0 0 20px ${colors.border}` : 'none',
    })

    const content = document.createElement('div')
    content.className = 'relative flex items-center justify-between gap-2'

    const label = document.createElement('span')
    label.className = 'font-semibold'
    label.textContent = frame.label
    content.append(label)

    if (frame.detail) {
      const detail = document.createElement('span')
      detail.className = 'text-xs opacity-75'
      detail.textContent = frame.detail
      content.append(detail)
    }

    box.append(content)
    row.append(depth, box)

    const top = document.createElement('div')
    top.className =
      'ml-7 text-[10px] font-mono transition-colors duration-300'
    // Every row reserves the label's space so all frames share the same width.
    applyStyles(top, { color: colors.text, visibility: isTop ? 'visible' : 'hidden' })
    top.textContent = '← top'
    row.append(top)

    list.append(row)
  })

  wrap.append(list)

  return wrap
}
