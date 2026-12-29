/**
 * Algorithm page runtime (plain JS — no React).
 * Mounted on `[data-algo-page]` via client bootstrap.
 */
import type { Locale } from '@i18n/translations'
import { playbackLabels, locales } from '@i18n/translations'
import { getLocaleUrl, getOgImagePath } from '@lib/locale-url'
import { difficultyPresentation } from '@lib/difficulty'
import { $, $$ } from '@lib/dom'
import { syncHeaderChrome } from '@lib/header-chrome'
import {
  SELECT_ALGORITHM_EVENT,
  closeMobileSidebar,
  openMobileSidebar,
  syncSidebarSelection,
  type SelectAlgorithmDetail,
} from '@lib/sidebar'
import { createPlayback, type PlaybackController } from '@lib/create-playback'
import {
  expandCodePanel,
  openMobileCodePanel,
  syncCodePanelForAlgorithm,
} from '@lib/code-panel-shell'
import { publishCodePanelState } from '@lib/code-panel-state'
import { bindStepVisualizer } from '@lib/visualizers/bind-step-viz'
import { initVizZoom } from '@lib/viz-zoom'
import type { Algorithm, AlgorithmSummary, Step } from '@lib/types'

const MOBILE_MQ = '(max-width: 767px)'

interface AlgoBootstrap {
  locale: Locale
  algorithm: AlgorithmSummary
  steps: Step[]
}

interface AlgorithmPageContent {
  article: HTMLElement
  structuredData: string
  pageTitle: string
  metaDescription: string
}

function hydrateAlgorithm(summary: AlgorithmSummary, steps: Step[]): Algorithm {
  return {
    ...summary,
    code: '',
    generateSteps: () => steps,
  }
}

function isKnownAlgorithmId(id: string): boolean {
  return /^[a-z0-9-]+$/.test(id) && Boolean($(`[data-sidebar] a[data-algo-id="${id}"]`))
}

function getAlgorithmIdFromPath(pathname: string): string | null {
  const cleaned = pathname.replace(/\/$/, '')
  if (cleaned === '') return null
  let id: string | null = null
  for (const locale of locales) {
    if (cleaned === `/${locale}`) return null
    if (cleaned.startsWith(`/${locale}/`)) {
      id = cleaned.slice(locale.length + 2)
      break
    }
  }
  if (id == null) id = cleaned.slice(1)
  // Category hubs share the same URL shape — only treat known algorithm ids as SPA targets.
  return isKnownAlgorithmId(id) ? id : null
}

// Cache only the response text. A hover should not construct a second document
// or retain a detached DOM for each algorithm in the catalog.
const pageContentCache = new Map<string, Promise<string>>()

