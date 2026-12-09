# Community translations

AlgoViz ships English and Spanish and supports extra language packs without a
build step. A pack is a classic script loaded **after** `plugin-api.js` and
**before** `app.js`:

```html
<script src="plugin-api.js"></script>
<script src="langs/pt-br.js"></script>
<script src="app.js"></script>
```

```js
AlgoVizPlugins.registerLanguage("pt-br", {
  name: "Português (Brasil)",
  strings: {
    play: "▶ Reproduzir",
    pause: "⏸ Pausar",
    "stat.comparisons": "Comparações",
    "stat.swaps": "Trocas",
    "stat.writes": "Escritas",
  },
});
```

- Use a lowercase BCP-47-like code. `pt-br`, `fr` and `de` are valid.
- Translation keys are the strings in the `en` object in `app.js`.
- Missing keys fall back to English, so a partial pack is safe.
- The language button cycles through every registered pack.
- `?lang=<code>` and `localStorage` store the choice.
- Copy [`_template.js`](_template.js) to start. Do not load the template itself:
  it intentionally contains English placeholders.

## Test your pack

Add a small fixture next to the tests, or load your pack in `tests/algoviz.test.mjs`
through the `prelude` option. The existing language test verifies that every
registered code has a document language and a working toggle.

## Credit

Open a pull request with the pack, the language name and a short note about
coverage. Translations are reviewed by native speakers when possible.
