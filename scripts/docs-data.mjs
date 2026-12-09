export const algorithms = [
  {
    id: "bubble",
    name: "Bubble Sort",
    category: "Exchange",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: true },
    pseudocode: [
      "for i ← 0 to n−2",
      "  swapped ← false",
      "  for j ← 0 to n−i−2",
      "    if a[j] > a[j+1] then swap",
      "  if not swapped then break",
      "return a",
    ],
    en: {
      summary: "The approachable exchange sort: repeatedly swap adjacent out-of-order values.",
      tagline: "Small inputs, teaching moments and almost-sorted arrays.",
      paragraphs: [
        "Bubble Sort compares neighbouring values and swaps them when they are out of order. After each pass, the largest remaining value has bubbled to the end, so the next pass can stop earlier. If a full pass performs no swaps, the array is already sorted and the algorithm exits early.",
        "Its simple frame model makes it ideal for learning how comparisons, swaps and sorted regions relate. It is not a good default for production data because the average and worst case are quadratic.",
      ],
      useCases: [
        "Introducing invariants and loop bounds in a classroom.",
        "Tiny arrays where readability matters more than asymptotics.",
        "Detecting that a nearly sorted array needs no work.",
      ],
      pitfalls: [
        "Do not use it for large datasets: O(n²) comparisons dominate.",
        "The early-exit optimization only helps when the input is already sorted or nearly sorted.",
      ],
    },
    es: {
      summary: "El ordenamiento por intercambio más directo: compara vecinos y los intercambia.",
      tagline: "Entradas pequeñas, clases y arrays casi ordenados.",
      paragraphs: [
        "Bubble Sort compara valores vecinos y los intercambia cuando están desordenados. Después de cada pasada, el mayor valor restante ha subido hasta el final, así que la siguiente pasada puede terminar antes. Si una pasada completa no hace intercambios, el array ya está ordenado y el algoritmo termina.",
        "Su modelo de fotogramas es muy claro para aprender cómo se relacionan comparaciones, intercambios y regiones ordenadas. No es una buena opción por defecto para datos de producción porque el caso medio y el peor son cuadráticos.",
      ],
      useCases: [
        "Presentar invariantes y límites de bucles en clase.",
        "Arrays diminutos donde la legibilidad importa más que la asíntota.",
        "Detectar que un array casi ordenado no necesita trabajo.",
      ],
      pitfalls: [
        "No lo uses con datos grandes: las comparaciones O(n²) dominan.",
        "La salida temprana solo ayuda si la entrada ya está ordenada o casi ordenada.",
      ],
    },
  },
  {
    id: "selection",
    name: "Selection Sort",
    category: "Selection",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: false },
    pseudocode: [
      "for i ← 0 to n−2",
      "  min ← i",
      "  for j ← i+1 to n−1",
      "    if a[j] < a[min] then min ← j",
      "  swap a[i], a[min]",
      "return a",
    ],
    en: {
      summary: "Find the minimum of the unsorted suffix and place it at the front.",
      tagline: "A predictable number of writes and a clear sorted prefix.",
      paragraphs: [
        "Selection Sort scans the unsorted suffix for its minimum, then swaps that minimum into the next sorted position. Every pass grows the sorted prefix by one. Unlike Bubble Sort, it does not exit early: even an already sorted array still performs every scan.",
        "The main appeal is its low number of swaps. It performs at most n−1 swaps, which can matter when writes are expensive, but it is not stable and remains quadratic in comparisons.",
      ],
      useCases: [
        "Situations where writes are much more expensive than reads.",
        "Teaching the difference between comparison count and swap count.",
        "Small arrays with strict memory limits.",
      ],
      pitfalls: ["Not stable: equal values can be reordered.", "The best case is still O(n²)."],
    },
    es: {
      summary: "Busca el mínimo del sufijo sin ordenar y lo coloca al principio.",
      tagline: "Un número predecible de escrituras y un prefijo ordenado claro.",
      paragraphs: [
        "Selection Sort recorre el sufijo sin ordenar buscando su mínimo y lo intercambia con la siguiente posición ordenada. Cada pasada agranda el prefijo ordenado. A diferencia de Bubble Sort, no termina antes: incluso un array ya ordenado hace todos los recorridos.",
        "Su principal atractivo es el bajo número de intercambios: como máximo n−1. Puede importar cuando escribir es caro, pero no es estable y sigue siendo cuadrático en comparaciones.",
      ],
      useCases: [
        "Casos donde escribir es mucho más caro que leer.",
        "Enseñar la diferencia entre número de comparaciones e intercambios.",
        "Arrays pequeños con límites estrictos de memoria.",
      ],
      pitfalls: [
        "No es estable: los valores iguales pueden reordenarse.",
        "El mejor caso sigue siendo O(n²).",
      ],
    },
  },
  {
    id: "insertion",
    name: "Insertion Sort",
    category: "Insertion",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: true },
    pseudocode: [
      "for i ← 1 to n−1",
      "  j ← i",
      "  while j > 0 and a[j−1] > a[j]",
      "    swap a[j−1], a[j]",
      "    j ← j−1",
      "return a",
    ],
    en: {
      summary: "Build a sorted prefix by inserting each new value into place.",
      tagline: "The practical choice for small or nearly sorted inputs.",
      paragraphs: [
        "Insertion Sort keeps a sorted prefix and inserts the next value into its correct place by shifting larger values right. In this visualizer the shift is modelled with adjacent swaps so every frame remains a valid permutation.",
        "It is adaptive: nearly sorted data requires very few shifts. That makes it a common base case inside hybrid algorithms and a strong choice for tiny arrays.",
      ],
      useCases: [
        "Small arrays and nearly sorted data.",
        "A base case for divide-and-conquer sorting.",
        "Online sorting when values arrive one at a time.",
      ],
      pitfalls: [
        "Quadratic when the input is reversed.",
        "Many small swaps can be slower than one block move in low-level code.",
      ],
    },
    es: {
      summary: "Construye un prefijo ordenado insertando cada nuevo valor en su sitio.",
      tagline: "La opción práctica para entradas pequeñas o casi ordenadas.",
      paragraphs: [
        "Insertion Sort mantiene un prefijo ordenado e inserta el siguiente valor en su lugar desplazando los mayores hacia la derecha. En este visualizador el desplazamiento se modela con intercambios adyacentes para que cada fotograma siga siendo una permutación válida.",
        "Es adaptativo: los datos casi ordenados necesitan muy pocos desplazamientos. Por eso se usa como caso base en algoritmos híbridos y para arrays diminutos.",
      ],
      useCases: [
        "Arrays pequeños y datos casi ordenados.",
        "Caso base de un ordenamiento divide y vencerás.",
        "Ordenamiento en línea cuando los valores llegan de uno en uno.",
      ],
      pitfalls: [
        "Es cuadrático cuando la entrada está invertida.",
        "Muchos intercambios pequeños pueden ser más lentos que un movimiento de bloque.",
      ],
    },
  },
  {
    id: "merge",
    name: "Merge Sort",
    category: "Divide and conquer",
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)",
      stable: true,
    },
    pseudocode: [
      "sort(lo, hi)",
      "  if lo ≥ hi: return",
      "  mid ← ⌊(lo+hi)/2⌋",
      "  sort(lo, mid)",
      "  sort(mid+1, hi)",
      "  merge the two sorted halves",
      "return a",
    ],
    en: {
      summary: "Split, sort and merge: predictable O(n log n) with a stable result.",
      tagline: "Large datasets, linked structures and stable ordering.",
      paragraphs: [
        "Merge Sort divides the array in half, sorts each half recursively and merges the two sorted runs. The merge is the key step: it repeatedly takes the smaller front value from either half until both runs are consumed.",
        "The recursion tree has log n levels and each level does linear work, giving O(n log n) in every case. The trade-off is O(n) auxiliary memory. The visualizer commits each merged block atomically so intermediate frames never duplicate or lose bars.",
      ],
      useCases: [
        "Large datasets with a strict worst-case guarantee.",
        "Stable sorting where equal elements must keep their order.",
        "External sorting and linked-list sorting.",
      ],
      pitfalls: [
        "The auxiliary array adds O(n) memory.",
        "Small arrays have recursion overhead; hybrid sorts switch to insertion sort.",
      ],
    },
    es: {
      summary: "Divide, ordena y mezcla: O(n log n) predecible y resultado estable.",
      tagline: "Conjuntos grandes, estructuras enlazadas y orden estable.",
      paragraphs: [
        "Merge Sort divide el array por la mitad, ordena cada mitad de forma recursiva y mezcla las dos mitades ordenadas. La mezcla es la clave: toma repetidamente el menor valor del frente de cada mitad hasta consumir ambas.",
        "El árbol de recursión tiene log n niveles y cada nivel hace trabajo lineal, así que el coste es O(n log n) en todos los casos. El precio es O(n) de memoria auxiliar. El visualizador confirma cada bloque mezclado de forma atómica para no duplicar ni perder barras.",
      ],
      useCases: [
        "Conjuntos grandes con garantía de peor caso.",
        "Ordenamiento estable cuando los iguales deben conservar su orden.",
        "Ordenamiento externo y de listas enlazadas.",
      ],
      pitfalls: [
        "El array auxiliar añade O(n) de memoria.",
        "En arrays pequeños la recursión pesa; los híbridos usan insertion sort.",
      ],
    },
  },
  {
    id: "quick",
    name: "Quick Sort",
    category: "Divide and conquer",
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n²)",
      space: "O(log n)",
      stable: false,
    },
    pseudocode: [
      "sort(lo, hi)",
      "  if lo ≥ hi: return",
      "  pivot ← a[hi]; i ← lo",
      "  for j ← lo to hi−1",
      "    if a[j] < pivot then swap a[i], a[j]; i ← i+1",
      "  swap a[i], a[hi]",
      "  sort(lo, i−1)",
      "  sort(i+1, hi)",
      "return a",
    ],
    en: {
      summary: "Partition around a pivot and recurse on the two sides.",
      tagline: "Fast in practice, cache-friendly and the basis of many libraries.",
      paragraphs: [
        "Quick Sort chooses a pivot, partitions the array so smaller values move left and larger values move right, then recurses on both sides. This visualizer uses the Lomuto partition with the last element as pivot.",
        "The average case is O(n log n) with excellent constants and in-place partitioning. The worst case is O(n²), which happens when the pivot is consistently extreme; production implementations use randomized or median pivots.",
      ],
      useCases: [
        "General-purpose in-memory sorting.",
        "Performance-sensitive workloads with random pivots.",
        "Teaching partitioning and recursion depth.",
      ],
      pitfalls: [
        "The naive last-element pivot degrades on sorted or reversed data.",
        "Not stable, and worst-case recursion can be deep without randomization.",
      ],
    },
    es: {
      summary: "Particiona alrededor de un pivote y recurre en los dos lados.",
      tagline: "Rápido en la práctica, amigable con la caché y base de muchas librerías.",
      paragraphs: [
        "Quick Sort elige un pivote, particiona el array para mover los menores a la izquierda y los mayores a la derecha, y recurre en ambos lados. Este visualizador usa la partición de Lomuto con el último elemento como pivote.",
        "El caso medio es O(n log n) con constantes excelentes y partición in situ. El peor caso es O(n²), que ocurre cuando el pivote es siempre extremo; las implementaciones de producción usan pivotes aleatorios o medianas.",
      ],
      useCases: [
        "Ordenamiento general en memoria.",
        "Cargas sensibles al rendimiento con pivotes aleatorios.",
        "Enseñar partición y profundidad de recursión.",
      ],
      pitfalls: [
        "El pivote ingenuo del último elemento empeora con datos ordenados o invertidos.",
        "No es estable y la recursión puede ser profunda sin aleatorización.",
      ],
    },
  },
  {
    id: "heap",
    name: "Heap Sort",
    category: "Selection",
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(1)",
      stable: false,
    },
    pseudocode: [
      "build max-heap",
      "  for i ← ⌊n/2⌋−1 down to 0: siftDown(i, n)",
      "for end ← n−1 down to 1",
      "  swap a[0], a[end]",
      "  siftDown(0, end)",
      "return a",
    ],
    en: {
      summary: "Use a binary heap to repeatedly extract the maximum in place.",
      tagline: "Worst-case O(n log n) with O(1) extra memory.",
      paragraphs: [
        "Heap Sort first builds a max-heap, then repeatedly swaps the root with the last unsorted element and sifts the new root down. The heap property guarantees that the root is always the largest remaining value.",
        "It combines a strong worst-case bound with in-place operation, but it is not stable and has less predictable cache behaviour than Quick Sort.",
      ],
      useCases: [
        "Systems that need O(n log n) worst-case and O(1) memory.",
        "Priority-queue style extraction problems.",
        "Teaching array-backed binary trees.",
      ],
      pitfalls: ["Not stable.", "Poor cache locality compared with Quick Sort on modern CPUs."],
    },
    es: {
      summary: "Usa un montículo binario para extraer el máximo repetidamente in situ.",
      tagline: "Peor caso O(n log n) con O(1) de memoria extra.",
      paragraphs: [
        "Heap Sort primero construye un max-heap, después intercambia repetidamente la raíz con el último elemento sin ordenar y hunde la nueva raíz. La propiedad del montículo garantiza que la raíz sea siempre el mayor valor restante.",
        "Combina una cota de peor caso fuerte con operación in situ, pero no es estable y tiene peor localidad de caché que Quick Sort.",
      ],
      useCases: [
        "Sistemas que necesitan O(n log n) en el peor caso y O(1) de memoria.",
        "Problemas de extracción con colas de prioridad.",
        "Enseñar árboles binarios representados en arrays.",
      ],
      pitfalls: ["No es estable.", "Peor localidad de caché que Quick Sort en CPUs modernas."],
    },
  },
  {
    id: "gnome",
    name: "Gnome Sort",
    category: "Exchange (plugin)",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: true },
    pseudocode: [
      "i ← 1",
      "while i < n",
      "  if i = 0 or a[i−1] ≤ a[i]",
      "    i ← i+1",
      "  else",
      "    swap a[i−1], a[i]",
      "    i ← i−1",
      "return a",
    ],
    en: {
      summary: "An exchange sort that walks forward, and steps back after every swap.",
      tagline: "A compact plugin example and a gentle introduction to adaptive sorting.",
      paragraphs: [
        "Gnome Sort compares the current value with its predecessor. If they are in order it advances; otherwise it swaps and steps back. It behaves like Insertion Sort implemented with adjacent swaps, without a separate inner loop.",
        "This algorithm ships as a separate plugin file in the repository. It demonstrates how a contributor can add a generator, pseudocode and complexity metadata without changing the core engine.",
      ],
      useCases: [
        "Learning how plugins extend AlgoViz.",
        "Showing why adaptive sorts slow down on reversed input.",
        "A compact algorithm for tracing invariants.",
      ],
      pitfalls: [
        "Quadratic on average and worst case.",
        "Many swaps make it slower than Insertion Sort in practice.",
      ],
    },
    es: {
      summary: "Un ordenamiento por intercambio que avanza y retrocede tras cada intercambio.",
      tagline: "Un ejemplo compacto de plugin y una introducción al ordenamiento adaptativo.",
      paragraphs: [
        "Gnome Sort compara el valor actual con el anterior. Si están en orden avanza; si no, intercambia y retrocede. Se comporta como Insertion Sort implementado con intercambios adyacentes, sin un bucle interno separado.",
        "Este algoritmo se incluye como un archivo plugin independiente. Demuestra cómo una persona puede añadir un generador, pseudocódigo y metadatos de complejidad sin tocar el motor principal.",
      ],
      useCases: [
        "Aprender cómo los plugins extienden AlgoViz.",
        "Mostrar por qué los adaptativos se frenan con entrada invertida.",
        "Un algoritmo compacto para seguir invariantes.",
      ],
      pitfalls: [
        "Es cuadrático en el caso medio y peor.",
        "Muchos intercambios lo hacen más lento que Insertion Sort en la práctica.",
      ],
    },
  },
];
