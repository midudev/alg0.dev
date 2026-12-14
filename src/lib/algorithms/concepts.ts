import type { Algorithm, Step, BigOCurve, MemoTableState } from '@lib/types'
import { d } from '@lib/algorithms/shared'

// ============================================================
// BIG O NOTATION
// ============================================================

const BIG_O_CURVES: Omit<BigOCurve, 'visible' | 'highlighted'>[] = [
  { name: 'O(1)', color: '#34d399' },
  { name: 'O(log n)', color: '#22d3ee' },
  { name: 'O(n)', color: '#fb923c' },
  { name: 'O(n log n)', color: '#c084fc' },
  { name: 'O(n²)', color: '#f87171' },
]

function makeCurves(visibleNames: string[], highlightedName?: string): BigOCurve[] {
  return BIG_O_CURVES.map((c) => ({
    ...c,
    visible: visibleNames.includes(c.name),
    highlighted: c.name === highlightedName,
  }))
}

export const bigONotation: Algorithm = {
  id: 'big-o-notation',
  name: 'Big O Notation',
  category: 'Concepts',
  difficulty: 'easy',
  visualization: 'concept',
  code: `// O(1) — Constant time
function getFirst(arr) {
  return arr[0];
}

// O(n) — Linear time
function findMax(arr) {
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) max = arr[i];
  }
  return max;
}

// O(n²) — Quadratic time
function hasDuplicate(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) return true;
    }
  }
  return false;
}

// O(log n) — Logarithmic time
function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
  

// O(n log n) — Linearithmic time
function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []
    const all = BIG_O_CURVES.map((c) => c.name)

    // Helper: visible curves up to a certain name
    const upTo = (name: string) => all.slice(0, all.indexOf(name) + 1)

    // Code line references (1-indexed within the code string):
    //  1: // O(1) — Constant time          15: // O(n²) — Quadratic time
    //  2: function getFirst(arr) {         16: function hasDuplicate(arr) {
    //  3:   return arr[0];                 17:   for (let i = 0; ...) {        ← outer loop
    //  6: // O(n) — Linear time            18:     for (let j = i+1; ...) {    ← inner loop
    //  7: function findMax(arr) {          25: // O(log n) — Logarithmic time
    //  9:   for (let i = 1; ...) {         26: function binarySearch(arr, target) {
    //                                      28:   while (lo <= hi) {
    // 36: // O(n log n) — Linearithmic time
    // 37: function mergeSort(arr) {

    // Step 1: Introduction — no curves yet
    steps.push({
      concept: { type: 'bigO', curves: makeCurves([]), maxN: 10 },
      description: d(
        locale,
        'Big O measures how an algorithm scales. Watch each curve grow as the input size (n) increases.',
        'Big O mide cómo escala un algoritmo. Observa cómo crece cada curva conforme aumenta el tamaño de entrada (n).',
      ),
      codeLine: 1,
      variables: { complexity: '—' },
    })

    // ── O(1) — one step is enough (it's flat) ──
    steps.push({
      concept: { type: 'bigO', curves: makeCurves(['O(1)'], 'O(1)'), maxN: 10 },
      description: d(
        locale,
        'O(1) — Constant time. No matter how big n gets, operations stay at 1. A perfectly flat line.',
        'O(1) — Tiempo constante. Sin importar cuánto crezca n, las operaciones se mantienen en 1. Una línea perfectamente plana.',
      ),
      codeLine: 3,
      variables: { complexity: 'O(1)', 'ops(1)': 1, 'ops(5)': 1, 'ops(10)': 1 },
    })

    // ── O(log n) — grow from small n to large ──
    steps.push({
      concept: { type: 'bigO', curves: makeCurves(upTo('O(log n)'), 'O(log n)'), maxN: 4 },
      description: d(
        locale,
        "O(log n) — Logarithmic time. At small inputs (n≤4) it barely grows. Let's see what happens as n increases...",
        'O(log n) — Tiempo logarítmico. Con entradas pequeñas (n≤4) apenas crece. Veamos qué pasa cuando n aumenta...',
      ),
      codeLine: 26,
      variables: { complexity: 'O(log n)', 'ops(2)': 1, 'ops(4)': 2 },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeCurves(upTo('O(log n)'), 'O(log n)'), maxN: 10 },
      description: d(
        locale,
        'O(log n) at n=10: only ~3.3 operations. Halving the problem each step keeps growth very slow — great for binary search.',
        'O(log n) con n=10: solo ~3.3 operaciones. Dividir el problema a la mitad en cada paso mantiene un crecimiento muy lento — ideal para búsqueda binaria.',
      ),
      codeLine: 28,
      variables: { complexity: 'O(log n)', 'ops(4)': 2, 'ops(10)': '3.3' },
    })

    // ── O(n) — grow from small to large ──
    steps.push({
      concept: { type: 'bigO', curves: makeCurves(upTo('O(n)'), 'O(n)'), maxN: 4 },
      description: d(
        locale,
        'O(n) — Linear time. At n=4, 4 operations. It grows proportionally. Watch the diagonal extend...',
        'O(n) — Tiempo lineal. Con n=4, 4 operaciones. Crece proporcionalmente. Observa cómo se extiende la diagonal...',
      ),
      codeLine: 7,
      variables: { complexity: 'O(n)', 'ops(2)': 2, 'ops(4)': 4 },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeCurves(upTo('O(n)'), 'O(n)'), maxN: 10 },
      description: d(
        locale,
        'O(n) at n=10: exactly 10 operations. One operation per element — notice how it pulls away from O(log n).',
        'O(n) con n=10: exactamente 10 operaciones. Una operación por elemento — observa cómo se aleja de O(log n).',
      ),
      codeLine: 9,
      variables: { complexity: 'O(n)', 'ops(4)': 4, 'ops(10)': 10 },
    })

    // ── O(n log n) — grow from small to large ──
    // No dedicated code example; highlight the O(n) section as the closest reference
    steps.push({
      concept: { type: 'bigO', curves: makeCurves(upTo('O(n log n)'), 'O(n log n)'), maxN: 4 },
      description: d(
        locale,
        "O(n log n) — Linearithmic. At small n it looks close to O(n). Let's see it diverge...",
        'O(n log n) — Linearítmico. Con n pequeño se parece a O(n). Veamos cómo diverge...',
      ),
      codeLine: 41,
      variables: { complexity: 'O(n log n)', 'ops(2)': 2, 'ops(4)': 8 },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeCurves(upTo('O(n log n)'), 'O(n log n)'), maxN: 10 },
      description: d(
        locale,
        'O(n log n) at n=10: ~33 operations. Typical of Merge Sort and Quick Sort. It bends away from O(n) as n grows.',
        'O(n log n) con n=10: ~33 operaciones. Típico de Merge Sort y Quick Sort. Se curva alejándose de O(n) conforme n crece.',
      ),
      codeLine: 43,
      variables: { complexity: 'O(n log n)', 'ops(5)': '11.6', 'ops(10)': '33.2' },
    })

    // ── O(n²) — grow from small to large (most dramatic) ──
    steps.push({
      concept: { type: 'bigO', curves: makeCurves(all, 'O(n²)'), maxN: 4 },
      description: d(
        locale,
        "O(n²) — Quadratic time. At n=4 it's already 16 operations. Nested loops. Watch it explode...",
        'O(n²) — Tiempo cuadrático. Con n=4 ya son 16 operaciones. Bucles anidados. Observa cómo explota...',
      ),
      codeLine: 16,
      variables: { complexity: 'O(n²)', 'ops(2)': 4, 'ops(4)': 16 },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeCurves(all, 'O(n²)'), maxN: 7 },
      description: d(
        locale,
        'O(n²) at n=7: 49 operations — already double O(n log n). The curve is pulling away fast...',
        'O(n²) con n=7: 49 operaciones — ya el doble de O(n log n). La curva se aleja rápidamente...',
      ),
      codeLine: 17,
      variables: { complexity: 'O(n²)', 'ops(5)': 25, 'ops(7)': 49 },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeCurves(all, 'O(n²)'), maxN: 10 },
      description: d(
        locale,
        'O(n²) at n=10: 100 operations! Three times more than O(n log n). Bubble Sort lives here.',
        'O(n²) con n=10: ¡100 operaciones! Tres veces más que O(n log n). Bubble Sort vive aquí.',
      ),
      codeLine: 18,
      variables: { complexity: 'O(n²)', 'ops(10)': 100, 'vs O(n log n)': '33 → 100' },
    })

    // ── Compare all — zoom out progressively ──
    steps.push({
      concept: { type: 'bigO', curves: makeCurves(all), maxN: 25 },
      description: d(
        locale,
        'Zooming out to n=25. The gap becomes dramatic: O(n²)=625 while O(n)=25. Quadratic is 25× worse!',
        'Ampliando a n=25. La brecha se vuelve dramática: O(n²)=625 mientras O(n)=25. ¡Cuadrático es 25× peor!',
      ),
      codeLine: 1,
      variables: { n: 25, 'O(1)': 1, 'O(n)': 25, 'O(n²)': 625 },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeCurves(all), maxN: 50 },
      description: d(
        locale,
        'At n=50: O(1)=1, O(n)=50, O(n²)=2500. Choosing the right algorithm matters enormously as data grows!',
        'Con n=50: O(1)=1, O(n)=50, O(n²)=2500. ¡Elegir el algoritmo correcto importa enormemente conforme crecen los datos!',
      ),
      codeLine: 1,
      variables: { n: 50, 'O(1)': 1, 'O(n)': 50, 'O(n²)': 2500 },
    })

    return steps
  },
}

// ============================================================
// RECURSION
// ============================================================
export const recursion: Algorithm = {
  id: 'recursion',
  name: 'Recursion',
  category: 'Concepts',
  difficulty: 'easy',
  visualization: 'concept',
  code: `function factorial(n) {
  // Base case: factorial of 0 or 1 is 1
  if (n <= 1) return 1;

  // Recursive case: n * factorial(n - 1)
  return n * factorial(n - 1);
}

// factorial(5) unfolds as:
// 5 * factorial(4)
//   4 * factorial(3)
//     3 * factorial(2)
//       2 * factorial(1)
//         → 1 (base case)
//       → 2 * 1 = 2
//     → 3 * 2 = 6
//   → 4 * 6 = 24
// → 5 * 24 = 120`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []

    // Code line references (1-indexed within the code string):
    //  1: function factorial(n) {
    //  2:   // Base case: factorial of 0 or 1 is 1
    //  3:   if (n <= 1) return 1;
    //  4:   (empty)
    //  5:   // Recursive case: n * factorial(n - 1)
    //  6:   return n * factorial(n - 1);
    //  7: }

    // Step 1: Introduction
    steps.push({
      concept: {
        type: 'callStack',
        frames: [],
      },
      description: d(
        locale,
        "Let's compute factorial(5). Recursion breaks the problem into smaller calls stacked on the call stack.",
        'Calculemos factorial(5). La recursión divide el problema en llamadas más pequeñas apiladas en la pila de llamadas.',
      ),
      codeLine: 1,
      variables: { n: 5 },
    })

    // Going down the call stack
    steps.push({
      concept: {
        type: 'callStack',
        frames: [{ label: 'factorial(5)', detail: '5 × factorial(4)', state: 'active' }],
      },
      description: d(
        locale,
        'factorial(5): n=5, not a base case. It needs factorial(4), so it pushes a new call onto the stack.',
        'factorial(5): n=5, no es caso base. Necesita factorial(4), así que agrega una nueva llamada a la pila.',
      ),
      codeLine: 6,
      variables: { n: 5, returns: '5 × factorial(4)' },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × factorial(3)', state: 'active' },
        ],
      },
      description: d(
        locale,
        'factorial(4): n=4, not a base case. Call factorial(3). The stack grows deeper.',
        'factorial(4): n=4, no es caso base. Llamar factorial(3). La pila crece.',
      ),
      codeLine: 6,
      variables: { n: 4, returns: '4 × factorial(3)', stackDepth: 2 },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × factorial(3)', state: 'waiting' },
          { label: 'factorial(3)', detail: '3 × factorial(2)', state: 'active' },
        ],
      },
      description: d(
        locale,
        'factorial(3): n=3, not a base case. Call factorial(2). Stack keeps growing.',
        'factorial(3): n=3, no es caso base. Llamar factorial(2). La pila sigue creciendo.',
      ),
      codeLine: 6,
      variables: { n: 3, returns: '3 × factorial(2)', stackDepth: 3 },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × factorial(3)', state: 'waiting' },
          { label: 'factorial(3)', detail: '3 × factorial(2)', state: 'waiting' },
          { label: 'factorial(2)', detail: '2 × factorial(1)', state: 'active' },
        ],
      },
      description: d(
        locale,
        'factorial(2): n=2, not a base case. Call factorial(1). Almost at the base!',
        'factorial(2): n=2, no es caso base. Llamar factorial(1). ¡Casi en el caso base!',
      ),
      codeLine: 6,
      variables: { n: 2, returns: '2 × factorial(1)', stackDepth: 4 },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × factorial(3)', state: 'waiting' },
          { label: 'factorial(3)', detail: '3 × factorial(2)', state: 'waiting' },
          { label: 'factorial(2)', detail: '2 × factorial(1)', state: 'waiting' },
          { label: 'factorial(1)', detail: 'return 1', state: 'base' },
        ],
      },
      description: d(
        locale,
        'factorial(1): BASE CASE reached! n ≤ 1, return 1. Now results will propagate back up the stack.',
        'factorial(1): ¡CASO BASE alcanzado! n ≤ 1, retorna 1. Ahora los resultados se propagan hacia arriba.',
      ),
      codeLine: 3,
      variables: { n: 1, returns: 1, stackDepth: 5 },
    })

    // Going back up the call stack
    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × factorial(3)', state: 'waiting' },
          { label: 'factorial(3)', detail: '3 × factorial(2)', state: 'waiting' },
          { label: 'factorial(2)', detail: '2 × 1 = 2', state: 'active' },
        ],
      },
      description: d(
        locale,
        'Back to factorial(2): receives 1 from factorial(1). Returns 2 × 1 = 2. Frame popped from stack.',
        'Volviendo a factorial(2): recibe 1 de factorial(1). Retorna 2 × 1 = 2. Frame eliminado de la pila.',
      ),
      codeLine: 6,
      variables: { n: 2, 'factorial(1)': 1, returns: '2 × 1 = 2', stackDepth: 4 },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × factorial(3)', state: 'waiting' },
          { label: 'factorial(3)', detail: '3 × 2 = 6', state: 'active' },
        ],
      },
      description: d(
        locale,
        'Back to factorial(3): receives 2 from factorial(2). Returns 3 × 2 = 6. Stack unwinding.',
        'Volviendo a factorial(3): recibe 2 de factorial(2). Retorna 3 × 2 = 6. La pila se desenrolla.',
      ),
      codeLine: 6,
      variables: { n: 3, 'factorial(2)': 2, returns: '3 × 2 = 6', stackDepth: 3 },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [
          { label: 'factorial(5)', detail: '5 × factorial(4)', state: 'waiting' },
          { label: 'factorial(4)', detail: '4 × 6 = 24', state: 'active' },
        ],
      },
      description: d(
        locale,
        'Back to factorial(4): receives 6 from factorial(3). Returns 4 × 6 = 24. Almost done!',
        'Volviendo a factorial(4): recibe 6 de factorial(3). Retorna 4 × 6 = 24. ¡Casi listo!',
      ),
      codeLine: 6,
      variables: { n: 4, 'factorial(3)': 6, returns: '4 × 6 = 24', stackDepth: 2 },
    })

    steps.push({
      concept: {
        type: 'callStack',
        frames: [],
      },
      description: d(
        locale,
        'Back to factorial(5): receives 24 from factorial(4). Returns 5 × 24 = 120. Done! The call stack is empty.',
        'Volviendo a factorial(5): recibe 24 de factorial(4). Retorna 5 × 24 = 120. ¡Listo! La pila está vacía.',
      ),
      codeLine: 6,
      variables: { n: 5, 'factorial(4)': 24, result: 120, stackDepth: 0 },
    })

    return steps
  },
}