function loadAlgorithmPageContentCached(locale: Locale, id: string): Promise<string> {
  const url = `/algorithm-content/${locale}/${id}/`
  let pending = pageContentCache.get(url)
  if (!pending) {
    pending = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Description request failed with ${response.status}`)
      return response.text()
    })
    pageContentCache.set(url, pending)
    pending.catch(() => pageContentCache.delete(url))
  }
  return pending
}

function parsePageContent(html: string): AlgorithmPageContent {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const article = $<HTMLElement>('[data-algorithm-description]', doc)
  const structuredData = $('script[type="application/ld+json"]', doc)?.textContent
  if (!article?.dataset.pageTitle || !article.dataset.metaDescription || !structuredData) {
    throw new Error('Incomplete algorithm fragment')
  }
  return {
    article,
    structuredData,
    pageTitle: article.dataset.pageTitle,
    metaDescription: article.dataset.metaDescription,
  }
}

async function loadAlgorithmOnDemand(id: string): Promise<Algorithm> {
  const { loadAlgorithm } = await import('@lib/algorithms/client-loader')
  return loadAlgorithm(id)
}

function syncPageMetadata(locale: Locale, id: string, page: AlgorithmPageContent): void {
  const canonical = $<HTMLLinkElement>('link[rel="canonical"]')
  const base = canonical?.href ?? location.href
  const url = new URL(getLocaleUrl(locale, id), base).href
  document.title = page.pageTitle
  if (canonical) canonical.href = url
  for (const link of $$<HTMLLinkElement>('link[hreflang]')) {
    link.href = new URL(getLocaleUrl(link.hreflang === 'es' ? 'es' : 'en', id), base).href
  }
  $('meta[name="description"]')?.setAttribute('content', page.metaDescription)
  const fields = {
    title: page.pageTitle,
    description: page.metaDescription,
    url,
    image: new URL(getOgImagePath(id), base).href,
    'image:alt': page.pageTitle,
  }
  for (const [field, value] of Object.entries(fields)) {
    for (const meta of $$<HTMLMetaElement>(
      `meta[property="og:${field}"], meta[name="twitter:${field}"]`,
    ))
      meta.content = value
  }
  const schema = $('script[type="application/ld+json"]', document.head)
  if (schema) schema.textContent = page.structuredData
}

function readBootstrap(root: HTMLElement): AlgoBootstrap | null {
  const el = $<HTMLScriptElement>('[data-algo-bootstrap]', root)
  if (!el?.textContent) return null
  try {
    return JSON.parse(el.textContent) as AlgoBootstrap
  } catch {
    console.error('Failed to parse algo bootstrap JSON')
    return null
  }
}

function syncStepDescription(
  root: HTMLElement,
  locale: Locale,
  currentStep: number,
  description: string | undefined,
): void {
  const t = playbackLabels[locale]
  const host = $('[data-step-description-host]', root)
  if (!host) return

  if (!description) {
    host.replaceChildren()
    return
  }

  let box = $('[data-step-description]', host)
  if (!box) {
    box = document.createElement('div')
    box.setAttribute('data-step-description', '')
    box.className =
      'flex items-baseline gap-3 text-sm text-[var(--text-primary)] bg-[var(--surface-card)] rounded-lg px-4 py-3 border border-[var(--border)]'
    const label = document.createElement('span')
    label.setAttribute('data-step-label', '')
    label.className = 'text-[var(--warning)] font-mono text-xs font-medium shrink-0 tabular-nums'
    const text = document.createElement('span')
    text.setAttribute('data-step-text', '')
    text.className = 'text-[var(--text-secondary)]'
    box.append(label, text)
    host.append(box)
  }

  const label = $('[data-step-label]', box)
  const text = $('[data-step-text]', box)
  if (label) label.textContent = t.step.replace('{n}', String(currentStep + 1))
  if (text) text.textContent = description
}

function syncAlgorithmExplanation(root: HTMLElement, article: HTMLElement): void {
  const content = $<HTMLElement>('[data-algorithm-explanation-content]', root)
  if (!content) return

  content.replaceChildren(article)
  const scrollRegion = $<HTMLElement>('[data-algorithm-explanation-scroll]', root)
  if (scrollRegion) scrollRegion.scrollTop = 0
}

function syncExplanationHeader(
  root: HTMLElement,
  locale: Locale,
  algorithm: AlgorithmSummary | null,
): void {
  if (!algorithm) return

  const title = $('[data-algorithm-explanation-title]', root)
  if (title) title.textContent = algorithm.name

  const badge = $<HTMLElement>('[data-algorithm-difficulty]', root)
  const dot = $<HTMLElement>('[data-algorithm-difficulty-dot]', root)
  const label = $('[data-algorithm-difficulty-label]', root)
  const difficulty = difficultyPresentation[algorithm.difficulty]

  if (badge) {
    badge.dataset.algorithmDifficulty = algorithm.difficulty
    badge.className = `inline-flex shrink-0 items-center gap-2 px-2 h-6 text-xs font-medium rounded-md border ${difficulty.background} ${difficulty.color}`
  }
  if (dot) dot.className = `size-1.5 rounded-full ${difficulty.dot}`
  if (label) label.textContent = difficulty.label[locale]
}

function setExplanationCollapsed(root: HTMLElement, collapsed: boolean): void {
  root.toggleAttribute('data-explanation-collapsed', collapsed)

  const button = $<HTMLButtonElement>('[data-algorithm-explanation-toggle]', root)
  if (!button) return
  button.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
  button.setAttribute(
    'aria-label',
    collapsed ? (button.dataset.labelExpand ?? '') : (button.dataset.labelCollapse ?? ''),
  )
  const collapseIcon = $('[data-explanation-icon-collapse]', button)
  const expandIcon = $('[data-explanation-icon-expand]', button)
  collapseIcon?.toggleAttribute('hidden', collapsed)
  expandIcon?.toggleAttribute('hidden', !collapsed)
}

function syncMobileTransport(
  root: HTMLElement,
  playback: PlaybackController,
  hasAlgorithm: boolean,
): void {
  const bar = $('[data-mobile-transport]', root)
  if (!bar) return

  if (!hasAlgorithm || !window.matchMedia(MOBILE_MQ).matches) return

  const snap = playback.getSnapshot()
  const back = $<HTMLButtonElement>('[data-mobile-step-back]', bar)
  const forward = $<HTMLButtonElement>('[data-mobile-step-forward]', bar)
  const playIcon = $('[data-mobile-icon-play]', bar)
  const pauseIcon = $('[data-mobile-icon-pause]', bar)
  const stepLabel = $('[data-mobile-step-label]', bar)

  if (back) back.disabled = snap.currentStep <= 0
  if (forward) forward.disabled = snap.currentStep >= snap.steps.length - 1
  if (playIcon) playIcon.toggleAttribute('hidden', snap.isPlaying)
  if (pauseIcon) pauseIcon.toggleAttribute('hidden', !snap.isPlaying)
  if (stepLabel) {
    stepLabel.textContent =
      snap.steps.length > 0 ? `${snap.currentStep + 1}/${snap.steps.length}` : '—'
  }
}

export function initAlgoPage(root: HTMLElement): () => void {
  const bootstrap = readBootstrap(root)
  if (!bootstrap) {
    console.error('[algo-page] missing bootstrap JSON')
    return () => {}
  }

  const { locale, algorithm: initialSummary, steps: initialSteps } = bootstrap
  $('[data-algo-bootstrap]', root)?.remove()
  const hydrated = hydrateAlgorithm(initialSummary, initialSteps)

  const playback = createPlayback({
    locale,
    initialAlgorithm: hydrated,
    initialSteps,
  })

  const stepHost = $<HTMLElement>('[data-step-viz]', root)
  const unbindViz = stepHost
    ? bindStepVisualizer(stepHost, playback.getSnapshot, playback.subscribe, locale)
    : () => {}
  const disposeZoom = initVizZoom(root)

  let lastAlgorithm: Algorithm | null = null
  let lastStep: Step | null = null
  const publishChrome = () => {
    const { selectedAlgorithm, currentStep, currentStepData } = playback.getSnapshot()
    syncMobileTransport(root, playback, selectedAlgorithm != null)
    if (selectedAlgorithm !== lastAlgorithm) {
      lastAlgorithm = selectedAlgorithm
      syncHeaderChrome(locale, selectedAlgorithm)
      syncSidebarSelection(selectedAlgorithm?.id ?? null)
      syncCodePanelForAlgorithm(selectedAlgorithm != null)
      syncExplanationHeader(root, locale, selectedAlgorithm)
    }
    if (currentStepData === lastStep) return
    lastStep = currentStepData
    syncStepDescription(root, locale, currentStep, currentStepData?.description)
    publishCodePanelState({
      algorithm: selectedAlgorithm,
      currentLine: currentStepData?.codeLine,
      variables: currentStepData?.variables,
      consoleOutput: currentStepData?.consoleOutput,
    })
  }

  const unsubPlayback = playback.subscribe(publishChrome)
  publishChrome()

  let navigation = 0
  const selectAlgorithmById = async (id: string, pushUrl: boolean) => {
    const current = ++navigation
    const path = getLocaleUrl(locale, id)
    try {
      const [algo, html] = await Promise.all([
        loadAlgorithmOnDemand(id),
        loadAlgorithmPageContentCached(locale, id),
      ])
      if (current !== navigation) return
      const page = parsePageContent(html)
      if (pushUrl && location.pathname !== path) {
        window.history.pushState({ algorithmId: id }, '', path)
      }
      syncPageMetadata(locale, id, page)
      const heading = $('[data-algo-sr-title]', root)
      if (heading) heading.textContent = page.pageTitle
      syncAlgorithmExplanation(root, page.article)
      playback.selectAlgorithm(algo)
      closeMobileSidebar()
      if (!window.matchMedia(MOBILE_MQ).matches) expandCodePanel()
    } catch {
      // A stale chunk or missing fragment must never pair one URL with another lesson.
      if (current !== navigation) return
      if (pushUrl) location.assign(path)
      else location.reload()
    }
  }

  const onSelect = (event: Event) => {
    const detail = (event as CustomEvent<SelectAlgorithmDetail>).detail
    if (!detail?.id || !isKnownAlgorithmId(detail.id)) return
    event.preventDefault()
    void selectAlgorithmById(detail.id, true)
  }
  window.addEventListener(SELECT_ALGORITHM_EVENT, onSelect)

  const onPopState = () => {
    const id = getAlgorithmIdFromPath(window.location.pathname)
    if (id) void selectAlgorithmById(id, false)
    else location.reload()
  }
  window.addEventListener('popstate', onPopState)

  const onExplanationClick = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (!target.closest('[data-algorithm-explanation-toggle]')) return
    setExplanationCollapsed(root, !root.hasAttribute('data-explanation-collapsed'))
  }
  root.addEventListener('click', onExplanationClick)

  const onMobileClick = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (!root.contains(target)) return

    if (target.closest('[data-mobile-sidebar-open]')) {
      openMobileSidebar()
      return
    }
    if (target.closest('[data-mobile-code-open]')) {
      openMobileCodePanel()
      return
    }
    if (target.closest('[data-mobile-step-back]')) {
      playback.stepBackward()
      return
    }
    if (target.closest('[data-mobile-step-forward]')) {
      playback.stepForward()
      return
    }
    if (target.closest('[data-mobile-play]')) {
      playback.togglePlay()
    }
  }
  document.addEventListener('click', onMobileClick)

  // Warm the algorithm chunk + description fragment while the pointer rests on a
  // sidebar link (or on focus / touch), so the SPA swap after the click is instant.
  let warmTimer: number | undefined
  const warmAlgorithm = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return
    const link = target.closest<HTMLAnchorElement>('[data-sidebar] a[data-algo-id]')
    const id = link?.dataset.algoId
    if (!id || id === lastAlgorithm?.id) return
    void loadAlgorithmOnDemand(id).catch(() => {})
    void loadAlgorithmPageContentCached(locale, id).catch(() => {})
  }
  const onPointerOver = (event: PointerEvent) => {
    window.clearTimeout(warmTimer)
    if (event.pointerType !== 'mouse') return
    warmTimer = window.setTimeout(() => warmAlgorithm(event.target), 100)
  }
  const onPointerOut = () => window.clearTimeout(warmTimer)
  const onWarmNow = (event: Event) => warmAlgorithm(event.target)
  document.addEventListener('pointerover', onPointerOver)
  document.addEventListener('pointerout', onPointerOut)
  document.addEventListener('pointerdown', onWarmNow)
  document.addEventListener('focusin', onWarmNow)

  const onMq = () => syncMobileTransport(root, playback, lastAlgorithm != null)
  const mq = window.matchMedia(MOBILE_MQ)
  mq.addEventListener('change', onMq)

  return () => {
    navigation++
    unsubPlayback()
    unbindViz()
    disposeZoom()
    playback.dispose()
    window.removeEventListener(SELECT_ALGORITHM_EVENT, onSelect)
    window.removeEventListener('popstate', onPopState)
    root.removeEventListener('click', onExplanationClick)
    document.removeEventListener('click', onMobileClick)
    window.clearTimeout(warmTimer)
    document.removeEventListener('pointerover', onPointerOver)
    document.removeEventListener('pointerout', onPointerOut)
    document.removeEventListener('pointerdown', onWarmNow)
    document.removeEventListener('focusin', onWarmNow)
    mq.removeEventListener('change', onMq)
  }
}

/** Auto-init every `[data-algo-page]` on the document. */
export function initAllAlgoPages(): void {
  for (const root of $$<HTMLElement>('[data-algo-page]')) {
    initAlgoPage(root)
  }
}
