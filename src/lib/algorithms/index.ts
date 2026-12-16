import type { Algorithm, Category } from '@lib/types'

import {
  bigONotation,
  recursion,
  twoPointers,
  slidingWindow,
  prefixSumArray,
  spaceComplexity,
  memoization,
  greedyVsDp,
  stack,
  queue,
} from '@lib/algorithms/concepts'

import {
  linkedList,
  hashTable,
  binarySearchTree,
  heap,
  trie,
  lruCache,
} from '@lib/algorithms/data-structures'

import {
  bubbleSort,
  selectionSort,
  insertionSort,
  quickSort,
  mergeSort,
  heapSort,
  countingSort,
  radixSort,
  shellSort,
  bucketSort,
} from '@lib/algorithms/sorting'

import {
  binarySearch,
  linearSearch,
  jumpSearch,
  interpolationSearch,
} from '@lib/algorithms/searching'

import { adjacencyMatrix, bfs, dfs, dijkstra, prim, topologicalSort } from '@lib/algorithms/graphs'

import { fibonacciDp, knapsack, lcs, coinChange } from '@lib/algorithms/dynamic-programming'

import { nQueens, sudokuSolver, mazePathfinding } from '@lib/algorithms/backtracking'

import { towerOfHanoi, binaryExponentiation } from '@lib/algorithms/divide-and-conquer'

import { euclideanAlgorithm, sieveOfEratosthenes } from '@lib/algorithms/math'

import {
  runLengthEncoding,
  lz77,
  lzw,
  huffmanCoding,
  deflate,
  brotli,
} from '@lib/algorithms/compression'

/**
 * Full algorithm list for SSR / static generation (getStaticPaths, SEO).
 * Client islands should import `catalog` + `loadAlgorithm` instead so the
 * browser only downloads the algorithm currently in use.
 */
export const algorithms: Algorithm[] = [
  // Concepts
  bigONotation,
  recursion,
  twoPointers,
  slidingWindow,
  prefixSumArray,
  spaceComplexity,
  memoization,
  greedyVsDp,
  // Data Structures
  stack,
  queue,
  linkedList,
  hashTable,
  binarySearchTree,
  heap,
  trie,
  lruCache,
  // Sorting
  bubbleSort,
  selectionSort,
  insertionSort,
  quickSort,
  mergeSort,
  heapSort,
  countingSort,
  radixSort,
  shellSort,
  bucketSort,
  // Searching
  binarySearch,
  linearSearch,
  jumpSearch,
  interpolationSearch,
  // Graphs
  adjacencyMatrix,
  bfs,
  dfs,
  dijkstra,
  prim,
  topologicalSort,
  // Dynamic Programming
  fibonacciDp,
  knapsack,
  lcs,
  coinChange,
  // Backtracking
  nQueens,
  sudokuSolver,
  mazePathfinding,
  // Divide and Conquer
  towerOfHanoi,
  binaryExponentiation,
  // Math
  euclideanAlgorithm,
  sieveOfEratosthenes,
  // Compression
  runLengthEncoding,
  lz77,
  lzw,
  huffmanCoding,
  deflate,
  brotli,
]

export const categories: Category[] = [
  { name: 'Concepts', algorithms: algorithms.filter((a) => a.category === 'Concepts') },
  {
    name: 'Data Structures',
    algorithms: algorithms.filter((a) => a.category === 'Data Structures'),
  },
  { name: 'Sorting', algorithms: algorithms.filter((a) => a.category === 'Sorting') },
  { name: 'Searching', algorithms: algorithms.filter((a) => a.category === 'Searching') },
  { name: 'Graphs', algorithms: algorithms.filter((a) => a.category === 'Graphs') },
  {
    name: 'Dynamic Programming',
    algorithms: algorithms.filter((a) => a.category === 'Dynamic Programming'),
  },
  { name: 'Backtracking', algorithms: algorithms.filter((a) => a.category === 'Backtracking') },
  {
    name: 'Divide and Conquer',
    algorithms: algorithms.filter((a) => a.category === 'Divide and Conquer'),
  },
  { name: 'Math', algorithms: algorithms.filter((a) => a.category === 'Math') },
  { name: 'Compression', algorithms: algorithms.filter((a) => a.category === 'Compression') },
]

export { algorithmCatalog, catalogCategories, getCatalogEntry, isKnownAlgorithmId } from './catalog'
export { loadAlgorithm, loadLanguageImplementation, isLoadableAlgorithm } from './loaders'
