export type Locale = 'en' | 'es'

export const defaultLocale: Locale = 'en'
export const locales: Locale[] = ['en', 'es']

export const localeNames: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
}

export interface Translations {
  // Meta
  siteTitle: string
  siteDescription: string

  // Welcome screen
  welcomeTitle: string
  welcomeDescription: string
  playPauseShortcut: string
  stepShortcut: string

  // Sidebar
  searchPlaceholder: string
  algorithmsCount: string // "{count} algorithms"
  algorithmCountLabel: string // "{count} algorithms" for screen readers
  expandSidebar: string
  collapseSidebar: string

  // Code panel
  tabCode: string
  tabAbout: string
  expandCodePanel: string
  collapseCodePanel: string
  variables: string
  codeLanguage: string

  // Controls
  speed: string
  skipToStart: string
  stepBackward: string
  playPause: string
  stepForward: string
  skipToEnd: string
  step: string // "Step {n}:"
  controlsLabel: string
  progressStep: string // "Step {current} of {total}"
  speedLevel: string // "Speed level {n} of 5"

  // Drag handles
  resizeSidebar: string
  resizeCodePanel: string

  // Mobile / aria labels
  sidebarAriaLabel: string
  codePanelAriaLabel: string
  visualizationLabel: string
  zoomControls: string
  zoomIn: string
  zoomOut: string
  resetZoom: string
  mobileMenuTitle: string
  openMenu: string
  closeMenu: string
  closePanel: string
  viewCode: string
  languageLabel: string

  // 404
  notFoundTitle: string
  notFoundDescription: string
  backToHome: string
  notFoundHint: string
  notFoundSearchLabel: string
  notFoundSearchPlaceholder: string
  notFoundDidYouMean: string
  notFoundPopular: string
  notFoundBrowseCategories: string
  notFoundNoResults: string
  notFoundViewAll: string

  // Graph visualizer
  queue: string
  stack: string
  empty: string
  distances: string

  // Categories
  categories: Record<string, string>
}

// Shared by the visualizers. The rest of the copy stays in the server build.
export const playbackLabels: Record<
  Locale,
  Pick<Translations, 'step' | 'queue' | 'stack' | 'empty' | 'distances' | 'categories'>
> = {
  en: {
    step: 'Step {n}',
    queue: 'Queue',
    stack: 'Stack',
    empty: 'empty',
    distances: 'Distances',

    categories: {
      Concepts: 'Concepts',
      'Data Structures': 'Data Structures',
      Sorting: 'Sorting',
      Searching: 'Searching',
      Graphs: 'Graphs',
      'Dynamic Programming': 'Dynamic Programming',
      Backtracking: 'Backtracking',
      'Divide and Conquer': 'Divide and Conquer',
      Math: 'Math',
      Compression: 'Compression',
    },
  },
  es: {
    step: 'Paso {n}',
    queue: 'Cola',
    stack: 'Pila',
    empty: 'vacía',
    distances: 'Distancias',

    categories: {
      Concepts: 'Conceptos',
      'Data Structures': 'Estructuras de Datos',
      Sorting: 'Ordenamiento',
      Searching: 'Búsqueda',
      Graphs: 'Grafos',
      'Dynamic Programming': 'Programación Dinámica',
      Backtracking: 'Backtracking',
      'Divide and Conquer': 'Divide y Vencerás',
      Math: 'Matemáticas',
      Compression: 'Compresión',
    },
  },
}

