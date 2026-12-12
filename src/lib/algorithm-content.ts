import type { Locale } from '@i18n/translations'
import { summaries } from '@/content/algorithm-summaries'
import type { AlgorithmSummary } from '@lib/types'

type AlgorithmDescriptions = Record<Locale, string>
type DescriptionModule = { default: AlgorithmDescriptions }

const descriptionModules = import.meta.glob<DescriptionModule>('../content/algorithms/*.ts')

export async function loadAlgorithmDescriptions(
  algorithmId: string,
): Promise<AlgorithmDescriptions> {
  const load = descriptionModules[`../content/algorithms/${algorithmId}.ts`]
  if (!load) throw new Error(`Unknown algorithm description: ${algorithmId}`)
  return (await load()).default
}

export async function loadAlgorithmDescription(
  locale: Locale,
  algorithmId: string,
): Promise<string> {
  const descriptions = await loadAlgorithmDescriptions(algorithmId)
  return descriptions[locale]
}

export function getAlgorithmMetaTitle(
  locale: Locale,
  fallbackName: string,
  description: string,
): string {
  const firstLine = description.split('\n')[0].trim()
  const name = firstLine || fallbackName
  const brand = locale === 'es' ? 'Visualizador de algoritmos' : 'Algorithm Visualizer'
  const title = `${name} — ${brand}`
  if (title.length <= 60) return title
  const short = locale === 'es' ? `${name} — Visualizador` : `${name} Visualizer`
  return short.length <= 60 ? short : name
}

export function getAlgorithmMetaDescription(locale: Locale, algorithm: AlgorithmSummary): string {
  return (
    summaries[algorithm.id]?.[locale] ??
    (locale === 'es'
      ? `Explora ${algorithm.name} paso a paso con una visualización interactiva y ejemplos de código en cinco lenguajes.`
      : `Explore ${algorithm.name} step by step with an interactive visualization and code examples in five languages.`)
  )
}
