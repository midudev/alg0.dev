/**
 * Global client bootstrap (plain JS only — no React).
 * Loaded once from Layout.astro.
 */
import { toggleTheme } from '@lib/theme'
import { initSidebar } from '@lib/sidebar'

// Theme toggle — any element with [data-theme-toggle]
document.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  if (!target.closest('[data-theme-toggle]')) return
  event.preventDefault()
  toggleTheme()
})

initSidebar()
