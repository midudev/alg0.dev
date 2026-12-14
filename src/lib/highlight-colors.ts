import type { HighlightType } from '@lib/types'

/** Hex colors used by the array bar-chart visualizer */
export const highlightColors: Record<HighlightType, string> = {
  comparing: '#60a5fa',
  swapped: '#f87171',
  selected: '#fbbf24',
  sorted: '#34d399',
  pivot: '#c084fc',
  found: '#4ade80',
  current: '#fb923c',
  searching: '#38bdf8',
  left: '#60a5fa',
  right: '#f472b6',
  merged: '#818cf8',
  minimum: '#fbbf24',
  placed: '#4ade80',
  conflict: '#f87171',
  checking: '#fbbf24',
  wall: '#475569',
  path: '#22d3ee',
  start: '#60a5fa',
  end: '#f87171',
  given: '#94a3b8',
  active: '#fb923c',
  visited: '#a78bfa',
}
