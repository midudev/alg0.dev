import type { Step } from '@lib/types'

export function sampleSteps(steps: Step[], max = 14): Step[] {
  if (steps.length <= max) return steps
  return Array.from(
    { length: max },
    (_, i) => steps[Math.round((i / (max - 1)) * (steps.length - 1))],
  )
}
