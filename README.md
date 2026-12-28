<div align="center">

# [alg0.dev](https://alg0.dev)

### Visualize, understand and master algorithms

[![Visit alg0.dev](https://img.shields.io/badge/Visit-alg0.dev-000?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTEyIDJ2MjAiLz48cGF0aCBkPSJNMiAxMmgyMCIvPjwvc3ZnPg==&labelColor=000&color=fff)](https://alg0.dev)
[![Leer en español](https://img.shields.io/badge/Español-README__ES.md-000?style=for-the-badge&labelColor=000&color=555)](./README_ES.md)

![alg0.dev — Algorithm Visualizer](https://alg0.dev/og-image.jpg)

**Learn algorithms and data structures interactively.**
Step-by-step visualizations, real-time code highlighting and detailed explanations. All in your browser, no setup needed.

[**Start exploring →**](https://alg0.dev)

</div>

---

## What is alg0.dev

A free, interactive web tool to learn algorithms through animated step-by-step visualizations. Every algorithm includes:

- **Animated visualization** — watch how the data structure transforms at each step
- **Active line highlighting** — code highlights in sync with the animation
- **Variable tracking** — see the state of every variable in real time
- **Contextual explanation** — understand the _why_ behind each operation

## 51 algorithms across 10 categories

<table>
<tr>
<td width="25%" valign="top">

### Sorting

Bubble Sort · Selection Sort · Insertion Sort · Quick Sort · Merge Sort · Heap Sort · Counting Sort · Radix Sort · Shell Sort · Bucket Sort

</td>
<td width="25%" valign="top">

### Data Structures

Stack · Queue · Linked List · Hash Table · Binary Search Tree · Heap · Trie · LRU Cache

</td>
<td width="25%" valign="top">

### Graphs

Adjacency Matrix · BFS · DFS · Dijkstra · Prim · Topological Sort

</td>
<td width="25%" valign="top">

### Searching

Binary Search · Linear Search · Jump Search · Interpolation Search

</td>
</tr>
<tr>
<td width="25%" valign="top">

### Dynamic Programming

Fibonacci · 0/1 Knapsack · LCS (Longest Common Subsequence) · Coin Change

</td>
<td width="25%" valign="top">

### Backtracking

N-Queens · Sudoku Solver · Maze Pathfinding

</td>
<td width="25%" valign="top">

### Divide & Conquer

Tower of Hanoi · Binary Exponentiation

</td>
<td width="25%" valign="top">

### Concepts

Big O · Recursion · Two Pointers · Sliding Window · Prefix Sum Array · Memoization · Greedy vs DP · Space Complexity

</td>
</tr>
</table>

### Math

Euclidean Algorithm · Sieve of Eratosthenes

### Compression

Run-Length Encoding · LZ77 · LZW · Huffman Coding · DEFLATE · Brotli

## Checking the examples

Run `bun run check:algorithms` with Bun installed to check both locales, the five code listings and the JavaScript examples against their visualizations. Run `bun run build && node scripts/check-site.mjs` to validate the generated pages.

## Keyboard shortcuts

|   Key   | Action          |
| :-----: | :-------------- |
| `Space` | Play / Pause    |
|   `→`   | Next step       |
|   `←`   | Previous step   |
|   `C`   | Code tab        |
|   `E`   | Explanation tab |

Plus: speed control (5 levels), skip to start/end, and resizable panels.

## Features

- **Interactive** — step through execution, adjust speed, go forward and backward
- **Bilingual** — available in English and Spanish
- **Responsive** — works on mobile, tablet and desktop
- **Accessible** — keyboard navigation, screen reader support, respects `prefers-reduced-motion`
- **Code viewer** — follow highlighted lines in JavaScript, Python, Java, C++ and Rust
- **No sign-up** — open your browser and start learning

## Stack

Built with [Astro](https://astro.build) + plain JS + [Tailwind CSS](https://tailwindcss.com) + [Shiki](https://shiki.style/).

## License

MIT — created by [@midudev](https://twitter.com/midudev)
