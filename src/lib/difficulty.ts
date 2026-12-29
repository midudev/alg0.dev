import type { Locale } from '@i18n/translations'
import type { Difficulty } from '@lib/types'

interface DifficultyPresentation {
  label: Record<Locale, string>
  color: string
  background: string
  dot: string
}

export const difficultyPresentation = {
  easy: {
    label: { en: 'Easy', es: 'Fácil' },
    color: 'text-[var(--text-secondary)]',
    background: 'bg-[var(--surface-raised)] border-[var(--border)]',
    dot: 'bg-[var(--positive)]',
  },
  intermediate: {
    label: { en: 'Intermediate', es: 'Intermedio' },
    color: 'text-[var(--text-secondary)]',
    background: 'bg-[var(--surface-raised)] border-[var(--border)]',
    dot: 'bg-[var(--warning)]',
  },
  advanced: {
    label: { en: 'Advanced', es: 'Avanzado' },
    color: 'text-[var(--text-secondary)]',
    background: 'bg-[var(--surface-raised)] border-[var(--border)]',
    dot: 'bg-[var(--negative)]',
  },
} satisfies Record<Difficulty, DifficultyPresentation>