// ============================================================
// STACK
// ============================================================

type SQItem = { value: number; state: 'normal' | 'entering' | 'leaving' }

function sq(items: SQItem[]): SQItem[] {
  return items
}

export const stack: Algorithm = {
  id: 'stack',
  name: 'Stack',
  category: 'Data Structures',
  difficulty: 'easy',
  visualization: 'concept',
  code: `class Stack {
  constructor() { this.items = []; }

  push(item) {
    this.items.push(item);
  }

  pop() {
    return this.items.pop();
  }

  peek() {
    return this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  get size() {
    return this.items.length;
  }
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []

    steps.push({
      concept: { type: 'stackQueue', structure: 'stack', items: [] },
      description: d(
        locale,
        'An empty Stack. LIFO: Last In, First Out — like a stack of plates.',
        'Una Pila vacía. LIFO: Último en Entrar, Primero en Salir — como una pila de platos.',
      ),
      codeLine: 1,
      variables: { size: 0 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([{ value: 10, state: 'entering' }]),
        operation: 'push(10)',
      },
      description: d(
        locale,
        "push(10): 10 is placed on top. It's the only element.",
        'push(10): 10 se coloca arriba. Es el único elemento.',
      ),
      codeLine: 4,
      variables: { operation: 'push(10)', top: 10, size: 1 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'entering' },
        ]),
        operation: 'push(20)',
      },
      description: d(locale, 'push(20): 20 goes on top of 10.', 'push(20): 20 va encima del 10.'),
      codeLine: 4,
      variables: { operation: 'push(20)', top: 20, size: 2 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
          { value: 30, state: 'entering' },
        ]),
        operation: 'push(30)',
      },
      description: d(
        locale,
        'push(30): Stack is now [10, 20, 30] with 30 on top.',
        'push(30): La pila ahora es [10, 20, 30] con 30 arriba.',
      ),
      codeLine: 4,
      variables: { operation: 'push(30)', top: 30, size: 3 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
          { value: 30, state: 'normal' },
          { value: 42, state: 'entering' },
        ]),
        operation: 'push(42)',
      },
      description: d(
        locale,
        'push(42): The most recent element is always on top.',
        'push(42): El elemento más reciente siempre está arriba.',
      ),
      codeLine: 4,
      variables: { operation: 'push(42)', top: 42, size: 4 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
          { value: 30, state: 'normal' },
        ]),
        operation: 'pop() → 42',
        removedValue: 42,
      },
      description: d(
        locale,
        'pop() → 42. LIFO: the last pushed element is removed first!',
        'pop() → 42. LIFO: ¡el último elemento apilado se retira primero!',
      ),
      codeLine: 8,
      variables: { operation: 'pop()', removed: 42, top: 30, size: 3 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
        ]),
        operation: 'pop() → 30',
        removedValue: 30,
      },
      description: d(
        locale,
        'pop() → 30. Now 20 is the top. Elements come out in reverse insertion order.',
        'pop() → 30. Ahora 20 está arriba. Los elementos salen en orden inverso al de inserción.',
      ),
      codeLine: 8,
      variables: { operation: 'pop()', removed: 30, top: 20, size: 2 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'stack',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
        ]),
        operation: 'peek() → 20',
      },
      description: d(
        locale,
        'peek() → 20. View the top without removing it. Push takes O(1) amortized time, pop and peek take O(1).',
        'peek() → 20. Ver el tope sin eliminarlo. Push cuesta O(1) amortizado. Pop y peek cuestan O(1).',
      ),
      codeLine: 13,
      variables: { operation: 'peek()', top: 20, size: 2, complexity: 'O(1)' },
    })

    return steps
  },
}

// ============================================================
// QUEUE
// ============================================================

export const queue: Algorithm = {
  id: 'queue',
  name: 'Queue',
  category: 'Data Structures',
  difficulty: 'easy',
  visualization: 'concept',
  code: `class Queue {
  constructor() { this.items = new Map(); this.head = 0; this.tail = 0; }

  enqueue(item) {
    this.items.set(this.tail++, item);
  }

  dequeue() {
    if (this.isEmpty()) return undefined;
    const value = this.items.get(this.head);
    this.items.delete(this.head++);
    return value;
  }

  front() {
    return this.items.get(this.head);
  }

  isEmpty() {
    return this.items.size === 0;
  }

  get size() {
    return this.items.size;
  }
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []

    steps.push({
      concept: { type: 'stackQueue', structure: 'queue', items: [] },
      description: d(
        locale,
        'An empty Queue. FIFO: First In, First Out — like a line at a store.',
        'Una Cola vacía. FIFO: Primero en Entrar, Primero en Salir — como una fila en una tienda.',
      ),
      codeLine: 1,
      variables: { size: 0 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([{ value: 10, state: 'entering' }]),
        operation: 'enqueue(10)',
      },
      description: d(
        locale,
        'enqueue(10): 10 enters at the back of the queue.',
        'enqueue(10): 10 entra por el final de la cola.',
      ),
      codeLine: 4,
      variables: { operation: 'enqueue(10)', front: 10, size: 1 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'entering' },
        ]),
        operation: 'enqueue(20)',
      },
      description: d(
        locale,
        'enqueue(20): 20 joins at the back. 10 is still at the front.',
        'enqueue(20): 20 se une al final. 10 sigue al frente.',
      ),
      codeLine: 4,
      variables: { operation: 'enqueue(20)', front: 10, size: 2 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
          { value: 30, state: 'entering' },
        ]),
        operation: 'enqueue(30)',
      },
      description: d(
        locale,
        "enqueue(30): Queue is [10, 20, 30]. 10 arrived first, so it's served first.",
        'enqueue(30): La cola es [10, 20, 30]. 10 llegó primero, así que se atiende primero.',
      ),
      codeLine: 4,
      variables: { operation: 'enqueue(30)', front: 10, size: 3 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([
          { value: 10, state: 'normal' },
          { value: 20, state: 'normal' },
          { value: 30, state: 'normal' },
          { value: 42, state: 'entering' },
        ]),
        operation: 'enqueue(42)',
      },
      description: d(
        locale,
        'enqueue(42): 42 goes to the back. Processing order: 10 → 20 → 30 → 42.',
        'enqueue(42): 42 va al final. Orden de procesamiento: 10 → 20 → 30 → 42.',
      ),
      codeLine: 4,
      variables: { operation: 'enqueue(42)', front: 10, size: 4 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([
          { value: 20, state: 'normal' },
          { value: 30, state: 'normal' },
          { value: 42, state: 'normal' },
        ]),
        operation: 'dequeue() → 10',
        removedValue: 10,
      },
      description: d(
        locale,
        'dequeue() → 10. FIFO: the first element added is removed first! Unlike a stack.',
        'dequeue() → 10. FIFO: ¡el primer elemento añadido se retira primero! A diferencia de una pila.',
      ),
      codeLine: 8,
      variables: { operation: 'dequeue()', removed: 10, front: 20, size: 3 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([
          { value: 30, state: 'normal' },
          { value: 42, state: 'normal' },
        ]),
        operation: 'dequeue() → 20',
        removedValue: 20,
      },
      description: d(
        locale,
        'dequeue() → 20. Now 30 is at the front. Elements are always processed in arrival order.',
        'dequeue() → 20. Ahora 30 está al frente. Los elementos se procesan siempre en orden de llegada.',
      ),
      codeLine: 8,
      variables: { operation: 'dequeue()', removed: 20, front: 30, size: 2 },
    })

    steps.push({
      concept: {
        type: 'stackQueue',
        structure: 'queue',
        items: sq([
          { value: 30, state: 'normal' },
          { value: 42, state: 'normal' },
        ]),
        operation: 'front() → 30',
      },
      description: d(
        locale,
        'front() → 30. View the front without removing it. Queue operations take O(1) on average.',
        'front() → 30. Ver el frente sin eliminarlo. Las operaciones cuestan O(1) de media.',
      ),
      codeLine: 15,
      variables: { operation: 'front()', front: 30, size: 2, complexity: 'O(1)' },
    })

    return steps
  },
}

