// Text amb buits: a cada buit es tria una opció. Pot haver-hi més d'una opció bona.
// config: text amb {0}, {1}…; buits [{ opcions: [{ text, be, diu }] }]; retro. A Explora, «diu» es mostra en triar.
import { h, icona } from "../../nucli/comu.js";
import { llegible, botoEscolta } from "../../nucli/veu.js";

let comptador = 0;

export function munta(el, cfg, { mode }) {
  const k = ++comptador, tria = cfg.buits.map(() => null);
  const comenta = h("div", { "aria-live": "polite" }), llegit = h("div", { class: "textFet" });
  const parts = cfg.text.split(/(\{\d+\})/);
  const selects = [];
  const cos = h("p", { class: "textBuits" }, parts.map((p) => {
    const m = p.match(/^\{(\d+)\}$/);
    if (!m) return p;
    const i = Number(m[1]), b = cfg.buits[i];
    const s = h("select", { "aria-label": `Buit ${i + 1}`, onchange: () => {
      tria[i] = s.value === "" ? null : Number(s.value);
      pinta();
      const o = b.opcions[tria[i]];
      if (mode === "explora" && o?.diu) comenta.replaceChildren(h("p", { class: o.be === false ? "noFont" : "siFont" }, icona(o.be === false ? "revisa" : "info"), llegible(h("span", {}, o.diu))));
    } }, h("option", { value: "" }, "…"), b.opcions.map((o, j) => h("option", { value: j }, o.text)));
    selects[i] = s;
    return s;
  }));
  function pinta() {
    const fet = parts.map((p) => { const m = p.match(/^\{(\d+)\}$/); return m ? (tria[m[1]] == null ? "…" : cfg.buits[m[1]].opcions[tria[m[1]]].text) : p; }).join("");
    const t = llegible(h("span", {}, fet));
    llegit.replaceChildren(h("span", { class: "etiqueta" }, "Com queda:"), h("div", { class: "textCas" }, t, botoEscolta(t)));
  }
  el.append(cos, llegit, comenta);
  pinta();
  if (mode === "explora") return undefined;
  return () => {
    const i = tria.findIndex((x) => x == null);
    if (i >= 0) return { be: null, text: `Falta omplir el buit ${i + 1}.` };
    const mal = tria.findIndex((x, j) => !cfg.buits[j].opcions[x].be);
    if (mal >= 0) { selects[mal].focus(); return { be: false, text: cfg.buits[mal].opcions[tria[mal]].diu || `Revisa el buit ${mal + 1}.` }; }
    return { be: true, text: cfg.retro };
  };
}
