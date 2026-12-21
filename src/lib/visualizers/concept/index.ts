/**
 * Concept visualizer entry — lazy-loads only the renderer for the active concept type.
 */
import type { Step } from '@lib/types'
import { solidify } from '@lib/visualizers/solids'

export type ConceptType =
  | 'bigO'
  | 'callStack'
  | 'stackQueue'
  | 'linkedList'
  | 'hashTable'
  | 'binaryTree'
  | 'trie'
  | 'lruCache'
  | 'twoPointers'
  | 'slidingWindow'
  | 'prefixSum'
  | 'memoTable'
  | 'coinChange'
  | 'coinChangeDp'
  | 'buckets'
  | 'huffman'
  | 'rle'
  | 'lz77'
  | 'lzw'
  | 'deflate'
  | 'brotli'
  | 'euclidean'
  | 'adjacencyMatrix'

type ConceptRenderer = (state: never) => HTMLElement

const loaders: Record<ConceptType, () => Promise<ConceptRenderer>> = {
  bigO: () => import('@lib/visualizers/concept/big-o').then((m) => m.renderBigO as ConceptRenderer),
  callStack: () =>
    import('@lib/visualizers/concept/call-stack').then((m) => m.renderCallStack as ConceptRenderer),
  stackQueue: () =>
    import('@lib/visualizers/concept/stack-queue').then(
      (m) => m.renderStackQueue as ConceptRenderer,
    ),
  linkedList: () =>
    import('@lib/visualizers/concept/linked-list').then(
      (m) => m.renderLinkedList as ConceptRenderer,
    ),
  hashTable: () =>
    import('@lib/visualizers/concept/hash-table').then((m) => m.renderHashTable as ConceptRenderer),
  binaryTree: () =>
    import('@lib/visualizers/concept/binary-tree').then(
      (m) => m.renderBinaryTree as ConceptRenderer,
    ),
  trie: () => import('@lib/visualizers/concept/trie').then((m) => m.renderTrie as ConceptRenderer),
  lruCache: () =>
    import('@lib/visualizers/concept/lru-cache').then((m) => m.renderLruCache as ConceptRenderer),
  twoPointers: () =>
    import('@lib/visualizers/concept/two-pointers').then(
      (m) => m.renderTwoPointers as ConceptRenderer,
    ),
  slidingWindow: () =>
    import('@lib/visualizers/concept/sliding-window').then(
      (m) => m.renderSlidingWindow as ConceptRenderer,
    ),
  prefixSum: () =>
    import('@lib/visualizers/concept/prefix-sum').then((m) => m.renderPrefixSum as ConceptRenderer),
  memoTable: () =>
    import('@lib/visualizers/concept/memo-table').then((m) => m.renderMemoTable as ConceptRenderer),
  coinChange: () =>
    import('@lib/visualizers/concept/coin-change').then(
      (m) => m.renderCoinChange as ConceptRenderer,
    ),
  coinChangeDp: () =>
    import('@lib/visualizers/concept/coin-change-dp').then(
      (m) => m.renderCoinChangeDp as ConceptRenderer,
    ),
  buckets: () =>
    import('@lib/visualizers/concept/buckets').then((m) => m.renderBuckets as ConceptRenderer),
  huffman: () =>
    import('@lib/visualizers/concept/huffman').then((m) => m.renderHuffman as ConceptRenderer),
  rle: () => import('@lib/visualizers/concept/rle').then((m) => m.renderRle as ConceptRenderer),
  lz77: () => import('@lib/visualizers/concept/lz77').then((m) => m.renderLz77 as ConceptRenderer),
  lzw: () => import('@lib/visualizers/concept/lzw').then((m) => m.renderLzw as ConceptRenderer),
  deflate: () =>
    import('@lib/visualizers/concept/deflate').then((m) => m.renderDeflate as ConceptRenderer),
  brotli: () =>
    import('@lib/visualizers/concept/brotli').then((m) => m.renderBrotli as ConceptRenderer),
  euclidean: () =>
    import('@lib/visualizers/concept/euclidean').then((m) => m.renderEuclidean as ConceptRenderer),
  adjacencyMatrix: () =>
    import('@lib/visualizers/concept/adjacency-matrix').then(
      (m) => m.renderAdjacencyMatrix as ConceptRenderer,
    ),
}

const cache = new Map<ConceptType, ConceptRenderer>()
const pending = new WeakMap<HTMLElement, Step>()

// Measure the natural drawing, independent of the player's zoom transform.
const observers = new WeakMap<HTMLElement, ResizeObserver>()
function fitScene(root: HTMLElement) {
  const scene = root.firstElementChild
  if (!(scene instanceof HTMLElement) || !scene.dataset.concept) return
  const scale = Math.min(
    1,
    (root.clientWidth - 12) / scene.offsetWidth,
    (root.clientHeight - 12) / scene.offsetHeight,
  )
  scene.style.transform = 'scale(' + Math.max(0, scale) + ')'
}

export function cancelConceptPaint(root: HTMLElement): void {
  observers.get(root)?.disconnect()
  observers.delete(root)
  pending.delete(root)
}

async function loadRenderer(type: ConceptType): Promise<ConceptRenderer> {
  const cached = cache.get(type)
  if (cached) return cached
  const render = await loaders[type]()
  cache.set(type, render)
  return render
}

/**
 * Paint a concept step. Only downloads the chunk for `step.concept.type`.
 * Safe under rapid step changes (stale loads are discarded).
 */
export async function renderConceptVisualizer(root: HTMLElement, step: Step): Promise<void> {
  pending.set(root, step)
  const concept = step.concept

  if (!concept) {
    root.replaceChildren()
    return
  }

  const type = concept.type as ConceptType
  if (!loaders[type]) {
    root.replaceChildren()
    return
  }

  try {
    const render = await loadRenderer(type)
    if (pending.get(root) !== step) return
    root.className = 'prism-scene flex-1 flex items-center justify-center min-h-0 w-full'
    root.removeAttribute('role')
    root.removeAttribute('aria-label')
    const scene = render(concept as never)
    scene.dataset.concept = type
    solidify(scene)
    root.replaceChildren(scene)
    fitScene(root)
    if (!observers.has(root)) {
      const observer = new ResizeObserver(() => fitScene(root))
      observer.observe(root)
      observers.set(root, observer)
    }
  } catch (error) {
    if (pending.get(root) !== step) return
    console.error(`Failed to load concept visualizer "${type}"`, error)
    root.replaceChildren()
  }
}