// ============================================================
// TWO POINTERS
// ============================================================

export const twoPointers: Algorithm = {
  id: 'two-pointers',
  name: 'Two Pointers',
  category: 'Concepts',
  difficulty: 'intermediate',
  visualization: 'concept',
  code: `function twoSumSorted(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left < right) {
    const sum = arr[left] + arr[right];
    if (sum === target) {
      return [left, right];
    } else if (sum < target) {
      left++;   // need bigger sum
    } else {
      right--;  // need smaller sum
    }
  }
  return null; // no pair found
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []
    const arr = [1, 3, 5, 7, 9, 12, 15]
    const target = 14

    const hl = (l: number, r: number, extra: Record<number, string> = {}) => {
      const h: Record<number, string> = {}
      for (let i = 0; i < arr.length; i++) h[i] = 'default'
      h[l] = 'left'
      h[r] = 'right'
      Object.assign(h, extra)
      return h as any
    }

    steps.push({
      concept: { type: 'twoPointers', array: arr, left: 0, right: 6, highlights: hl(0, 6), target },
      description: d(
        locale,
        `Find two numbers that sum to ${target} in a sorted array. Left starts at index 0, right at the end.`,
        `Encontrar dos números que sumen ${target} en un arreglo ordenado. Left empieza en índice 0, right al final.`,
      ),
      codeLine: 2,
      variables: { target, left: 0, right: 6 },
    })

    steps.push({
      concept: {
        type: 'twoPointers',
        array: arr,
        left: 0,
        right: 6,
        highlights: hl(0, 6),
        sum: 16,
        target,
      },
      description: d(
        locale,
        '1 + 15 = 16 > 14. Sum is too big → move right pointer left to try a smaller value.',
        '1 + 15 = 16 > 14. La suma es muy grande → mover right a la izquierda para un valor menor.',
      ),
      codeLine: 12,
      variables: { 'arr[L]': 1, 'arr[R]': 15, sum: 16, vs: '> 14' },
    })

    steps.push({
      concept: {
        type: 'twoPointers',
        array: arr,
        left: 0,
        right: 5,
        highlights: hl(0, 5, { 6: 'checked' }),
        sum: 13,
        target,
      },
      description: d(
        locale,
        '1 + 12 = 13 < 14. Sum is too small → move left pointer right to try a bigger value.',
        '1 + 12 = 13 < 14. La suma es muy pequeña → mover left a la derecha para un valor mayor.',
      ),
      codeLine: 10,
      variables: { 'arr[L]': 1, 'arr[R]': 12, sum: 13, vs: '< 14' },
    })

    steps.push({
      concept: {
        type: 'twoPointers',
        array: arr,
        left: 1,
        right: 5,
        highlights: hl(1, 5, { 0: 'checked', 6: 'checked' }),
        sum: 15,
        target,
      },
      description: d(
        locale,
        '3 + 12 = 15 > 14. Still too big → move right pointer left.',
        '3 + 12 = 15 > 14. Aún muy grande → mover right a la izquierda.',
      ),
      codeLine: 12,
      variables: { 'arr[L]': 3, 'arr[R]': 12, sum: 15, vs: '> 14' },
    })

    steps.push({
      concept: {
        type: 'twoPointers',
        array: arr,
        left: 1,
        right: 4,
        highlights: hl(1, 4, { 0: 'checked', 5: 'checked', 6: 'checked' }),
        sum: 12,
        target,
      },
      description: d(
        locale,
        '3 + 9 = 12 < 14. Too small → move left pointer right.',
        '3 + 9 = 12 < 14. Muy pequeña → mover left a la derecha.',
      ),
      codeLine: 10,
      variables: { 'arr[L]': 3, 'arr[R]': 9, sum: 12, vs: '< 14' },
    })

    steps.push({
      concept: {
        type: 'twoPointers',
        array: arr,
        left: 2,
        right: 4,
        highlights: {
          ...hl(2, 4, { 0: 'checked', 1: 'checked', 5: 'checked', 6: 'checked' }),
          2: 'found',
          4: 'found',
        } as any,
        sum: 14,
        target,
      },
      description: d(
        locale,
        '5 + 9 = 14 ✓ Found! Only 5 checks instead of 21 brute-force pairs. O(n) vs O(n²).',
        '5 + 9 = 14 ✓ ¡Encontrado! Solo 5 comprobaciones en lugar de 21 pares por fuerza bruta. O(n) vs O(n²).',
      ),
      codeLine: 8,
      variables: { 'arr[L]': 5, 'arr[R]': 9, sum: 14, result: '[2, 4]' },
    })

    return steps
  },
}

// ============================================================
// SLIDING WINDOW
// ============================================================

export const slidingWindow: Algorithm = {
  id: 'sliding-window',
  name: 'Sliding Window',
  category: 'Concepts',
  difficulty: 'intermediate',
  visualization: 'concept',
  code: `function longestUniqueSubstring(s) {
  const seen = new Set();
  let start = 0, best = 0, bestStart = 0;

  for (let end = 0; end < s.length; end++) {
    while (seen.has(s[end])) {
      seen.delete(s[start]);
      start++;
    }
    seen.add(s[end]);
    if (end - start + 1 > best) {
      best = end - start + 1;
      bestStart = start;
    }
  }
  return s.slice(bestStart, bestStart + best);
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []
    const str = 'abcbad'
    const chars = str.split('')

    type CS = Record<number, 'outside' | 'inWindow' | 'current' | 'duplicate'>

    const mkStates = (start: number, end: number, extra: Record<number, string> = {}): CS => {
      const s: CS = {}
      for (let i = 0; i < chars.length; i++) {
        if (i >= start && i <= end) s[i] = 'inWindow'
        else s[i] = 'outside'
      }
      if (end >= 0 && end < chars.length) s[end] = 'current'
      Object.assign(s, extra)
      return s
    }

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 0,
        windowEnd: -1,
        charStates: mkStates(0, -1),
      },
      description: d(
        locale,
        `Find the longest substring without repeating characters in "${str}".`,
        `Encontrar la subcadena más larga sin caracteres repetidos en "${str}".`,
      ),
      codeLine: 1,
      variables: { string: str, best: 0 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 0,
        windowEnd: 0,
        charStates: mkStates(0, 0),
        best: { start: 0, end: 0 },
        operation: 'expand → "a"',
      },
      description: d(
        locale,
        '"a" — unique. Window = "a", best = 1.',
        '"a" — único. Ventana = "a", mejor = 1.',
      ),
      codeLine: 5,
      variables: { window: 'a', best: 1 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 0,
        windowEnd: 1,
        charStates: mkStates(0, 1),
        best: { start: 0, end: 1 },
        operation: 'expand → "ab"',
      },
      description: d(
        locale,
        '"b" is new. Window = "ab", best = 2.',
        '"b" es nuevo. Ventana = "ab", mejor = 2.',
      ),
      codeLine: 10,
      variables: { window: 'ab', best: 2 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 0,
        windowEnd: 2,
        charStates: mkStates(0, 2),
        best: { start: 0, end: 2 },
        operation: 'expand → "abc"',
      },
      description: d(
        locale,
        '"c" is new. Window = "abc", best = 3!',
        '"c" es nuevo. Ventana = "abc", ¡mejor = 3!',
      ),
      codeLine: 12,
      variables: { window: 'abc', best: 3 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 0,
        windowEnd: 3,
        charStates: { ...mkStates(0, 3), 1: 'duplicate', 3: 'duplicate' } as CS,
        best: { start: 0, end: 2 },
        operation: '"b" repeated!',
      },
      description: d(
        locale,
        '"b" at index 3 is already in window (index 1)! Must shrink from the left until "b" is removed.',
        '"b" en índice 3 ya está en la ventana (índice 1)! Debemos encoger desde la izquierda hasta eliminar "b".',
      ),
      codeLine: 6,
      variables: { duplicate: 'b', 'first at': 1, 'new at': 3 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 2,
        windowEnd: 3,
        charStates: mkStates(2, 3),
        best: { start: 0, end: 2 },
        operation: 'shrink → "cb"',
      },
      description: d(
        locale,
        'Shrink: removed "a" and "b" from left. Window = "cb". best still 3.',
        'Encoger: eliminados "a" y "b" por la izquierda. Ventana = "cb". mejor sigue siendo 3.',
      ),
      codeLine: 8,
      variables: { window: 'cb', best: 3 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 2,
        windowEnd: 4,
        charStates: mkStates(2, 4),
        best: { start: 0, end: 2 },
        operation: 'expand → "cba"',
      },
      description: d(
        locale,
        '"a" is new. Window = "cba", length 3 = best.',
        '"a" es nuevo. Ventana = "cba", longitud 3 = mejor.',
      ),
      codeLine: 10,
      variables: { window: 'cba', best: 3 },
    })

    steps.push({
      concept: {
        type: 'slidingWindow',
        chars,
        windowStart: 2,
        windowEnd: 5,
        charStates: mkStates(2, 5),
        best: { start: 2, end: 5 },
        operation: 'expand → "cbad" ★ new best!',
      },
      description: d(
        locale,
        '"d" is new. Window = "cbad", length 4 — new best! Done. O(n) time, just one pass.',
        '"d" es nuevo. Ventana = "cbad", longitud 4 — ¡nuevo mejor! Fin. Tiempo O(n), una sola pasada.',
      ),
      codeLine: 12,
      variables: { window: 'cbad', best: 4, complexity: 'O(n)' },
    })

    return steps
  },
}

