import type { Locale } from '@i18n/translations'

// Standalone summaries for search results, social previews and the machine-readable catalog.
export const summaries: Record<string, Record<Locale, string>> = {
  'big-o-notation': {
    en: 'Compare Big O growth curves from O(1) to O(n²). See how doubling the input affects the number of operations in each algorithm.',
    es: 'Compara las curvas de la notación Big O, de O(1) a O(n²). Observa cómo cambia el número de operaciones al duplicar el tamaño de la entrada.',
  },
  recursion: {
    en: 'Trace a recursive factorial function. Watch each call enter the stack, reach the base case and return its result to the previous call.',
    es: 'Sigue el cálculo recursivo del factorial. Observa cómo crece la pila de llamadas hasta el caso base y cómo se resuelve cada multiplicación.',
  },
  'two-pointers': {
    en: 'Find two numbers that add up to a target in a sorted array. Step through each comparison to see which pointer moves and why.',
    es: 'Usa dos punteros para encontrar dos números que sumen un valor concreto en un array ordenado. Descubre qué puntero mover en cada paso.',
  },
  'sliding-window': {
    en: 'Find the longest substring without repeated characters. Watch the sliding window expand and shrink as it encounters duplicates.',
    es: 'Encuentra la subcadena más larga sin caracteres repetidos. Sigue cómo se amplía y se reduce la ventana deslizante al encontrar duplicados.',
  },
  'prefix-sum-array': {
    en: 'Build a prefix sum array step by step and see how a single subtraction answers a range sum query in constant time.',
    es: 'Construye un array de sumas acumuladas y descubre cómo calcular la suma de cualquier intervalo en tiempo constante con una resta.',
  },
  'space-complexity': {
    en: 'Explore space complexity with interactive examples. Compare how much extra memory different algorithms need as the input grows.',
    es: 'Explora la complejidad espacial con ejemplos interactivos. Compara cuánta memoria extra necesita cada algoritmo al aumentar el tamaño de la entrada.',
  },
  memoization: {
    en: 'Compare two recursive Fibonacci implementations. See which calls repeat and how memoization reuses results stored in a cache.',
    es: 'Compara dos versiones recursivas de Fibonacci. Observa qué llamadas se repiten y cómo la memoización aprovecha los resultados guardados en caché.',
  },
  'greedy-vs-dp': {
    en: 'Can choosing the largest coin give the wrong answer? Compare a greedy algorithm with dynamic programming for coins worth 1, 4 and 6.',
    es: '¿Conviene elegir siempre la moneda más grande? Compara un algoritmo voraz y la programación dinámica al dar cambio con monedas de 1, 4 y 6.',
  },
  stack: {
    en: 'Watch push and pop change the top of a stack. Follow the values in order to see why the last element added is the first one out.',
    es: 'Observa cómo push y pop cambian la cima de una pila. Sigue los valores paso a paso para entender por qué el último en entrar es el primero en salir.',
  },
  queue: {
    en: 'See how a FIFO queue works. Follow each enqueue and dequeue operation as elements enter at the back and leave from the front.',
    es: 'Visualiza una cola FIFO paso a paso. Sigue cada operación de inserción y extracción para entender por qué el primer elemento en entrar sale primero.',
  },
  'linked-list': {
    en: 'Follow the links between nodes in a singly linked list. See how each pointer connects a stored value to the next node.',
    es: 'Recorre una lista enlazada y observa cómo se conectan sus nodos. Sigue los cambios de cada puntero junto al código de la implementación.',
  },
  'hash-table': {
    en: 'Step through a hash table example. Watch the hash function assign keys to buckets and see what happens when two keys collide.',
    es: 'Explora una tabla hash paso a paso. Observa cómo se asigna una posición a cada clave y qué ocurre cuando dos claves coinciden en la misma.',
  },
  'binary-search-tree': {
    en: 'Build a binary search tree (BST) one node at a time. Follow the comparisons that decide whether a new value goes left or right.',
    es: 'Construye un árbol binario de búsqueda (BST) nodo a nodo. Sigue las comparaciones que determinan si cada valor va a la izquierda o a la derecha.',
  },
  heap: {
    en: 'Explore a min-heap as a tree and an array. Follow the swaps that keep the smallest value at the root after each operation.',
    es: 'Visualiza un montículo mínimo como árbol y como array. Sigue los intercambios que mantienen el menor valor en la raíz tras cada operación.',
  },
  trie: {
    en: 'Watch words with common prefixes share nodes in a trie. Follow each character from the root to see how prefix search works.',
    es: 'Descubre cómo un trie almacena palabras que comparten prefijos. Sigue cada carácter desde la raíz para entender la búsqueda por prefijo.',
  },
  'lru-cache': {
    en: 'See how an LRU cache tracks recent lookups and decides which entry to evict. Follow the hash table and linked list through each operation.',
    es: 'Sigue la tabla hash y la lista enlazada de una caché LRU. Descubre qué entrada se elimina cuando la caché se llena y cómo influye cada consulta.',
  },
  'bubble-sort': {
    en: 'Watch Bubble Sort compare adjacent values and swap them when out of order. See why each pass places the largest remaining value in its final position.',
    es: 'Visualiza el ordenamiento de burbuja (Bubble Sort). Sigue las comparaciones entre vecinos y descubre por qué cada pasada coloca un máximo en su sitio.',
  },
  'selection-sort': {
    en: 'Trace Selection Sort as it searches for the smallest remaining value and swaps it into place. Follow each pass alongside the source code.',
    es: 'Sigue el ordenamiento por selección (Selection Sort). Observa cómo busca el mínimo en cada pasada y lo coloca en la siguiente posición libre.',
  },
  'insertion-sort': {
    en: 'Watch Insertion Sort grow a sorted sequence one value at a time. See which elements shift to make room for the next insertion.',
    es: 'Visualiza el ordenamiento por inserción (Insertion Sort). Observa qué valores se desplazan para insertar cada elemento en la parte ya ordenada.',
  },
  'quick-sort': {
    en: 'Step through Quick Sort. Follow the pivot, see how partitioning separates smaller and larger values and trace the recursive calls.',
    es: 'Explora Quick Sort paso a paso. Sigue el pivote, observa cómo se reparten los valores en cada partición y recorre las llamadas recursivas.',
  },
  'merge-sort': {
    en: 'See how Merge Sort divides an array into halves and merges sorted runs. Follow every comparison in this interactive sorting example.',
    es: 'Sigue el ordenamiento por mezcla (Merge Sort). Observa cómo se divide el array en mitades y cómo se combinan los elementos en orden.',
  },
  'heap-sort': {
    en: 'Follow Heap Sort as it builds a max-heap and repeatedly moves the largest value to the end of the array. Step through the code and swaps.',
    es: 'Sigue Heap Sort paso a paso. Observa cómo se construye un montículo máximo y cómo cada extracción coloca el mayor valor al final del array.',
  },
  'counting-sort': {
    en: 'Learn how Counting Sort orders integers without comparing pairs. Follow the frequency counts and see how they determine output positions.',
    es: 'Descubre cómo Counting Sort ordena enteros sin comparar pares. Observa cómo se cuentan las frecuencias y se calcula la posición de cada número.',
  },
  'radix-sort': {
    en: 'Watch Radix Sort order numbers one digit at a time. Start with the units and see why each pass must preserve the order of equal digits.',
    es: 'Visualiza Radix Sort dígito a dígito, empezando por las unidades. Descubre por qué cada pasada debe conservar el orden de los dígitos iguales.',
  },
  'shell-sort': {
    en: 'See how Shell Sort compares distant elements before finishing with adjacent values. Follow the gaps as they shrink with each pass.',
    es: 'Observa cómo Shell Sort compara elementos lejanos y reduce la distancia en cada pasada hasta terminar con los elementos vecinos.',
  },
  'bucket-sort': {
    en: 'Follow Bucket Sort as it distributes values into buckets, sorts each bucket and joins the results into one ordered array.',
    es: 'Sigue el ordenamiento por cubetas (Bucket Sort). Descubre cómo se distribuyen los valores, se ordena cada grupo y se reúne el resultado.',
  },
  'binary-search': {
    en: 'Trace binary search in a sorted array. Compare the target with the middle value and see how each step rules out half the remaining range.',
    es: 'Visualiza la búsqueda binaria (Binary Search) en un array ordenado. Compara el objetivo con el valor central y descarta la mitad en cada paso.',
  },
  'linear-search': {
    en: 'Trace linear search one element at a time. See which comparisons are needed to find a target without sorting the array first.',
    es: 'Sigue la búsqueda lineal (Linear Search) elemento a elemento. Observa cuántas comparaciones hacen falta para encontrar un valor sin ordenar el array.',
  },
  'jump-search': {
    en: 'Step through Jump Search on a sorted array. Watch the search skip entire blocks before scanning the block that could contain the target.',
    es: 'Explora la búsqueda por saltos (Jump Search). Observa cómo se descartan bloques del array ordenado antes de recorrer el bloque candidato.',
  },
  'interpolation-search': {
    en: 'See how interpolation search estimates a target position from the values at both ends of a sorted array. Trace each probe in the code.',
    es: 'Visualiza la búsqueda por interpolación. Sigue el cálculo que estima la posición del objetivo a partir de los extremos de un array ordenado.',
  },
  bfs: {
    en: 'Explore breadth-first search (BFS) one level at a time. Watch the queue change as a graph traversal discovers and visits each node.',
    es: 'Recorre un grafo por niveles con la búsqueda en anchura (BFS). Sigue la cola para ver en qué orden se descubren y visitan los nodos.',
  },
  dfs: {
    en: 'Step through depth-first search (DFS) on a graph. Watch the traversal follow one branch and backtrack to find unvisited nodes.',
    es: 'Visualiza la búsqueda en profundidad (DFS) en un grafo. Sigue cada rama y observa cuándo retrocede el recorrido para encontrar nodos sin visitar.',
  },
  dijkstra: {
    en: 'Watch Dijkstra’s algorithm find shortest paths in a graph with nonnegative weights. Follow each update to the distance table.',
    es: 'Visualiza cómo el algoritmo de Dijkstra encuentra caminos mínimos en un grafo con pesos no negativos. Sigue cada cambio en la tabla de distancias.',
  },
  prim: {
    en: 'Grow a minimum spanning tree with Prim’s algorithm. See which edge connects the next vertex at the lowest cost in a weighted graph.',
    es: 'Construye un árbol de expansión mínima con el algoritmo de Prim. Observa qué arista permite conectar el siguiente vértice con el menor coste.',
  },
  'topological-sort': {
    en: 'Trace Kahn’s algorithm for topological sorting. Follow the queue and incoming edge counts as each task becomes ready to run.',
    es: 'Visualiza el ordenamiento topológico con el algoritmo de Kahn. Sigue la cola y el número de aristas entrantes para resolver las dependencias.',
  },
  'fibonacci-dp': {
    en: 'Compute Fibonacci numbers with dynamic programming. Follow the table as each new entry uses the two previous results.',
    es: 'Calcula la sucesión de Fibonacci con programación dinámica. Sigue la tabla para ver cómo se obtiene cada número a partir de los dos anteriores.',
  },
  knapsack: {
    en: 'Solve the 0/1 knapsack problem with dynamic programming. Compare the value of taking or leaving each item at different weight limits.',
    es: 'Resuelve el problema de la mochila 0/1 con programación dinámica. Compara cuánto valor aporta incluir o descartar cada objeto según la capacidad.',
  },
  lcs: {
    en: 'Find the longest common subsequence (LCS) of two strings. See how character matches and earlier results fill the dynamic programming table.',
    es: 'Encuentra la subsecuencia común más larga (LCS) de dos cadenas. Observa cómo se completa la tabla de programación dinámica carácter a carácter.',
  },
  'n-queens': {
    en: 'Solve the N-Queens puzzle with backtracking. Watch queens move across the board as the algorithm detects conflicts and tries new positions.',
    es: 'Resuelve el problema de las N reinas con backtracking. Sigue las posiciones que se descartan cuando dos reinas se amenazan en el tablero.',
  },
  'sudoku-solver': {
    en: 'Watch a Sudoku solver use backtracking on a 4×4 grid. See how it tests digits against each row, column and box and undoes failed choices.',
    es: 'Sigue la resolución de un sudoku de 4×4 con backtracking. Observa cómo se comprueba cada fila, columna y bloque y cuándo se deshace una elección.',
  },
  'maze-pathfinding': {
    en: 'Find a shortest path through a maze with breadth-first search. Watch the search spread across open cells while avoiding walls.',
    es: 'Encuentra un camino mínimo en un laberinto con búsqueda en anchura (BFS). Observa cómo avanza el recorrido por las celdas libres hasta la salida.',
  },
  'tower-of-hanoi': {
    en: 'Follow each move in the Tower of Hanoi puzzle. See how recursion moves a stack of disks while keeping larger disks below smaller ones.',
    es: 'Sigue cada movimiento de la Torre de Hanoi. Descubre cómo la recursión traslada la pila sin colocar un disco grande sobre uno pequeño.',
  },
  'binary-exponentiation': {
    en: 'Trace binary exponentiation step by step. See how squaring the base and halving the exponent computes a power in logarithmic time.',
    es: 'Sigue la exponenciación binaria paso a paso. Descubre cómo calcular una potencia en tiempo logarítmico elevando la base al cuadrado en cada iteración.',
  },
  euclidean: {
    en: 'Find the greatest common divisor (GCD) with the Euclidean algorithm. Follow the remainders until the last nonzero divisor gives the answer.',
    es: 'Calcula el máximo común divisor (MCD) con el algoritmo de Euclides. Sigue los restos de las divisiones hasta encontrar el último divisor no nulo.',
  },
  'sieve-of-eratosthenes': {
    en: 'Find prime numbers with the Sieve of Eratosthenes. Watch multiples get crossed off the grid as each new prime is discovered.',
    es: 'Descubre los números primos con la criba de Eratóstenes. Observa cómo se van tachando los múltiplos de cada primo en la cuadrícula.',
  },
  'run-length-encoding': {
    en: 'Trace run-length encoding (RLE) on a string. Watch repeated characters turn into pairs containing a symbol and its repetition count.',
    es: 'Visualiza la compresión RLE paso a paso. Sigue cómo cada secuencia de caracteres iguales se convierte en un símbolo y su número de repeticiones.',
  },
  lz77: {
    en: 'Explore LZ77 compression with a sliding window. See how repeated text becomes a reference to an earlier match using distance and length.',
    es: 'Explora la compresión LZ77 con una ventana deslizante. Observa cómo se sustituye el texto repetido por una referencia con distancia y longitud.',
  },
  lzw: {
    en: 'See how LZW compression builds a dictionary as it reads a string. Follow the new entries and the codes that replace repeated sequences.',
    es: 'Descubre cómo la compresión LZW construye un diccionario al leer una cadena. Sigue las nuevas entradas y los códigos que sustituyen secuencias.',
  },
  'huffman-coding': {
    en: 'Build a Huffman tree from character frequencies. Follow each merge and see how paths through the tree become binary codes.',
    es: 'Construye un árbol de Huffman a partir de las frecuencias de los caracteres. Sigue cada unión y descubre cómo se obtienen los códigos binarios.',
  },
  deflate: {
    en: 'Explore DEFLATE, the compression algorithm used by gzip. Follow the sequence of LZ77 matches and Huffman coding in an interactive example.',
    es: 'Explora DEFLATE, el algoritmo de compresión que usa gzip. Sigue las coincidencias de LZ77 y la codificación de Huffman en un ejemplo interactivo.',
  },
  brotli: {
    en: 'Explore Brotli compression step by step. See how repeated text and a built-in dictionary help reduce the size of web content.',
    es: 'Explora la compresión Brotli paso a paso. Observa cómo las repeticiones y un diccionario integrado ayudan a reducir el tamaño del contenido web.',
  },
}
