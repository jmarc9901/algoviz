// Generate SEO-friendly per-algorithm documentation pages in English and Spanish.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { algorithms } from "./docs-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = "https://jmarc9901.github.io/algoviz";
const today = new Date().toISOString().slice(0, 10);

const text = {
  en: {
    lang: "en",
    brand: "AlgoViz",
    docs: "Algorithms",
    home: "Open visualizer",
    language: "Español",
    languageHref: "es/index.html",
    indexTitle: "Sorting algorithm guides — AlgoViz",
    indexDescription:
      "Readable, visual guides to Bubble, Selection, Insertion, Merge, Quick and Heap Sort, with complexity tables, pseudocode and interactive demos.",
    indexIntro:
      "Short, practical guides for every sorting algorithm in AlgoViz. Each page explains the idea, the cost and the trade-offs, then links to the interactive visualizer.",
    openGuide: "Read the guide →",
    openDemo: "Try it in AlgoViz →",
    backToDocs: "← All algorithms",
    category: "Category",
    complexity: "Complexity",
    best: "Best",
    average: "Average",
    worst: "Worst",
    space: "Space",
    stable: "Stable",
    yes: "Yes",
    no: "No",
    pseudocode: "Pseudocode",
    whenToUse: "When to use it",
    pitfalls: "Watch out for",
    related: "Keep exploring",
    updated: "Updated",
    footer:
      "AlgoViz is an offline-first, zero-dependency visualizer. These pages are static and work without JavaScript.",
    credit: "Created by",
    social: "All my links",
    breadcrumb: "Algorithms",
    article: "Guide",
    demoHint: "Interactive demo:",
  },
  es: {
    lang: "es",
    brand: "AlgoViz",
    docs: "Algoritmos",
    home: "Abrir visualizador",
    language: "English",
    languageHref: "../index.html",
    indexTitle: "Guías de algoritmos de ordenamiento — AlgoViz",
    indexDescription:
      "Guías visuales y claras de Bubble, Selection, Insertion, Merge, Quick y Heap Sort, con tablas de complejidad, pseudocódigo y demos interactivas.",
    indexIntro:
      "Guías breves y prácticas de todos los algoritmos de AlgoViz. Cada página explica la idea, el coste y los compromisos, y enlaza al visualizador interactivo.",
    openGuide: "Leer la guía →",
    openDemo: "Probar en AlgoViz →",
    backToDocs: "← Todos los algoritmos",
    category: "Categoría",
    complexity: "Complejidad",
    best: "Mejor",
    average: "Media",
    worst: "Peor",
    space: "Espacio",
    stable: "Estable",
    yes: "Sí",
    no: "No",
    pseudocode: "Pseudocódigo",
    whenToUse: "Cuándo usarlo",
    pitfalls: "Cuidado con",
    related: "Sigue explorando",
    updated: "Actualizado",
    footer:
      "AlgoViz es un visualizador offline y sin dependencias. Estas páginas son estáticas y funcionan sin JavaScript.",
    credit: "Creado por",
    social: "Todos mis enlaces",
    breadcrumb: "Algoritmos",
    article: "Guía",
    demoHint: "Demo interactiva:",
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function pagePath(id, lang) {
  return lang === "es" ? `algorithms/es/${id}.html` : `algorithms/${id}.html`;
}

function rootHref(lang) {
  return lang === "es" ? "../../index.html" : "../index.html";
}

function docsIndexHref(lang, id) {
  if (!id) return lang === "es" ? "../index.html" : "es/index.html";
  return lang === "es" ? `../${id}.html` : `es/${id}.html`;
}

function assetPrefix(lang) {
  return lang === "es" ? "../../" : "../";
}

function layoutHead({ lang, title, description, canonical, alternates, prefix, schema }) {
  const languageLinks = alternates
    .map(
      (alternate) =>
        `<link rel="alternate" hreflang="${alternate.lang}" href="${escapeHtml(alternate.href)}">`,
    )
    .join("\n    ");
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="theme-color" content="#0f1220">
    <meta name="color-scheme" content="dark">
    <meta name="author" content="Juan Marcos Bravo Medina (JMarc)">
    <link rel="me" href="https://linktr.ee/iam_jmarc">
    <link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="${prefix}styles.css">
    <link rel="stylesheet" href="${prefix}docs.css">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    ${languageLinks}
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(
      alternates.find((alternate) => alternate.lang === "en")?.href || canonical,
    )}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <meta property="og:image" content="${site}/screenshot.png">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>
  </head>`;
}

function nav(lang, id) {
  const copy = text[lang];
  return `<header class="docs-header">
      <a class="docs-brand" href="${rootHref(lang)}" data-icon="bolt">${copy.brand}</a>
      <nav aria-label="Docs">
        <a href="index.html">${copy.docs}</a>
        <a href="${rootHref(lang)}">${copy.home}</a>
        <a href="${docsIndexHref(lang, id)}" lang="${lang === "en" ? "es" : "en"}">${copy.language}</a>
      </nav>
    </header>`;
}

function footer(lang) {
  const copy = text[lang];
  return `<footer class="docs-footer">
      <p>${copy.footer}</p>
      <p class="docs-credit">${copy.credit}
        <a href="https://linktr.ee/iam_jmarc" target="_blank" rel="me noopener noreferrer">Juan Marcos Bravo Medina <span class="author-tag">JMarc</span><span class="inline-icon" data-icon="external" aria-hidden="true"></span></a>
      </p>
      <p class="docs-social">
        <a href="https://linktr.ee/iam_jmarc" target="_blank" rel="me noopener noreferrer" data-icon="link">${copy.social}<span class="inline-icon" data-icon="external" aria-hidden="true"></span></a>
      </p>
      <p>${copy.updated}: ${today}</p>
    </footer>`;
}

function articlePage(algorithm, lang) {
  const copy = text[lang];
  const content = algorithm[lang];
  const prefix = assetPrefix(lang);
  const canonical = `${site}/${pagePath(algorithm.id, lang)}`;
  const alternates = [
    { lang: "en", href: `${site}/${pagePath(algorithm.id, "en")}` },
    { lang: "es", href: `${site}/${pagePath(algorithm.id, "es")}` },
  ];
  const others = algorithms
    .filter((entry) => entry.id !== algorithm.id)
    .slice(0, 3)
    .map(
      (entry) => `<a class="docs-card" href="${entry.id}.html">
        <strong>${escapeHtml(entry.name)}</strong>
        <span>${escapeHtml(entry[lang].summary)}</span>
      </a>`,
    )
    .join("\n        ");
  const schema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `${algorithm.name} — ${copy.article}`,
    description: content.summary,
    inLanguage: lang,
    dateModified: today,
    author: {
      "@type": "Person",
      name: "Juan Marcos Bravo Medina",
      alternateName: "JMarc",
      url: "https://linktr.ee/iam_jmarc",
    },
    publisher: { "@type": "Organization", name: "AlgoViz" },
    mainEntityOfPage: canonical,
    url: canonical,
    about: { "@type": "Thing", name: algorithm.name },
    isPartOf: { "@type": "WebSite", name: "AlgoViz", url: `${site}/` },
  };
  return `${layoutHead({
    lang,
    title: `${algorithm.name} — ${copy.article} | AlgoViz`,
    description: content.summary,
    canonical,
    alternates,
    prefix,
    schema,
  })}
  <body class="docs-body">
    ${nav(lang, algorithm.id)}
    <main class="docs-main">
      <nav class="docs-breadcrumb" aria-label="Breadcrumb">
        <a href="${rootHref(lang)}">${copy.brand}</a>
        <span aria-hidden="true">/</span>
        <a href="index.html">${copy.breadcrumb}</a>
        <span aria-hidden="true">/</span>
        <span>${escapeHtml(algorithm.name)}</span>
      </nav>
      <article class="docs-article">
        <p class="docs-kicker">${escapeHtml(algorithm.category)}</p>
        <h1>${escapeHtml(algorithm.name)}</h1>
        <p class="docs-lead">${escapeHtml(content.summary)}</p>
        <p class="docs-tagline">${escapeHtml(content.tagline)}</p>
        ${content.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n        ")}

        <h2>${copy.complexity}</h2>
        <div class="docs-table-wrap">
          <table class="docs-table">
            <thead><tr><th>${copy.best}</th><th>${copy.average}</th><th>${copy.worst}</th><th>${copy.space}</th><th>${copy.stable}</th></tr></thead>
            <tbody><tr>
              <td>${escapeHtml(algorithm.complexity.best)}</td>
              <td>${escapeHtml(algorithm.complexity.average)}</td>
              <td>${escapeHtml(algorithm.complexity.worst)}</td>
              <td>${escapeHtml(algorithm.complexity.space)}</td>
              <td>${algorithm.complexity.stable ? copy.yes : copy.no}</td>
            </tr></tbody>
          </table>
        </div>

        <h2>${copy.pseudocode}</h2>
        <pre class="docs-code"><code>${escapeHtml(algorithm.pseudocode.join("\n"))}</code></pre>

        <div class="docs-columns">
          <section>
            <h2>${copy.whenToUse}</h2>
            <ul>${content.useCases.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
          </section>
          <section>
            <h2>${copy.pitfalls}</h2>
            <ul>${content.pitfalls.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
          </section>
        </div>

        <p class="docs-cta">
          <a class="primary-link" href="${lang === "es" ? "../../" : "../"}?algo=${algorithm.id}&amp;lang=${lang}">${copy.openDemo}</a>
        </p>
      </article>

      <section class="docs-related">
        <h2>${copy.related}</h2>
        <div class="docs-cards">
        ${others}
        </div>
      </section>
    </main>
    ${footer(lang)}
  </body>
</html>
`;
}

function indexPage(lang) {
  const copy = text[lang];
  const prefix = assetPrefix(lang);
  const canonical = `${site}/${lang === "es" ? "algorithms/es/" : "algorithms/"}`;
  const alternates = [
    { lang: "en", href: `${site}/algorithms/` },
    { lang: "es", href: `${site}/algorithms/es/` },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: copy.indexTitle,
    description: copy.indexDescription,
    inLanguage: lang,
    dateModified: today,
    url: canonical,
    author: {
      "@type": "Person",
      name: "Juan Marcos Bravo Medina",
      alternateName: "JMarc",
      url: "https://linktr.ee/iam_jmarc",
    },
    isPartOf: { "@type": "WebSite", name: "AlgoViz", url: `${site}/` },
  };
  const cards = algorithms
    .map(
      (algorithm) => `<a class="docs-card" href="${algorithm.id}.html">
        <p class="docs-card-kicker">${escapeHtml(algorithm.category)}</p>
        <strong>${escapeHtml(algorithm.name)}</strong>
        <span>${escapeHtml(algorithm[lang].summary)}</span>
        <em>${escapeHtml(algorithm.complexity.average)} · ${escapeHtml(
          algorithm.complexity.space,
        )}</em>
      </a>`,
    )
    .join("\n        ");
  return `${layoutHead({
    lang,
    title: copy.indexTitle,
    description: copy.indexDescription,
    canonical,
    alternates,
    prefix,
    schema,
  })}
  <body class="docs-body">
    ${nav(lang)}
    <main class="docs-main">
      <p class="docs-kicker">AlgoViz · ${copy.docs}</p>
      <h1>${copy.docs}</h1>
      <p class="docs-lead">${copy.indexIntro}</p>
      <div class="docs-cards docs-cards-index">
        ${cards}
      </div>
      <p class="docs-cta"><a class="primary-link" href="${lang === "es" ? "../../" : "../"}?lang=${lang}">${copy.openDemo}</a></p>
    </main>
    ${footer(lang)}
  </body>
</html>
`;
}

mkdirSync(join(root, "algorithms", "es"), { recursive: true });
for (const algorithm of algorithms) {
  writeFileSync(join(root, "algorithms", `${algorithm.id}.html`), articlePage(algorithm, "en"));
  writeFileSync(
    join(root, "algorithms", "es", `${algorithm.id}.html`),
    articlePage(algorithm, "es"),
  );
}
writeFileSync(join(root, "algorithms", "index.html"), indexPage("en"));
writeFileSync(join(root, "algorithms", "es", "index.html"), indexPage("es"));

const urls = [`${site}/`, `${site}/embed.html`, `${site}/algorithms/`, `${site}/algorithms/es/`];
for (const algorithm of algorithms) {
  urls.push(`${site}/${pagePath(algorithm.id, "en")}`);
  urls.push(`${site}/${pagePath(algorithm.id, "es")}`);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
writeFileSync(join(root, "sitemap.xml"), sitemap);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);

console.log(
  `Generated ${algorithms.length * 2 + 2} documentation pages, sitemap.xml and robots.txt.`,
);