// ============================================================
// PREFIX SUM ARRAY
// ============================================================

export const prefixSumArray: Algorithm = {
  id: 'prefix-sum-array',
  name: 'Prefix Sum Array',
  category: 'Concepts',
  difficulty: 'easy',
  visualization: 'concept',
  code: `function buildPrefixSum(arr) {
  const prefix = new Array(arr.length);
  prefix[0] = arr[0];

  for (let i = 1; i < arr.length; i++) {
    prefix[i] = prefix[i - 1] + arr[i];
  }
  return prefix;
}

function rangeSum(prefix, left, right) {
  if (left === 0) {
    return prefix[right];
  }
  return prefix[right] - prefix[left - 1];
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []
    const array = [3, 1, 4, 2, 5]
    const fullPrefix = [3, 4, 8, 10, 15]

    const partialPrefix = (filledThrough: number) =>
      array.map((_, index) => (index <= filledThrough ? fullPrefix[index] : null))

    steps.push({
      concept: {
        type: 'prefixSum',
        array,
        prefix: array.map(() => null),
        phase: 'intro',
        currentIndex: null,
        range: null,
        activePrefixIndices: [],
        query: null,
        operation: 'preprocess static array',
      },
      description: d(
        locale,
        'Prefix sums trade one O(n) preprocessing pass for O(1) range-sum queries on a static array.',
        'Los prefix sums cambian una pasada de preprocesamiento O(n) por consultas de suma por rango O(1) sobre un arreglo estático.',
      ),
      codeLine: 1,
      variables: { array: '[3, 1, 4, 2, 5]', preprocessing: 'O(n)', 'per query': 'O(1)' },
    })

    steps.push({
      concept: {
        type: 'prefixSum',
        array,
        prefix: partialPrefix(0),
        phase: 'build',
        currentIndex: 0,
        range: { start: 0, end: 0 },
        activePrefixIndices: [0],
        query: null,
        operation: 'build prefix[0]',
      },
      description: d(
        locale,
        'Initialize the prefix array with the first value. prefix[0] equals arr[0], so the sum from 0 to 0 is already known.',
        'Inicializa el arreglo prefix con el primer valor. prefix[0] es igual a arr[0], así que la suma de 0 a 0 ya queda conocida.',
      ),
      codeLine: 3,
      variables: { i: 0, 'arr[i]': 3, 'prefix[0]': 3 },
    })

    for (let i = 1; i < array.length; i++) {
      steps.push({
        concept: {
          type: 'prefixSum',
          array,
          prefix: partialPrefix(i),
          phase: 'build',
          currentIndex: i,
          range: { start: 0, end: i },
          activePrefixIndices: [i - 1, i],
          query: null,
          operation: `build prefix[${i}]`,
        },
        description: d(
          locale,
          `Add arr[${i}] = ${array[i]} to the previous prefix. Now prefix[${i}] stores the sum of the whole range [0..${i}] = ${fullPrefix[i]}.`,
          `Suma arr[${i}] = ${array[i]} al prefijo anterior. Ahora prefix[${i}] guarda la suma de todo el rango [0..${i}] = ${fullPrefix[i]}.`,
        ),
        codeLine: 6,
        variables: {
          i,
          'prefix[i - 1]': fullPrefix[i - 1],
          'arr[i]': array[i],
          'prefix[i]': fullPrefix[i],
        },
      })
    }

    steps.push({
      concept: {
        type: 'prefixSum',
        array,
        prefix: partialPrefix(array.length - 1),
        phase: 'query',
        currentIndex: null,
        range: { start: 0, end: 2 },
        activePrefixIndices: [2],
        query: { left: 0, right: 2, sum: 8, usesBaseCase: true },
        operation: 'query sum(0, 2)',
      },
      description: d(
        locale,
        'Base case: if the range starts at index 0, the answer is just prefix[right]. sum(0, 2) = prefix[2] = 8.',
        'Caso base: si el rango empieza en el índice 0, la respuesta es simplemente prefix[right]. sum(0, 2) = prefix[2] = 8.',
      ),
      codeLine: 13,
      variables: { left: 0, right: 2, answer: 8, formula: 'prefix[2]' },
    })

    steps.push({
      concept: {
        type: 'prefixSum',
        array,
        prefix: partialPrefix(array.length - 1),
        phase: 'query',
        currentIndex: null,
        range: { start: 1, end: 4 },
        activePrefixIndices: [0, 4],
        query: { left: 1, right: 4, sum: 12, usesBaseCase: false },
        operation: 'query sum(1, 4)',
      },
      description: d(
        locale,
        'General case: subtract the prefix before the range. sum(1, 4) = prefix[4] - prefix[0] = 15 - 3 = 12.',
        'Caso general: resta el prefijo anterior al rango. sum(1, 4) = prefix[4] - prefix[0] = 15 - 3 = 12.',
      ),
      codeLine: 15,
      variables: { left: 1, right: 4, 'prefix[4]': 15, 'prefix[0]': 3, answer: 12 },
    })

    steps.push({
      concept: {
        type: 'prefixSum',
        array,
        prefix: partialPrefix(array.length - 1),
        phase: 'done',
        currentIndex: null,
        range: { start: 1, end: 4 },
        activePrefixIndices: [0, 2, 4],
        query: { left: 1, right: 4, sum: 12, usesBaseCase: false },
        operation: 'ready for many queries',
      },
      description: d(
        locale,
        'After one linear build, every later query is O(1). That is why prefix sums shine when the array is static and queries are frequent.',
        'Después de una construcción lineal, cada consulta posterior es O(1). Por eso los prefix sums destacan cuando el arreglo es estático y las consultas son frecuentes.',
      ),
      codeLine: 11,
      variables: { preprocessing: 'O(n)', 'per query': 'O(1)', limitation: 'no dynamic updates' },
    })

    return steps
  },
}

// ============================================================
// SPACE COMPLEXITY (reuses BigO chart)
// ============================================================

const SPACE_CURVES: Omit<BigOCurve, 'visible' | 'highlighted'>[] = [
  { name: 'O(1)', color: '#34d399' },
  { name: 'O(log n)', color: '#22d3ee' },
  { name: 'O(n)', color: '#fb923c' },
  { name: 'O(n²)', color: '#f87171' },
]

function makeSpaceCurves(visible: string[], highlighted?: string): BigOCurve[] {
  return SPACE_CURVES.map((c) => ({
    ...c,
    visible: visible.includes(c.name),
    highlighted: c.name === highlighted,
  }))
}

export const spaceComplexity: Algorithm = {
  id: 'space-complexity',
  name: 'Space Complexity',
  category: 'Concepts',
  difficulty: 'easy',
  visualization: 'concept',
  code: `// O(1) space — fixed variables
function swap(arr, i, j) {
  const temp = arr[i];
  arr[i] = arr[j];
  arr[j] = temp;
}

// O(log n) space — recursive call stack
function binarySearch(arr, target, lo, hi) {
  if (lo > hi) return -1;
  const mid = Math.floor((lo + hi) / 2);
  if (arr[mid] === target) return mid;
  if (arr[mid] < target)
    return binarySearch(arr, target, mid + 1, hi);
  return binarySearch(arr, target, lo, mid - 1);
}

// O(n) space — copy of input
function reversed(arr) {
  const copy = [...arr]; // allocates n elements
  return copy.reverse();
}

// O(n²) space — 2D matrix
function createMatrix(n) {
  return Array.from({ length: n },
    () => new Array(n).fill(0));
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []
    const all = SPACE_CURVES.map((c) => c.name)

    steps.push({
      concept: { type: 'bigO', curves: makeSpaceCurves([]), maxN: 10, yLabel: 'memory' },
      description: d(
        locale,
        'Space complexity measures memory usage as input grows. The chart shows how each complexity scales.',
        'La complejidad espacial mide el uso de memoria conforme crece la entrada. El gráfico muestra cómo escala cada complejidad.',
      ),
      codeLine: 1,
      variables: { metric: 'memory' },
    })

    steps.push({
      concept: {
        type: 'bigO',
        curves: makeSpaceCurves(['O(1)'], 'O(1)'),
        maxN: 10,
        yLabel: 'memory',
      },
      description: d(
        locale,
        'O(1) space: constant memory. Just a few variables regardless of input size. Example: swapping two elements.',
        'O(1) espacio: memoria constante. Solo unas variables sin importar el tamaño. Ejemplo: intercambiar dos elementos.',
      ),
      codeLine: 2,
      variables: { complexity: 'O(1)', example: 'swap, in-place sort' },
    })

    steps.push({
      concept: {
        type: 'bigO',
        curves: makeSpaceCurves(['O(1)', 'O(log n)'], 'O(log n)'),
        maxN: 10,
        yLabel: 'memory',
      },
      description: d(
        locale,
        'O(log n) space: recursive call stack. Each level adds a frame; binary search halves → log n depth.',
        'O(log n) espacio: pila de llamadas recursivas. Cada nivel añade un frame; búsqueda binaria divide → profundidad log n.',
      ),
      codeLine: 9,
      variables: { complexity: 'O(log n)', example: 'recursive binary search' },
    })

    steps.push({
      concept: {
        type: 'bigO',
        curves: makeSpaceCurves(['O(1)', 'O(log n)', 'O(n)'], 'O(n)'),
        maxN: 10,
        yLabel: 'memory',
      },
      description: d(
        locale,
        "O(n) space: a copy of the input. Arrays, hash maps, or Merge Sort's temp arrays all use linear space.",
        'O(n) espacio: una copia de la entrada. Arrays, hash maps, o los arrays temporales de Merge Sort usan espacio lineal.',
      ),
      codeLine: 19,
      variables: { complexity: 'O(n)', example: 'array copy, hash map' },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeSpaceCurves(all, 'O(n²)'), maxN: 10, yLabel: 'memory' },
      description: d(
        locale,
        'O(n²) space: a 2D matrix. DP tables and adjacency matrices use quadratic memory.',
        'O(n²) espacio: una matriz 2D. Tablas de DP y matrices de adyacencia usan memoria cuadrática.',
      ),
      codeLine: 26,
      variables: { complexity: 'O(n²)', example: 'DP table, adjacency matrix' },
    })

    steps.push({
      concept: { type: 'bigO', curves: makeSpaceCurves(all), maxN: 50, yLabel: 'memory' },
      description: d(
        locale,
        'At n=50: O(1)=1, O(n)=50, O(n²)=2500 memory units. Choosing space-efficient algorithms matters!',
        'Con n=50: O(1)=1, O(n)=50, O(n²)=2500 unidades de memoria. ¡Elegir algoritmos eficientes en espacio importa!',
      ),
      codeLine: 1,
      variables: { n: 50, 'O(1)': 1, 'O(n)': 50, 'O(n²)': 2500 },
    })

    return steps
  },
}

