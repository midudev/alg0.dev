/** Run with bun scripts/check-algorithms.ts. Only execute the repository's own examples. */
import { deepStrictEqual, ok, strictEqual } from 'node:assert/strict'
import { algorithms } from '../src/lib/algorithms'
import { pythonImplementations } from '../src/lib/algorithms/python'
import { cppImplementations } from '../src/lib/algorithms/cpp'
import { rustImplementations } from '../src/lib/algorithms/rust'
import { javaImplementations } from '../src/lib/algorithms/java'
import type { Algorithm, Step } from '../src/lib/types'

const translations = [
  pythonImplementations,
  cppImplementations,
  javaImplementations,
  rustImplementations,
]

function checkStep(a: Algorithm, step: Step) {
  ok(step.description?.trim())
  ok(step[a.visualization])
  const line = step.codeLine
  ok(line)
  const source = a.code.split('\n')[line - 1]?.trim()
  ok(source && source !== '}', 'Invalid JS line ' + line)
  for (const pack of translations) {
    const impl = pack[a.id]
    const target = impl.lineMap?.[line]
    ok(target && impl.code.split('\n')[target - 1]?.trim(), 'Missing translation for line ' + line)
  }
  if (step.array) {
    ok(step.array.every(Number.isFinite))
    for (const i of [...Object.keys(step.highlights ?? {}), ...(step.sorted ?? [])]) {
      ok(+i >= 0 && +i < step.array.length, 'Invalid index ' + i)
    }
  }
  if (step.matrix) {
    const { rows, cols, values, highlights, layout } = step.matrix
    ok(layout)
    strictEqual(values.length, rows)
    ok(values.every((row) => row.length === cols))
    for (const key of Object.keys(highlights)) {
      const [r, c] = key.split(',').map(Number)
      ok(values[r]?.[c] !== undefined)
    }
    if (layout === 'hanoi') {
      deepStrictEqual(values.flat().filter(Boolean).sort(), [1, 2, 3])
      for (let r = 1; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          if (values[r - 1][c]) ok(values[r - 1][c] < values[r][c])
        }
    }
  }
  if (step.graph) {
    const g = step.graph
    const ids = new Set(g.nodes.map((n) => n.id))
    for (const e of g.edges) ok(ids.has(e.from) && ids.has(e.to))
    for (const v of [...g.visitedNodes, ...(g.queue ?? []), ...(g.stack ?? [])]) ok(ids.has(v))
    for (const [a, b] of g.visitedEdges)
      ok(
        g.edges.some(
          (e) => (e.from === a && e.to === b) || (!g.directed && e.from === b && e.to === a),
        ),
      )
  }
}

