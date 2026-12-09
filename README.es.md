<div align="center">

# ⚡ AlgoViz

**Mira pensar a los algoritmos.**

Avanza y retrocede paso a paso, compite con varios algoritmos a la vez, ajusta su crecimiento Big-O, explora caminos y programación dinámica, renderiza 1.000+ elementos, exporta GIFs, inserta el visualizador en una web y crea tareas de aula. Cero dependencias en tiempo de ejecución. Instalable y totalmente offline.

[**▶ Demo en vivo**](https://jmarc9901.github.io/algoviz/) · [English](README.md) · [Características](#características) · [Inicio rápido](#inicio-rápido) · [Roadmap](#roadmap)

[![CI](https://github.com/jmarc9901/algoviz/actions/workflows/ci.yml/badge.svg)](https://github.com/jmarc9901/algoviz/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](package.json)

<img src="demo.gif" alt="AlgoViz animando Quick Sort" width="900" />

</div>

## ¿Por qué AlgoViz?

La mayoría de visualizadores solo muestran barras moviéndose. AlgoViz está pensado para responder preguntas:

- **“¿Qué pasó exactamente en el paso 431?”** Retrocede, mueve la línea de tiempo e inspecciona la línea de pseudocódigo y las variables (`i`, `j`, `pivot`, `min`, profundidad de recursión…).
- **“¿Y si este valor fuera distinto?”** Arrastra una barra —o edítala con el teclado— y el algoritmo se vuelve a ejecutar con la nueva entrada.
- **“¿Qué algoritmo es mejor en este caso?”** Compara todos sobre los _mismos_ datos, incluidos tus cambios manuales.
- **“¿Por qué Quick Sort va lento con datos ordenados?”** Carga el patrón `Ya ordenados` o `Invertidos` y observa el peor caso.
- **“¿Puedo compartir este momento exacto?”** Copia una URL con semilla que reproduce el array y el paso actual.

No hace falta compilar nada para usarlo: abre `index.html` y funciona. Instálalo desde el navegador para usarlo como PWA offline.

## Características

- 🎞️ **Animación precisa** — reproducir, pausar, paso adelante, paso atrás y línea de tiempo.
- 🧠 **Pseudocódigo sincronizado + inspector de variables** — cada frame incluye su línea activa y las variables del algoritmo.
- ✏️ **Entrada editable** — arrastra cualquier barra o edítala con el teclado.
- 📊 **Benchmark honesto** — comparaciones, intercambios, escrituras y mediana de tiempo sobre los datos actuales.
- 🏁 **Modo carrera** — todos los algoritmos registrados avanzan por operaciones sobre el mismo array, con progreso en vivo y clasificación final.
- 📈 **Laboratorio Big-O** — mediciones multi-tamaño, curvas log-log, exponentes ajustados, R², referencias teóricas e intervalos de confianza del 95%.
- ⚡ **Canvas en streaming** — renderiza `500`, `1.000` o `2.000` elementos con frames generados de forma perezosa y transporte simplificado.
- 🎞️ **Exportación GIF** — graba la ejecución actual como GIF animado con un codificador propio sin dependencias.
- 🔊 **Sonificación** — asigna tono a los valores con un mute persistente (`S`).
- 🎯 **Modo reto** — quizzes con semilla para adivinar el algoritmo y enlaces compartibles.
- 🧭 **Laboratorios Explore** — caminos BFS/DFS/Dijkstra/A* en una rejilla, tabla animada de LCS y árbol binario de búsqueda.
- ⧉ **Insertable** — copia un iframe o el componente `<algoviz-embed>` que conserva el experimento y funciona offline.
- 🏫 **Modo aula** — presets docentes con algoritmo, tamaño, patrón y semilla fijados, más enlaces reproducibles para estudiantes.
- 🧩 **API de plugins** — añade algoritmos en archivos separados con `AlgoVizPlugins.registerAlgorithm`; Gnome Sort es el ejemplo incluido.
- 🌍 **Traducciones comunitarias** — los paquetes de idioma se registran antes de la app y usan inglés como fallback por clave.
- 📚 **Guías por algoritmo** — páginas estáticas EN/ES con tablas de complejidad, pseudocódigo, casos de uso y demos.
- 🎲 **Cinco patrones** — aleatorios, casi ordenados, invertidos, pocos valores y ya ordenados.
- 🌱 **Estado reproducible y compartible** — `?algo=quick&size=48&pattern=reversed&seed=demo42&step=120` restaura la ejecución exacta.
- 🌍 **Interfaz EN/ES** — detecta el idioma del navegador, recuerda tu elección y actualiza la URL.
- 🎚️ **Tamaño y velocidad ajustables** — de 8 a 120 elementos en la vista con timeline, más un canvas de hasta 2.000.
- ⌨️ **Atajos de teclado** — `Espacio`, `←`, `→`, `Home`, `End`, `S`; las flechas editan barras cuando el visualizador tiene foco.
- ♿ **Accesibilidad** — estado ARIA, semántica de slider en las barras, enlace de salto, foco visible y patrones independientes del color.
- 📴 **PWA offline** — manifest + service worker; instálala y funciona sin red.
- 🖼️ **Exportar PNG y GIF** — descarga una imagen 2× o la ejecución completa.
- 🧩 **API scriptable** — `window.AlgoViz` expone animación, benchmark, carrera, Big-O, retos y exportaciones.
- 📱 **Responsive** — diseño escritorio y móvil, con soporte de `prefers-reduced-motion`.

## Inicio rápido

### Opción A — abrir directamente

```bash
git clone https://github.com/jmarc9901/algoviz.git
cd algoviz
start index.html      # Windows
open index.html       # macOS
xdg-open index.html   # Linux
```

### Opción B — servidor local

```bash
git clone https://github.com/jmarc9901/algoviz.git
cd algoviz
npm install
npm run dev
```

Abre <http://localhost:8000>.

> La app no tiene dependencias en runtime. npm solo se usa para lint, formato, tests y el build estático. El service worker se activa en `localhost` y HTTPS; abrir `index.html` directamente sigue funcionando.

## Scripts

| Comando                | Qué hace                                                           |
| ---------------------- | ------------------------------------------------------------------ |
| `npm run dev`          | Servidor local en el puerto 8000                                   |
| `npm test`             | Tests de algoritmos, URL, i18n, plugins, laboratorios, guías y PWA |
| `npm run test:watch`   | Re-ejecuta tests al cambiar                                        |
| `npm run lint`         | ESLint                                                             |
| `npm run format`       | Prettier                                                           |
| `npm run format:check` | Comprueba el formato (usado por CI)                                |
| `npm run docs`         | Regenera guías EN/ES, sitemap y robots.txt                         |
| `npm run build`        | Regenera las guías y genera el sitio estático en `dist/`           |

## Atajos de teclado

| Tecla                          | Acción                                    |
| ------------------------------ | ----------------------------------------- |
| `Espacio`                      | Reproducir / pausar                       |
| `→` / `←`                      | Frame siguiente / anterior                |
| `Home` / `End`                 | Ir al primer / último frame               |
| `S`                            | Activar / desactivar la sonificación      |
| `←` / `→` con una barra activa | Seleccionar la barra anterior / siguiente |
| `↑` / `↓` con una barra activa | Subir / bajar el valor en 1               |
| `Shift` + `↑` / `↓`            | Cambiar el valor en 5                     |
| `PageUp` / `PageDown`          | Cambiar el valor en 10                    |

Los atajos globales se ignoran mientras un control de formulario tiene foco. Cuando una barra tiene foco, las flechas pertenecen al editor de barras.

## Estado compartible

La URL describe la ejecución completa:

```text
?algo=quick&size=48&pattern=reversed&seed=demo42&speed=60&lang=es&step=120
```

- `algo` — un id registrado: `bubble`, `selection`, `insertion`, `merge`, `quick`, `heap` o un plugin como `gnome`.
- `size` — 8–120.
- `pattern` — `random`, `nearly`, `reversed`, `few` o `sorted`.
- `seed` — cualquier cadena de 1–32 caracteres. La misma semilla produce siempre el mismo array.
- `speed` — 0–100.
- `lang` — cualquier código registrado (`en`, `es` o un paquete comunitario como `fr`).
- `step` — índice de frame opcional.
- `values` — array opcional separado por puntos; se añade al editar barras para que la URL reproduzca esos cambios exactamente.
- `embed=1` — diseño compacto para insertar.
- `classroom=1&preset=…` — vista de estudiante con algoritmo, tamaño y patrón fijados.

Pulsa **Compartir** para copiar la URL actual. Las preferencias también se guardan en `localStorage` (idioma, algoritmo, tamaño, velocidad, patrón, sonido y panel de código).

### Insertar en una web

El botón **⧉ Insertar** genera un fragmento de iframe o de componente web con el experimento actual. También puedes abrir [`embed.html`](embed.html) para ver ambas opciones en vivo. El modo insertado oculta la documentación, el benchmark y las herramientas avanzadas, pero mantiene controles, timeline e inspector.

### Enlaces de aula

**🏫 Aula** crea un enlace reproducible para estudiantes. La tarea fija algoritmo, tamaño, patrón y semilla; el estudiante conserva reproducción, paso a paso, velocidad y pseudocódigo.

### Añadir un idioma

Los paquetes de idioma son scripts clásicos que se cargan antes de `app.js`:

```html
<script src="plugin-api.js"></script>
<script src="langs/pt-br.js"></script>
<script src="app.js"></script>
```

```js
AlgoVizPlugins.registerLanguage("pt-br", {
  name: "Português (Brasil)",
  strings: { play: "▶ Reproduzir", pause: "⏸ Pausar" },
});
```

Las claves que falten usan inglés. El botón de idioma recorre todos los paquetes registrados y `?lang=pt-br` funciona directamente. Consulta [`langs/README.md`](langs/README.md).

## Cómo funciona

Cada algoritmo es un **generador** que produce frames inmutables:

```js
{
  arr: number[],
  compare: [i, j] | null,
  swap: [i, j] | null,
  write: number[] | null,
  pivot: number | null,
  sorted: number[],
  line: number | null,  // línea activa de pseudocódigo
  vars: object | null   // i, j, pivot, min, depth, writes…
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
| Gnome Sort     | O(n)       | O(n²)      | O(n²)      | O(1)     | Sí      | Plugin de ejemplo incluido           |

Cada algoritmo tiene una guía EN/ES en [`algorithms/`](algorithms/index.html) con tabla de complejidad, pseudocódigo, casos de uso y demo. Los laboratorios Explore añaden BFS, DFS, Dijkstra, A*, LCS y árboles binarios de búsqueda.

## Benchmark

- Todos los algoritmos usan **la misma entrada**: el array actual, incluidos los cambios manuales y el patrón seleccionado.
- Los conteos de operaciones son **deterministas** y salen de los frames.
- El tiempo es la **mediana** de varias ejecuciones; es orientativo.
- La fila resaltada tiene el **menor número de operaciones**; el ⚡ marca el menor tiempo medido.

## Laboratorios y exportaciones

- **Modo carrera** ejecuta todos los algoritmos registrados sobre el mismo array y avanza cada carril la misma cantidad de operaciones, así que la clasificación refleja el trabajo real y no la granularidad de los frames.
- **Laboratorio Big-O** muestrea el patrón elegido en `32`, `64`, `128` y `256` elementos. Ajusta `log(valor) = a + b·log(n)`, muestra el exponente empírico y R², y puede cambiar de operaciones deterministas a mediana de tiempo con intervalo de confianza del 95%.
- **Canvas grande** transmite frames de forma perezosa a un `<canvas>` para `500`, `1.000` o `2.000` elementos. En este modo no hay timeline completa, así que se sustituye por reproducir/pausar y reiniciar.
- **Exportación GIF** muestrea hasta 72 frames, renderiza una animación de 640×240 y la codifica localmente con un pequeño escritor GIF89a/LZW. No se sube nada.
- **Modo reto** crea un quiz con semilla, oculta el nombre del algoritmo durante la animación y copia un enlace que reabre el mismo reto.
- **Laboratorios Explore** añaden tres familias: caminos con BFS/DFS/Dijkstra/A* sobre una rejilla, LCS con tabla paso a paso y un árbol binario de búsqueda con inserción y recorrido. Las funciones puras se exportan en `window.AlgoVizLabs`.
- **Insertar y aula** generan iframes, componentes web y presets docentes reproducibles sin backend, cuentas ni seguimiento.
- **Sonificación** es opcional y está desactivada por defecto; al activarla, las comparaciones e intercambios producen tonos cortos mapeados desde el valor activo.

<p align="center">
  <img src="screenshot-lab.png" alt="Laboratorio Big-O de AlgoViz con curvas log-log, exponentes ajustados y tabla comparativa" width="900" />
</p>

## Accesibilidad

- La región de estado usa `role="status"` / `aria-live="polite"` y solo anuncia cambios relevantes.
- Cada barra es un slider con `aria-valuenow`, `aria-valuemin`, `aria-valuemax` y texto legible.
- Enfoca una barra y usa `←`/`→` para moverte, `↑`/`↓` para editar, `Shift` para ±5 y `PageUp`/`PageDown` para ±10.
- Los estados resaltados usan color y un patrón distinto, así que se distinguen en escala de grises y con daltonismo.
- Incluye enlace de salto, foco visible y soporte de `prefers-reduced-motion`.

## Instalar como app

Con HTTPS (o `localhost`), AlgoViz registra un service worker y se puede instalar:

- **Chrome/Edge:** icono de instalación en la barra de direcciones o botón **Instalar**.
- **Android:** “Añadir a pantalla de inicio”.
- **iOS Safari:** Compartir → “Añadir a pantalla de inicio”.

El shell de la app queda cacheado para uso offline; las actualizaciones se descargan en segundo plano y se aplican en la siguiente carga.

## Estructura

```
algoviz/
├── index.html              # UI y metadatos
├── styles.css              # tema oscuro, responsive y patrones
├── docs.css                # estilos de las guías estáticas
├── app.js                  # núcleo de ordenamiento, animación, i18n y exportaciones
├── labs.js                 # laboratorios de caminos, LCS y BST
├── plugin-api.js           # registro de algoritmos e idiomas
├── plugins/                # archivos de algoritmos + contrato
├── langs/                  # plantilla y guía de paquetes de idioma
├── embed.js                # componente <algoviz-embed>
├── embed.html              # playground de inserción
├── algorithms/             # guías EN/ES generadas
├── sitemap.xml             # sitemap SEO
├── robots.txt              # política para buscadores
├── sw.js                   # service worker offline
├── manifest.webmanifest    # manifest PWA
├── favicon.svg             # icono vectorial
├── icon-192.png            # icono PWA
├── icon-512.png            # icono PWA
├── demo.gif                # animación del README
├── screenshot.png          # captura de escritorio
├── screenshot-mobile.png   # captura móvil
├── screenshot-lab.png      # captura del laboratorio Big-O
├── tests/
│   ├── algoviz.test.mjs    # algoritmos, frames, URL, i18n, plugins y exports
│   ├── labs.test.mjs       # funciones puras de caminos, LCS y BST
│   ├── docs.test.mjs       # guías generadas, sitemap y metadatos
│   ├── embed.test.mjs      # seguridad de embed.js fuera del navegador
│   ├── pwa.test.mjs        # manifest, service worker y wiring de UI
│   ├── fixtures/           # paquete de idioma comunitario de prueba
│   └── dom-stub.mjs        # DOM mínimo para ejecutar app.js en Node
├── scripts/
│   ├── build.mjs           # copia los archivos estáticos a dist/
│   ├── docs-data.mjs       # contenido de las guías
│   ├── generate-docs.mjs   # genera guías EN/ES, sitemap y robots
│   ├── serve.mjs           # servidor de desarrollo sin dependencias
│   └── test.mjs            # descubre tests en Node 20/22+
└── .github/workflows/      # CI + despliegue a GitHub Pages
```

## Roadmap

- [x] Paso atrás y línea de tiempo
- [x] Benchmark sobre los datos actuales
- [x] Drag estable con actualización in-place del DOM
- [x] Tests, lint, formato y CI
- [x] Despliegue automático a GitHub Pages
- [x] Interfaz EN/ES con detección y selector de idioma
- [x] Estado por URL con semilla y enlaces compartibles
- [x] Preferencias en `localStorage`
- [x] Accesibilidad y edición de barras con teclado
- [x] Manifest, service worker e instalación PWA
- [x] Pseudocódigo sincronizado e inspector de variables
- [x] Exportación PNG
- [x] Modo carrera con carriles por operaciones y clasificación
- [x] Laboratorio Big-O con curvas empíricas, ajustes e intervalos de confianza
- [x] Renderer canvas en streaming para 1.000–2.000 elementos
- [x] Exportación GIF con codificador propio
- [x] Sonificación con mute persistente
- [x] Enlaces de reto compartibles y modo quiz
- [x] Widget iframe y componente `<algoviz-embed>`
- [x] API de plugins para archivos de algoritmos separados
- [x] Laboratorios de caminos, programación dinámica y estructuras de datos
- [x] Guías por algoritmo en inglés y español
- [x] Presets docentes y enlaces de estudiante
- [x] Registro de paquetes de idioma comunitarios

## Contribuir

Las contribuciones son bienvenidas. Lee [CONTRIBUTING.md](CONTRIBUTING.md), sigue el [Código de Conducta](CODE_OF_CONDUCT.md) y ejecuta `npm test`, `npm run lint` y `npm run format:check` antes de abrir un PR.

## Licencia

[MIT](LICENSE) © Juan Marcos Bravo Medina
