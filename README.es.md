<div align="center">

# ⚡ AlgoViz

**Mira pensar a los algoritmos de ordenamiento.**

Avanza y retrocede paso a paso, mueve la línea de tiempo, arrastra barras para cambiar la entrada y compara todos los algoritmos sobre los mismos datos. Cero dependencias en tiempo de ejecución. Funciona totalmente offline.

[**▶ Demo en vivo**](https://jmarc9901.github.io/algoviz/) · [English](README.md) · [Características](#características) · [Inicio rápido](#inicio-rápido) · [Roadmap](#roadmap)

[![CI](https://github.com/jmarc9901/algoviz/actions/workflows/ci.yml/badge.svg)](https://github.com/jmarc9901/algoviz/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](package.json)

<img src="demo.gif" alt="AlgoViz animando Quick Sort" width="900" />

</div>

## ¿Por qué AlgoViz?

La mayoría de visualizadores solo muestran barras moviéndose. AlgoViz está pensado para responder preguntas:

- **“¿Qué pasó exactamente en el paso 431?”** Retrocede, mueve la línea de tiempo e inspecciona cada comparación, intercambio y escritura.
- **“¿Y si este valor fuera distinto?”** Arrastra una barra y el algoritmo se vuelve a ejecutar con la nueva entrada.
- **“¿Qué algoritmo es mejor en este caso?”** Compara todos sobre los _mismos_ datos, incluidos tus cambios manuales.
- **“¿Por qué Quick Sort va lento con datos ordenados?”** Carga el patrón `Ya ordenados` o `Invertidos` y observa el peor caso.

No hace falta compilar nada para usarlo: abre `index.html` y funciona.

## Características

- 🎞️ **Animación precisa** — reproducir, pausar, paso adelante, paso atrás y línea de tiempo.
- ✏️ **Entrada editable** — arrastra cualquier barra; los frames se reconstruyen al soltar.
- 📊 **Benchmark honesto** — comparaciones, intercambios, escrituras y mediana de tiempo sobre los datos actuales.
- 🎲 **Cinco patrones** — aleatorios, casi ordenados, invertidos, pocos valores y ya ordenados.
- 🎚️ **Tamaño y velocidad ajustables** — de 8 a 120 elementos, con cambio de velocidad en vivo.
- ⌨️ **Atajos de teclado** — `Espacio`, `←`, `→`, `Home`, `End`.
- 🧩 **API scriptable** — `window.AlgoViz` expone `seek`, `play`, `pause`, `reset` y `benchmark`.
- 📱 **Responsive y accesible** — diseño móvil, estilos de foco y `prefers-reduced-motion`.
- 📴 **Offline por diseño** — HTML, CSS y JavaScript puros; sin dependencias ni llamadas de red.

## Inicio rápido

```bash
git clone https://github.com/jmarc9901/algoviz.git
cd algoviz
npm install
npm run dev
```

Abre <http://localhost:8000>. También puedes abrir `index.html` directamente.

> La app no tiene dependencias en runtime. npm solo se usa para lint, formato, tests y el build estático.

## Scripts

| Comando                | Qué hace                                  |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Servidor local en el puerto 8000          |
| `npm test`             | Tests de algoritmos, timeline y benchmark |
| `npm run lint`         | ESLint                                    |
| `npm run format`       | Prettier                                  |
| `npm run format:check` | Comprueba el formato (usado por CI)       |
| `npm run build`        | Genera el sitio estático en `dist/`       |

## Cómo funciona

Cada algoritmo es un **generador** que produce frames inmutables:

```js
{
  arr: number[],
  compare: [i, j] | null,
  swap: [i, j] | null,
  write: number[] | null,
  pivot: number | null,
  sorted: number[]
}
```

El animador solo renderiza el frame actual y actualiza las barras del DOM en el sitio. Todos los frames se precalculan y una tabla de prefijos guarda los contadores, así que saltar a cualquier paso es `O(1)`. El benchmark reutiliza exactamente los mismos generadores, por lo que las métricas son honestas.

Cada frame es una **permutación válida** de la entrada. Merge Sort confirma cada bloque fusionado de forma atómica y cuenta las escrituras por elemento, para que nunca aparezcan barras duplicadas o faltantes.

## Algoritmos

| Algoritmo      | Mejor      | Medio      | Peor       | Espacio  | Estable | Notas                                |
| -------------- | ---------- | ---------- | ---------- | -------- | ------- | ------------------------------------ |
| Bubble Sort    | O(n)       | O(n²)      | O(n²)      | O(1)     | Sí      | Sale antes si no hay intercambios    |
| Selection Sort | O(n²)      | O(n²)      | O(n²)      | O(1)     | No      | Siempre hace n−1 pasadas             |
| Insertion Sort | O(n)       | O(n²)      | O(n²)      | O(1)     | Sí      | Variante con intercambios adyacentes |
| Merge Sort     | O(n log n) | O(n log n) | O(n log n) | O(n)     | Sí      | Confirma cada bloque fusionado       |
| Quick Sort     | O(n log n) | O(n log n) | O(n²)      | O(log n) | No      | Partición Lomuto, pivote al final    |
| Heap Sort      | O(n log n) | O(n log n) | O(n log n) | O(1)     | No      | Max-heap binario, in place           |

## Benchmark

- Todos los algoritmos usan **la misma entrada**: el array actual, incluidos los cambios manuales y el patrón seleccionado.
- Los conteos de operaciones son **deterministas** y salen de los frames.
- El tiempo es la **mediana** de varias ejecuciones; es orientativo.
- La fila resaltada tiene el **menor número de operaciones**; el ⚡ marca el menor tiempo medido.

## Estructura

```
algoviz/
├── index.html
├── styles.css
├── app.js                  # algoritmos, animación, benchmark y API
├── demo.gif
├── screenshot.png
├── tests/
├── scripts/
└── .github/workflows/      # CI + despliegue a GitHub Pages
```

## Roadmap

- [x] Paso atrás y línea de tiempo
- [x] Benchmark sobre los datos actuales
- [x] Drag estable con actualización in-place del DOM
- [x] Tests, lint, formato y CI
- [x] Despliegue automático a GitHub Pages
- [ ] Modo carrera entre algoritmos
- [ ] Laboratorio Big-O con curvas empíricas
- [ ] Pseudocódigo sincronizado, punteros e inspector de variables
- [ ] Interfaz EN/ES con selector de idioma
- [ ] Sonificación
- [ ] PWA instalable + service worker
- [ ] Renderer canvas para 1.000+ elementos
- [ ] Widget embebible para blogs y aulas

## Contribuir

Las contribuciones son bienvenidas. Lee [CONTRIBUTING.md](CONTRIBUTING.md), sigue el [Código de Conducta](CODE_OF_CONDUCT.md) y ejecuta `npm test`, `npm run lint` y `npm run format:check` antes de abrir un PR.

## Licencia

[MIT](LICENSE) © Juan Marcos
