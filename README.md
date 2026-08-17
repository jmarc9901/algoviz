# ⚡ AlgoViz — Visualizador de Algoritmos de Ordenamiento

Visualizador interactivo **paso a paso** de algoritmos de ordenamiento,
escrito en **HTML/CSS/JavaScript puro** (cero dependencias, 100 % offline).
Abre `index.html` en cualquier navegador y funciona.

> Del catálogo: *"AlgoViz — Visualizador interactivo de algoritmos de
> ordenamiento… Permite ver paso a paso la ejecución y comparar rendimiento."*

## Capturas

![AlgoViz escritorio](screenshot.png) | ![AlgoViz móvil](screenshot-mobile.png)
:---:|:---:
Escritorio | Móvil (390 px)

## Características

- 🎞️ **Animación paso a paso** con reproducir/pausar y avance manual
- 🧮 **6 algoritmos**: Bubble, Selection, Insertion, Merge, Quick (Lomuto) y Heap
- 📊 **Benchmark integrado**: ejecuta todos los algoritmos sobre los mismos
  datos y compara comparaciones, intercambios, escrituras, operaciones totales
  y tiempo real
- 🎲 **5 patrones de datos**: aleatorios, casi ordenados, invertidos, pocos
  valores y ya ordenados (clave para ver el peor caso de Quick Sort)
- 🎚️ Tamaño del array (8–120) y velocidad ajustables
- ✏️ **Edición manual**: arrastra cualquier barra hacia arriba/abajo para
  cambiar su valor; el array se regenera al instante
- 🔄 Cambiar tamaño, algoritmo o patrón **regenera el array en vivo** (sin
  pulsar Generar)
- 📱 **Responsive**: se adapta a móvil y tablet (controles apilados, tabla del
  benchmark con scroll horizontal, barras más compactas)
- 🎨 Resaltado por tipo de operación: comparación, intercambio, escritura,
  pivote y región ordenada

## Uso

```bash
# Opción A: simplemente abre el archivo
start index.html            # Windows
open index.html             # macOS

# Opción B: sirvelo localmente (opcional)
python -m http.server 8000  # y visita http://localhost:8000
```

1. Elige algoritmo, tamaño y patrón de datos (el array se regenera al
   instante).
2. Pulsa **Generar** y luego **Reproducir**, o avanza manualmente con
   **Paso a paso**.
3. **Arrastra una barra** para editar ese valor a mano y ver cómo responde
   el algoritmo.
4. Pulsa **Comparar algoritmos** para ver el benchmark.

## Arquitectura

- **Generadores por algoritmo**: cada algoritmo es una *generator function*
  que produce *frames* (instantánea del array + resaltados). Nunca toca el DOM.
- **Animador**: consume los frames y solo renderiza barras + contadores.
- **Edición por arrastre**: `pointerdown`/`pointermove` con captura de puntero
  convierten la posición Y en un valor (5–100) y regeneran los frames.
- **Regeneración en vivo**: el slider de tamaño reconstruye el array con un
  pequeño *debounce* para no interrumpir la animación.
- **Benchmark**: reutiliza los mismos generadores contando el tipo de cada
  frame (comparación / intercambio / escritura) y mide el tiempo con
  `performance.now()`. Visualización y medición comparten exactamente el
  mismo código, así las métricas son honestas.

| Algoritmo | Complejidad media | Peor caso |
|-----------|-------------------|-----------|
| Bubble Sort | O(n²) | O(n²) |
| Selection Sort | O(n²) | O(n²) |
| Insertion Sort | O(n²) | O(n²) |
| Merge Sort | O(n log n) | O(n log n) |
| Quick Sort | O(n log n) | O(n²) (pivote Lomuto) |
| Heap Sort | O(n log n) | O(n log n) |

## Estructura

```
algoviz/
├── index.html        # interfaz
├── styles.css        # tema oscuro + media queries responsive
├── app.js            # algoritmos, animación y benchmark
├── screenshot.png    # captura escritorio
├── screenshot-mobile.png  # captura móvil
└── README.md
```