export const translations: Record<Locale, Translations> = {
  en: {
    siteTitle: 'Algorithm Visualizer — Sorting, Graphs, DP & More',
    siteDescription:
      'Free interactive algorithm visualizer. Learn sorting, searching, graphs, dynamic programming, and data structures with step-by-step animations.',

    welcomeTitle: 'Step through algorithms, line by line',
    welcomeDescription:
      'Interactive visualizations for sorting, graphs, dynamic programming, and data structures. Pick an algorithm from the sidebar to begin.',
    playPauseShortcut: 'Play / Pause',
    stepShortcut: 'Step',

    searchPlaceholder: 'Search',
    algorithmsCount: '{count} algorithms',
    algorithmCountLabel: '{count} algorithms',
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',

    tabCode: 'Code',
    tabAbout: 'Explanation',
    expandCodePanel: 'Expand code panel',
    collapseCodePanel: 'Collapse code panel',
    variables: 'Variables',
    codeLanguage: 'Programming language',

    speed: 'Speed',
    skipToStart: 'Skip to start',
    stepBackward: 'Step backward (←)',
    playPause: 'Play/Pause (Space)',
    stepForward: 'Step forward (→)',
    skipToEnd: 'Skip to end',
    controlsLabel: 'Playback controls',
    progressStep: 'Step {current} of {total}',
    speedLevel: 'Speed level {n} of 5',

    resizeSidebar: 'Resize sidebar',
    resizeCodePanel: 'Resize code panel',

    sidebarAriaLabel: 'Algorithm categories',
    codePanelAriaLabel: 'Code and details panel',
    visualizationLabel: 'Algorithm visualization',
    zoomControls: 'Visualization zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetZoom: 'Reset zoom',
    mobileMenuTitle: 'Algorithms',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    closePanel: 'Close panel',
    viewCode: 'View code',
    languageLabel: 'Language',

    notFoundTitle: 'Page not found',
    notFoundDescription:
      "That URL didn't match any algorithm or page. Search below or jump to a popular visualization.",
    backToHome: 'Back to home',
    notFoundHint: '404',
    notFoundSearchLabel: 'Search algorithms',
    notFoundSearchPlaceholder: 'Search algorithms',
    notFoundDidYouMean: 'Closest matches',
    notFoundPopular: 'Popular visualizations',
    notFoundBrowseCategories: 'Browse by category',
    notFoundNoResults: 'No matching algorithms',
    notFoundViewAll: 'View all algorithms',

    ...playbackLabels.en,
  },

  es: {
    siteTitle: 'Visualizador de algoritmos — Ordenamiento, Grafos, DP y más',
    siteDescription:
      'Visualizador de algoritmos gratuito. Aprende ordenamiento, búsqueda, grafos, programación dinámica y estructuras de datos con animaciones paso a paso.',

    welcomeTitle: 'Visualiza algoritmos, línea a línea',
    welcomeDescription:
      'Visualizaciones interactivas de ordenamiento, grafos, programación dinámica y estructuras de datos. Elige un algoritmo en la barra lateral para empezar.',
    playPauseShortcut: 'Reproducir / Pausar',
    stepShortcut: 'Paso',

    searchPlaceholder: 'Buscar',
    algorithmsCount: '{count} algoritmos',
    algorithmCountLabel: '{count} algoritmos',
    expandSidebar: 'Expandir barra lateral',
    collapseSidebar: 'Contraer barra lateral',

    tabCode: 'Código',
    tabAbout: 'Explicación',
    expandCodePanel: 'Expandir panel de código',
    collapseCodePanel: 'Contraer panel de código',
    variables: 'Variables',
    codeLanguage: 'Lenguaje de programación',

    speed: 'Velocidad',
    skipToStart: 'Ir al inicio',
    stepBackward: 'Paso anterior (←)',
    playPause: 'Reproducir/Pausar (Espacio)',
    stepForward: 'Paso siguiente (→)',
    skipToEnd: 'Ir al final',
    controlsLabel: 'Controles de reproducción',
    progressStep: 'Paso {current} de {total}',
    speedLevel: 'Nivel de velocidad {n} de 5',

    resizeSidebar: 'Redimensionar barra lateral',
    resizeCodePanel: 'Redimensionar panel de código',

    sidebarAriaLabel: 'Categorías de algoritmos',
    codePanelAriaLabel: 'Panel de código y detalles',
    visualizationLabel: 'Visualización del algoritmo',
    zoomControls: 'Zoom de la visualización',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    resetZoom: 'Restablecer zoom',
    mobileMenuTitle: 'Algoritmos',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    closePanel: 'Cerrar panel',
    viewCode: 'Ver código',
    languageLabel: 'Idioma',

    notFoundTitle: 'Página no encontrada',
    notFoundDescription:
      'Esa URL no coincide con ningún algoritmo ni página. Busca abajo o ve a una visualización popular.',
    backToHome: 'Volver al inicio',
    notFoundHint: '404',
    notFoundSearchLabel: 'Buscar algoritmos',
    notFoundSearchPlaceholder: 'Buscar algoritmos',
    notFoundDidYouMean: 'Coincidencias cercanas',
    notFoundPopular: 'Visualizaciones populares',
    notFoundBrowseCategories: 'Explorar por categoría',
    notFoundNoResults: 'No hay algoritmos que coincidan',
    notFoundViewAll: 'Ver todos los algoritmos',

    ...playbackLabels.es,
  },
}

export function t(locale: Locale, key: keyof Translations): string {
  return translations[locale][key] as string
}

export function getCategoryName(locale: Locale, categoryKey: string): string {
  return playbackLabels[locale].categories[categoryKey] || categoryKey
}