function checkDemo(a: Algorithm, steps: Step[]) {
  const first = steps[0],
    last = steps[steps.length - 1],
    vars = last.variables ?? {}
  const c = last.concept
  const output: string[] = []
  // Compile exactly what Copy code gives the reader, including helper functions.
  const example = (name: string) =>
    Function('console', a.code + '\nreturn ' + name)({ log: (s: string) => output.push(s) })
  const fn = example(a.code.match(/function (\w+)\(/)?.[1] ?? 'undefined')
  if (a.category === 'Sorting') {
    const sorted = (arr: number[]) => [...arr].sort((a, b) => a - b)
    ok(first.array)
    deepStrictEqual(last.array, sorted(first.array))
    for (const input of [
      first.array,
      [],
      [1],
      [2, 2, 2],
      [9, 0, 9, 3, 1],
      [5, 4, 3, 2, 1],
      [1, 2, 3],
    ]) {
      const arr = [...input]
      deepStrictEqual(fn(arr) ?? arr, sorted(input))
    }
    return
  }
  if (a.category === 'Searching') {
    ok(last.array)
    strictEqual(fn(last.array, vars.target), vars.result)
    strictEqual(last.array[Number(vars.result)], vars.target)
    for (const input of [[], [1], [1, 1, 1], [0, 2, 2, 6, 9]]) {
      for (const value of [-1, 0, 1, 2, 3, 6, 9, 10]) {
        const index = fn(input, value)
        if (input.includes(value)) strictEqual(input[index], value)
        else strictEqual(index, -1)
      }
    }
    return
  }
  if (last.graph) {
    const g = last.graph
    const adj = g.nodes.map(() => [] as number[])
    const weighted = g.nodes.map(() => [] as { node: number; weight: number }[])
    for (const { from, to, weight } of g.edges) {
      adj[from].push(to)
      if (!g.directed) adj[to].push(from)
      if (weight !== undefined) {
        weighted[from].push({ node: to, weight })
        weighted[to].push({ node: from, weight })
      }
    }
    strictEqual(new Set(g.visitedNodes).size, g.nodes.length)
    switch (a.id) {
      case 'bfs':
      case 'dfs':
        deepStrictEqual(fn(adj, 0), g.visitedNodes)
        return
      case 'topological-sort':
        ok(g.directed)
        deepStrictEqual(fn(adj, adj.length), g.visitedNodes)
        for (const e of g.edges) ok(g.visitedNodes.indexOf(e.from) < g.visitedNodes.indexOf(e.to))
        strictEqual(fn([[1], [0]], 2), null)
        return
      case 'dijkstra':
        deepStrictEqual(fn(weighted, 0), [0, 4, 2, 5, 7, 8])
        deepStrictEqual(Object.values(g.distances ?? {}), fn(weighted, 0))
        return
      case 'prim': {
        const parent = fn(weighted, 0)
        strictEqual(g.visitedEdges.length, g.nodes.length - 1)
        let total = 0
        for (const [u, v] of g.visitedEdges) {
          strictEqual(parent[v], u)
          total += weighted[u].find((e) => e.node === v)!.weight
        }
        strictEqual(total, 12)
        strictEqual(vars.totalWeight, total)
        return
      }
    }
  }
  if (last.matrix) {
    const m = last.matrix.values
    switch (a.id) {
      case 'n-queens': {
        const queens = m.map((row) => row.indexOf('Q'))
        ok(queens.every((c) => c >= 0))
        for (const slope of [-1, 0, 1])
          strictEqual(new Set(queens.map((c, r) => c + slope * r)).size, m.length)
        deepStrictEqual(
          fn(m.length).map((r: string[]) => r.indexOf('Q')),
          queens,
        )
        return
      }
      case 'sudoku-solver':
        deepStrictEqual(fn(first.matrix!.values.map((row) => row.map(Number))), m)
        for (let i = 0; i < 4; i++) {
          const box = Array.from(
            { length: 4 },
            (_, j) => m[2 * (i >> 1) + (j >> 1)][2 * (i % 2) + (j % 2)],
          )
          for (const values of [m[i], m.map((r) => r[i]), box])
            deepStrictEqual([...values].sort(), [1, 2, 3, 4])
        }
        return
      case 'maze-pathfinding': {
        const path = fn(
          m.map((row) => row.map((v) => Number(v === 'W'))),
          [0, 0],
          [5, 5],
        )
        strictEqual(path.length - 1, 10)
        strictEqual(vars.pathLength, path.length - 1)
        for (const point of path.slice(1, -1))
          strictEqual(last.matrix.highlights[point.join(',')], 'path')
        return
      }
      case 'tower-of-hanoi':
        strictEqual(output.length, 7)
        strictEqual(steps.length, output.length + 2)
        deepStrictEqual(
          m.map((row) => row[2]),
          [1, 2, 3],
        )
        return
      case 'knapsack':
        strictEqual(fn([2, 3, 4, 5], [3, 4, 5, 6], 8), 10)
        strictEqual(m[4][8], 10)
        return
      case 'lcs':
        strictEqual(fn('ABCB', 'BDCB'), 3)
        strictEqual(m[4][4], 3)
        return
      case 'sieve-of-eratosthenes':
        deepStrictEqual(fn(30), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29])
        strictEqual(fn(30).join(','), vars.primes)
        return
    }
  }
  switch (a.id) {
    case 'big-o-notation':
      deepStrictEqual(example('mergeSort')([3, 1, 2]), [1, 2, 3])
      return
    case 'space-complexity':
      strictEqual(example('createMatrix')(5).flat().length, 25)
      return
    case 'recursion':
      strictEqual(fn(5), vars.result)
      ok(c?.type === 'callStack' && !c.frames.length)
      return
    case 'fibonacci-dp':
      deepStrictEqual(fn(10), last.array)
      deepStrictEqual(fn(0), [0])
      return
    case 'memoization': {
      const memo = {}
      strictEqual(example('fibMemo')(7, memo), vars.result)
      ok(c?.type === 'memoTable')
      deepStrictEqual(
        Object.values(memo),
        c.entries.map((e) => e.value),
      )
      return
    }
    case 'binary-exponentiation':
      strictEqual(fn(2, 10), vars.result)
      return
    case 'euclidean':
      strictEqual(fn(48, 36), vars.gcd)
      return
  }
  switch (c?.type) {
    case 'twoPointers':
      deepStrictEqual(fn(c.array, c.target), [c.left, c.right])
      return
    case 'slidingWindow':
      ok(c.best)
      strictEqual(fn(c.chars.join('')), c.chars.slice(c.best.start, c.best.end + 1).join(''))
      return
    case 'prefixSum':
      deepStrictEqual(fn(c.array), c.prefix)
      ok(c.query)
      strictEqual(example('rangeSum')(c.prefix, c.query.left, c.query.right), c.query.sum)
      return
    case 'coinChange':
      deepStrictEqual(fn([...c.coins], c.target), c.greedyResult)
      deepStrictEqual(example('dpCoinChange')(c.coins, c.target), c.dpResult)
      strictEqual(example('dpCoinChange')([2], 3), null)
      return
    case 'stackQueue': {
      const stack = c.structure === 'stack'
      const q = example(stack ? 'new Stack()' : 'new Queue()')
      for (const v of [10, 20, 30, 42]) q[stack ? 'push' : 'enqueue'](v)
      for (let i = 0; i < 2; i++) q[stack ? 'pop' : 'dequeue']()
      strictEqual(q.size, c.items.length)
      strictEqual(stack ? q.peek() : q.front(), stack ? vars.top : vars.front)
      return
    }
    case 'linkedList': {
      const list = example('new LinkedList()')
      for (const n of [10, 20, 30]) list.append(n)
      list.prepend(5)
      list.delete(20)
      const values = []
      for (let n = list.head; n; n = n.next) values.push(n.value)
      deepStrictEqual(
        values,
        c.nodes.map((n) => n.value),
      )
      return
    }
    case 'hashTable': {
      const table = example('new HashTable()')
      c.buckets.forEach((bucket, i) =>
        bucket.forEach(({ key, value }) => {
          strictEqual(table.hash(key), i)
          table.set(key, value)
        }),
      )
      strictEqual(table.get(vars.key), vars.result)
      return
    }
    case 'binaryTree': {
      if (c.treeType === 'bst') {
        const tree = example('new BST()')
        for (const n of [8, 3, 10, 1, 6, 14]) tree.insert(n)
        strictEqual(tree.search(6).value, c.nodes.find((n) => n?.state === 'found')?.value)
      } else {
        const heap = example('new MinHeap()')
        for (const n of [8, 5, 10, 1, 7]) heap.insert(n)
        strictEqual(heap.extractMin(), 1)
        deepStrictEqual(
          heap.heap,
          c.nodes.map((n) => n?.value),
        )
      }
      return
    }
    case 'trie': {
      const trie = example('new Trie()')
      for (const w of c.words) trie.insert(w)
      strictEqual(trie.search(c.probe), vars.result)
      deepStrictEqual(trie.wordsWithPrefix('ca').sort(), ['car', 'card', 'cat'])
      return
    }
    case 'lruCache': {
      const cache = example('new LRUCache(3)')
      cache.put('A', 1)
      cache.put('B', 2)
      cache.put('C', 3)
      cache.get('A')
      cache.put('D', 4)
      strictEqual(cache.get('B'), -1)
      cache.put('C', 30)
      deepStrictEqual(
        c.entries.map((e) => e.key),
        ['C', 'D', 'A'],
      )
      strictEqual(cache.get('C'), 30)
      return
    }
    case 'rle':
      deepStrictEqual(
        fn(c.text),
        c.tokens.map((t) => [t.char, t.count]),
      )
      return
    case 'lz77':
    case 'deflate': {
      const encoded = fn(c.text)
      deepStrictEqual(c.type === 'lz77' ? encoded : encoded.tokens, c.tokens)
      let text = ''
      for (const t of c.tokens) {
        for (let i = 0; i < t.length; i++) text += text[text.length - t.offset]
        text += t.next
      }
      strictEqual(text, c.text)
      if (c.type === 'deflate') strictEqual(encoded.bits, c.encodedBits)
      return
    }
    case 'adjacencyMatrix':
      deepStrictEqual(
        fn(
          c.nodes.length,
          c.edges.map((e) => [e.from, e.to]),
        ),
        c.matrix,
      )
      strictEqual(c.matrix.flat().filter(Boolean).length, c.edges.length)
      return
    case 'coinChangeDp':
      ok(c.selected)
      strictEqual(fn(c.coins, c.target), c.result)
      strictEqual(c.selected.length, c.result)
      strictEqual(
        c.selected.reduce((a, b) => a + b, 0),
        c.target,
      )
      for (const [amount, value] of c.dp.entries()) strictEqual(fn(c.coins, amount), value)
      // Greedy would take 4 + 1 + 1 here.
      strictEqual(fn([1, 3, 4], 6), 2)
      strictEqual(fn([2], 3), -1)
      return
    case 'lzw':
      deepStrictEqual(
        fn(c.text),
        c.output.map((o) => o.code),
      )
      strictEqual(c.output.map((o) => o.entry).join(''), c.text)
      return
    case 'huffman': {
      const { codes, encoded } = fn(c.text)
      strictEqual(encoded.length, vars.compressedBits)
      ok(c.codes)
      for (const row of c.codes) {
        strictEqual(codes[row.char], row.code)
        ok(c.codes.every((other) => other === row || !other.code.startsWith(row.code)))
      }
      return
    }
    case 'brotli':
      strictEqual(
        fn(
          c.text,
          c.dictionary.map((d) => d.entry),
        ).bits,
        c.encodedBits,
      )
      return
  }
  throw Error('Missing example assertion')
}

let count = 0
const failures = []
for (const a of algorithms) {
  try {
    const steps = a.generateSteps('en')
    const spanish = a.generateSteps('es')
    ok(steps.length)
    strictEqual(steps.length, spanish.length)
    for (const [i, s] of steps.entries()) {
      checkStep(a, s)
      checkStep(a, spanish[i])
      strictEqual(s.codeLine, spanish[i].codeLine)
      count += 2
    }
    checkDemo(a, steps)
  } catch (error) {
    failures.push(a.id)
    console.error(a.id, String(error).slice(0, 180))
  }
}
deepStrictEqual(failures, [])
console.info(
  algorithms.length + ' algorithms, ' + count + ' localized steps, 5 code listings per algorithm.',
)
