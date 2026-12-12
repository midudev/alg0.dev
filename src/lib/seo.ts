import type { Locale } from '@i18n/translations'
import { getCategoryName, translations } from '@i18n/translations'
import { getAlgorithmMetaDescription, getAlgorithmMetaTitle } from '@lib/algorithm-content'
import {
  buildAlgorithmFaqs,
  parseAlgorithmDescription,
  schemaEducationalLevel,
} from '@lib/algorithm-seo'
import { algorithmCatalog } from '@lib/algorithms/catalog'
import { getCategoryMetaDescription, getCategoryMetaTitle, getCategorySlug } from '@lib/categories'
import type { AlgorithmSummary, CategorySummary } from '@lib/types'
import { getContentDates } from '../../scripts/content-dates.mjs'

const AUTHOR = {
  '@type': 'Person',
  name: 'Miguel Ángel Durán',
  url: 'https://midu.dev',
  sameAs: ['https://x.com/midudev', 'https://github.com/midudev'],
}

const SITE = {
  '@type': 'WebSite',
  name: 'Algorithm Visualizer',
}

export function serializeSchema(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function getHomeStructuredData(locale: Locale, canonicalURL: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...SITE,
        '@id': `${canonicalURL}#website`,
        url: canonicalURL,
        description: translations[locale].siteDescription,
        inLanguage: locale,
        author: AUTHOR,
        publisher: AUTHOR,
      },
      {
        '@type': 'WebApplication',
        image: new URL('/og/default.jpg', canonicalURL).href,
        '@id': `${canonicalURL}#application`,
        name: translations[locale].siteTitle,
        url: canonicalURL,
        description: translations[locale].siteDescription,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        inLanguage: locale,
        isAccessibleForFree: true,
        author: AUTHOR,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'ItemList',
        name: locale === 'es' ? 'Visualizaciones de algoritmos' : 'Algorithm visualizations',
        numberOfItems: algorithmCatalog.length,
        itemListElement: algorithmCatalog.map((algorithm, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: algorithm.name,
          url: new URL(locale === 'es' ? `/es/${algorithm.id}/` : `/${algorithm.id}/`, canonicalURL)
            .href,
        })),
      },
    ],
  }
}

export function getCategoryStructuredData(
  locale: Locale,
  category: CategorySummary,
  canonicalURL: string,
) {
  const homeURL = new URL(locale === 'es' ? '/es/' : '/', canonicalURL).href
  const label = getCategoryName(locale, category.name)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        image: new URL(`/og/category-${getCategorySlug(category.name)}.jpg`, canonicalURL).href,
        '@id': `${canonicalURL}#collection`,
        name: getCategoryMetaTitle(locale, category.name),
        description: getCategoryMetaDescription(locale, category.name),
        url: canonicalURL,
        inLanguage: locale,
        isPartOf: { ...SITE, url: homeURL },
        about: {
          '@type': 'Thing',
          name: label,
        },
        mainEntity: {
          '@type': 'ItemList',
          name: label,
          numberOfItems: category.algorithms.length,
          itemListElement: category.algorithms.map((algorithm, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: algorithm.name,
            url: new URL(
              locale === 'es' ? `/es/${algorithm.id}/` : `/${algorithm.id}/`,
              canonicalURL,
            ).href,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'es' ? 'Inicio' : 'Home',
            item: homeURL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: label,
            item: canonicalURL,
          },
        ],
      },
    ],
  }
}

export function getAlgorithmStructuredData(
  locale: Locale,
  algorithm: AlgorithmSummary,
  canonicalURL: string,
  description: string,
) {
  const { title } = parseAlgorithmDescription(description)
  const name = title || algorithm.name
  const homeURL = new URL(locale === 'es' ? '/es/' : '/', canonicalURL).href
  const categorySlug = getCategorySlug(algorithm.category)
  const categoryURL = categorySlug
    ? new URL(locale === 'es' ? `/es/${categorySlug}/` : `/${categorySlug}/`, canonicalURL).href
    : homeURL
  const categoryLabel = getCategoryName(locale, algorithm.category)
  const faqs = buildAlgorithmFaqs(locale, algorithm, description)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${canonicalURL}#learning-resource`,
        name,
        headline: getAlgorithmMetaTitle(locale, algorithm.name, description),
        description: getAlgorithmMetaDescription(locale, algorithm),
        url: canonicalURL,
        inLanguage: locale,
        learningResourceType:
          locale === 'es' ? 'Visualización interactiva' : 'Interactive visualization',
        educationalLevel: schemaEducationalLevel(algorithm.difficulty),
        isAccessibleForFree: true,
        dateModified: getContentDates().get(algorithm.id),
        image: new URL(`/og/${algorithm.id}.jpg`, canonicalURL).href,
        mainEntityOfPage: canonicalURL,
        about: {
          '@type': 'Thing',
          name: categoryLabel,
        },
        author: AUTHOR,
        isPartOf: {
          ...SITE,
          url: homeURL,
        },
        teaches: name,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'es' ? 'Inicio' : 'Home',
            item: homeURL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: categoryLabel,
            item: categoryURL,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name,
            item: canonicalURL,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  }
}