// ============================================================
// MEMOIZATION
// ============================================================

export const memoization: Algorithm = {
  id: 'memoization',
  name: 'Memoization',
  category: 'Concepts',
  difficulty: 'intermediate',
  visualization: 'concept',
  code: `// Without memoization — O(2^n) time!
function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}

// With memoization — O(n) time!
function fibMemo(n, memo = {}) {
  if (n in memo) return memo[n]; // cache hit!
  if (n <= 1) return (memo[n] = n);
  memo[n] = fibMemo(n - 1, memo)
           + fibMemo(n - 2, memo);
  return memo[n];
}

// fibMemo(7):
// Only computes each value ONCE
// Then reuses cached results`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []

    const mkEntries = (
      upTo: number,
      computing?: number,
      hits?: number[],
    ): MemoTableState['entries'] => {
      const fibs = [0, 1, 1, 2, 3, 5, 8, 13]
      return Array.from({ length: 8 }, (_, i) => ({
        key: i,
        value: i <= upTo ? fibs[i] : null,
        state: (computing === i
          ? 'computing'
          : hits?.includes(i)
            ? 'hit'
            : i <= upTo
              ? 'cached'
              : 'empty') as any,
      }))
    }

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(-1),
        operation: 'fibonacci with memoization',
      },
      description: d(
        locale,
        'Computing fib(7) with memoization. The table stores results. Without memo: 41 calls. With memo: 13 calls for 8 distinct inputs.',
        'Calculando fib(7) con memoización. La tabla almacena resultados. Sin memo: 41 llamadas. Con memo hay 13 llamadas para 8 entradas distintas.',
      ),
      codeLine: 8,
      variables: { 'without memo': '41 calls (2^n)', 'with memo': '13 calls (linear)' },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(0, 0),
        currentCall: 'fib(0) = 0 (base case)',
        operation: 'base cases',
      },
      description: d(
        locale,
        'fib(0) = 0. Base case, store in cache.',
        'fib(0) = 0. Caso base, guardar en caché.',
      ),
      codeLine: 10,
      variables: { n: 0, result: 0 },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(1, 1),
        currentCall: 'fib(1) = 1 (base case)',
        operation: 'base cases',
      },
      description: d(
        locale,
        'fib(1) = 1. Base case, store in cache.',
        'fib(1) = 1. Caso base, guardar en caché.',
      ),
      codeLine: 10,
      variables: { n: 1, result: 1 },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(2, 2, [0, 1]),
        currentCall: 'fib(2) = fib(1) + fib(0) = 1 + 0 = 1',
      },
      description: d(
        locale,
        'fib(2): needs fib(1) and fib(0). Both cached → HIT! No recomputation.',
        'fib(2): necesita fib(1) y fib(0). ¡Ambos en caché → HIT! Sin recalcular.',
      ),
      codeLine: 11,
      variables: { n: 2, 'fib(1)': '1 ✓ hit', 'fib(0)': '0 ✓ hit', result: 1 },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(3, 3, [2, 1]),
        currentCall: 'fib(3) = fib(2) + fib(1) = 1 + 1 = 2',
      },
      description: d(
        locale,
        'fib(3): fib(2)=1 ✓ cached, fib(1)=1 ✓ cached. Result: 2.',
        'fib(3): fib(2)=1 ✓ en caché, fib(1)=1 ✓ en caché. Resultado: 2.',
      ),
      codeLine: 11,
      variables: { n: 3, result: 2 },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(5, 5, [4, 3]),
        currentCall: 'fib(5) = fib(4) + fib(3) = 3 + 2 = 5',
      },
      description: d(
        locale,
        'fib(4)=3 and fib(5)=5. Each value computed exactly ONCE then cached forever.',
        'fib(4)=3 y fib(5)=5. Cada valor se computa exactamente UNA VEZ y se cachea para siempre.',
      ),
      codeLine: 12,
      variables: { n: 5, result: 5 },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(6, 6, [5, 4]),
        currentCall: 'fib(6) = fib(5) + fib(4) = 5 + 3 = 8',
      },
      description: d(
        locale,
        'fib(6) = 8. Both sub-results are instant cache hits.',
        'fib(6) = 8. Ambos sub-resultados son hits de caché instantáneos.',
      ),
      codeLine: 11,
      variables: { n: 6, result: 8 },
    })

    steps.push({
      concept: {
        type: 'memoTable',
        entries: mkEntries(7, undefined, [6, 5]),
        currentCall: 'fib(7) = fib(6) + fib(5) = 8 + 5 = 13',
      },
      description: d(
        locale,
        'fib(7) = 13. Done! O(n) with memo vs O(2^n) without. 13 calls vs 41, with 8 distinct inputs.',
        'fib(7) = 13. ¡Listo! O(n) con memo vs O(2^n) sin ella. 13 llamadas frente a 41, con 8 entradas distintas.',
      ),
      codeLine: 11,
      variables: { result: 13, 'with memo': 'O(n)', without: 'O(2^n)' },
    })

    return steps
  },
}

