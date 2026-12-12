import { getCategoryName, type Locale } from '@i18n/translations'
import { loadAlgorithm } from '@lib/algorithms/client-loader'
import { getLocaleUrl } from '@lib/locale-url'
import { sampleSteps } from '@lib/showcase-steps'
import type { Step } from '@lib/types'
import { renderStepVisualizer } from '@lib/visualizers/render-step'

export async function loadShowcaseDemo(id: string, locale: Locale, host: HTMLElement) {
  const algo = await loadAlgorithm(id)
  return {
    title: algo.name,
    label: getCategoryName(locale, algo.category),
    href: getLocaleUrl(locale, id),
    steps: sampleSteps(algo.generateSteps(locale)),
    render: (step: Step) => renderStepVisualizer(host, step, algo.visualization, locale),
  }
}
