import { $ } from '@lib/dom'
import type { Locale } from '@i18n/translations'
import type { Step } from '@lib/types'
import { sampleSteps } from '@lib/showcase-steps'
import { renderArrayVisualizer } from '@lib/visualizers/array'

const NEXT_DEMOS = ['dijkstra', 'n-queens', 'binary-search-tree', 'linked-list', 'sliding-window']
const STEP_MS = 600
const END_PAUSE_MS = 1200
const FADE_MS = 400

export function initShowcase(root: HTMLElement, locale: Locale): void {
  const stage = $('[data-showcase-stage]', root)
  const category = $('[data-showcase-category]', root)
  const name = $('[data-showcase-name]', root)
  const host = $<HTMLElement>('[data-showcase-viz]', root)
  const link = $<HTMLAnchorElement>('[data-showcase-open]', root)
  const progress = $<HTMLElement>('[data-showcase-progress]', root)
  const layer = $<HTMLElement>('[data-showcase-fade]', root)
  if (!stage || !host || !link || !category || !name || !root.dataset.preview) return

  // The first demo is already sampled at build time. Keep all other generators off
  // the critical path and fetch just the next demo during the end pause.
  const first = {
    title: name.textContent,
    label: category.textContent,
    href: link.href,
    steps: JSON.parse(root.dataset.preview) as Step[],
    render: (step: Step) => renderArrayVisualizer(host, step),
  }
  const loadDemo = async (index: number) => {
    if (index === 0) return first
    const { loadShowcaseDemo } = await import('@lib/showcase-demo')
    return loadShowcaseDemo(NEXT_DEMOS[index - 1], locale, host)
  }

  let demo = first
  let index = 0
  let step = 0
  let timer: number | undefined
  let visible = false
  let generation = 0
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

  function paint() {
    void demo.render(demo.steps[step])
    if (progress) {
      progress.style.transform = `scaleX(${step / Math.max(1, demo.steps.length - 1)})`
      progress.style.transitionDuration = `${STEP_MS}ms`
    }
  }

  function fade(hidden: boolean) {
    for (const el of [layer, progress?.parentElement]) {
      if (!el) continue
      el.style.opacity = hidden ? '0' : '1'
      el.style.transitionDuration = `${FADE_MS}ms`
    }
  }

  const advance = () => {
    if (step < demo.steps.length - 1) {
      step++
      paint()
      timer = window.setTimeout(advance, STEP_MS)
      return
    }

    const current = generation
    const next = (index + 1) % (NEXT_DEMOS.length + 1)
    const pending = loadDemo(next).catch(() => first)
    timer = window.setTimeout(async () => {
      const item = await pending
      if (current !== generation) return
      fade(true)
      timer = window.setTimeout(() => {
        demo = item
        index = next
        step = 0
        category.textContent = item.label
        name.textContent = item.title
        link.href = item.href
        paint()
        fade(false)
        timer = window.setTimeout(advance, STEP_MS)
      }, FADE_MS)
    }, END_PAUSE_MS)
  }

  function sync() {
    generation++
    window.clearTimeout(timer)
    fade(false)
    if (visible && !document.hidden && !motion.matches) {
      timer = window.setTimeout(advance, STEP_MS)
    }
  }

  paint()
  stage.classList.remove('is-loading')
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(stage)
  document.addEventListener('visibilitychange', sync)
  motion.addEventListener('change', sync)
}