// ============================================================
// GREEDY VS DYNAMIC PROGRAMMING
// ============================================================

export const greedyVsDp: Algorithm = {
  id: 'greedy-vs-dp',
  name: 'Greedy vs DP',
  category: 'Concepts',
  difficulty: 'advanced',
  visualization: 'concept',
  code: `// GREEDY: always pick the largest coin first
function greedyCoinChange(coins, amount) {
  coins.sort((a, b) => b - a); // largest first
  const result = [];
  for (const coin of coins) {
    while (amount >= coin) {
      result.push(coin);
      amount -= coin;
    }
  }
  return amount === 0 ? result : null;
}

// DP: find the optimal solution
function dpCoinChange(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  const used = Array(amount + 1).fill(-1);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (coin <= i && dp[i - coin] + 1 < dp[i]) {
        dp[i] = dp[i - coin] + 1;
        used[i] = coin;
      }
    }
  }
  if (dp[amount] === Infinity) return null;
  const result = [];
  let rem = amount;
  while (rem > 0) { result.push(used[rem]); rem -= used[rem]; }
  return result;
}`,

  generateSteps(locale = 'en') {
    const steps: Step[] = []
    const coins = [1, 4, 6]
    const target = 8

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [],
        remaining: target,
        approach: 'greedy',
      },
      description: d(
        locale,
        `Coin Change: make ${target} using coins [${coins.join(', ')}] with fewest coins. Let's try Greedy first.`,
        `Cambio de monedas: formar ${target} con monedas [${coins.join(', ')}] con el mínimo. Probemos Greedy primero.`,
      ),
      codeLine: 2,
      variables: { target, coins: '[1, 4, 6]', approach: 'Greedy' },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [6],
        remaining: 2,
        approach: 'greedy',
        operation: 'Greedy: pick largest (6)',
      },
      description: d(
        locale,
        'Greedy picks the largest coin that fits: 6. Remaining: 8 - 6 = 2.',
        'Greedy elige la moneda más grande que cabe: 6. Restante: 8 - 6 = 2.',
      ),
      codeLine: 7,
      variables: { picked: 6, remaining: 2 },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [6, 1],
        remaining: 1,
        approach: 'greedy',
        operation: 'Greedy: 6,4 too big → pick 1',
      },
      description: d(
        locale,
        'Remaining 2: 6 too big, 4 too big. Pick 1. Remaining: 1.',
        'Restante 2: 6 muy grande, 4 muy grande. Elegir 1. Restante: 1.',
      ),
      codeLine: 7,
      variables: { picked: 1, remaining: 1 },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [6, 1, 1],
        remaining: 0,
        approach: 'greedy',
        operation: 'Greedy done: 6+1+1 = 3 coins',
      },
      description: d(
        locale,
        "Greedy result: [6, 1, 1] = 3 coins. But is this optimal? Let's try DP...",
        'Resultado Greedy: [6, 1, 1] = 3 monedas. ¿Pero es óptimo? Probemos DP...',
      ),
      codeLine: 11,
      variables: { result: '[6, 1, 1]', totalCoins: 3 },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [],
        remaining: target,
        approach: 'dp',
        operation: 'DP: explore ALL combinations',
      },
      description: d(
        locale,
        'DP explores all possibilities. For amount 8, it checks every combination to find the minimum.',
        'DP explora todas las posibilidades. Para monto 8, verifica cada combinación para encontrar el mínimo.',
      ),
      codeLine: 16,
      variables: { approach: 'DP', target: 8 },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [4],
        remaining: 4,
        approach: 'dp',
        operation: 'DP: try coin 4',
      },
      description: d(
        locale,
        'DP considers coin 4: remaining 4. Can use coin 4 again!',
        'DP considera moneda 4: restante 4. ¡Puede usar moneda 4 de nuevo!',
      ),
      codeLine: 21,
      variables: { picked: 4, remaining: 4 },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [4, 4],
        remaining: 0,
        approach: 'dp',
        operation: 'DP optimal: 4+4 = 2 coins ✓',
      },
      description: d(
        locale,
        'DP finds [4, 4] = 2 coins. Optimal! Greedy missed this because it greedily picked 6 first.',
        'DP encuentra [4, 4] = 2 monedas. ¡Óptimo! Greedy no lo encontró porque eligió 6 primero.',
      ),
      codeLine: 22,
      variables: { result: '[4, 4]', totalCoins: 2, optimal: true },
    })

    steps.push({
      concept: {
        type: 'coinChange',
        coins,
        target,
        selected: [],
        remaining: 0,
        approach: 'compare',
        greedyResult: [6, 1, 1],
        dpResult: [4, 4],
        operation: 'Greedy: 3 coins vs DP: 2 coins',
      },
      description: d(
        locale,
        'Greedy (3 coins) vs DP (2 coins). Greedy is fast but not always optimal. DP guarantees the best answer.',
        'Greedy (3 monedas) vs DP (2 monedas). Greedy es rápido pero no siempre óptimo. DP garantiza la mejor respuesta.',
      ),
      codeLine: 1,
      variables: { greedy: '3 coins', dp: '2 coins ✓', lesson: 'Greedy ≠ optimal' },
    })

    return steps
  },
}
