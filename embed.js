/* AlgoViz embeddable web component. Zero dependencies, works from any static page. */
(function (global) {
  "use strict";
  if (
    typeof document === "undefined" ||
    typeof location === "undefined" ||
    typeof HTMLElement === "undefined" ||
    typeof global.customElements === "undefined"
  ) {
    return;
  }
  const scriptUrl =
    (document.currentScript && document.currentScript.src) || `${location.href.split(/[?#]/)[0]}`;
  const baseUrl = new URL(".", scriptUrl);
  const attributeMap = ["algo", "size", "speed", "pattern", "seed", "lang", "step", "values"];

  class AlgoVizEmbed extends HTMLElement {
    connectedCallback() {
      if (this.querySelector("iframe")) return;
      const source = this.getAttribute("src") || "index.html";
      const url = new URL(source, baseUrl);
      url.searchParams.set("embed", "1");
      for (const name of attributeMap) {
        const value = this.getAttribute(name);
        if (value !== null && value !== "") url.searchParams.set(name, value);
      }
      const height = this.getAttribute("height") || "520";
      const title = this.getAttribute("title") || "AlgoViz algorithm visualizer";
      const iframe = document.createElement("iframe");
      iframe.src = url.toString();
      iframe.title = title;
      iframe.loading = this.getAttribute("loading") || "lazy";
      iframe.setAttribute("allow", "clipboard-write");
      iframe.style.display = "block";
      iframe.style.width = "100%";
      iframe.style.height = /^\d+$/.test(height) ? `${height}px` : height;
      iframe.style.border = "0";
      iframe.style.borderRadius = "16px";
      this.replaceChildren(iframe);
    }
  }

  if (global.customElements && !global.customElements.get("algoviz-embed")) {
    global.customElements.define("algoviz-embed", AlgoVizEmbed);
  }
  global.AlgoVizEmbed = AlgoVizEmbed;
})(globalThis);
