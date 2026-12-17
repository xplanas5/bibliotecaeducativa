// Patrons i sanefes. Explora: es crea el tros que es repeteix. Exercici: s'omplen buits.
// config: peces, patro, llarg, buits (posicions per omplir), ocults (posicions que no es mostren).
import { h, s } from "../../nucli/comu.js";

const PECES = {
  cercle: ["Cercle vermell", () => s("circle", { cx: 24, cy: 24, r: 19, fill: "#C8443C" })],
  quadrat: ["Quadrat blau", () => s("rect", { x: 6, y: 6, width: 36, height: 36, rx: 2, fill: "#2F6FB0" })],
  triangle: ["Triangle groc", () => s("path", { d: "M24 5 44 42H4Z", fill: "#E3B127" })],
  estrella: ["Estrella verda", () => s("path", { d: "M24 3l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 18l15-1Z", fill: "#3F8F4F" })],
};
const figura = (p) => s("svg", { viewBox: "0 0 48 48", class: "figura", "aria-hidden": "true" }, PECES[p][1]());

export function munta(el, cfg, { mode }) {
  const tira = h("ol", { class: "tira", "aria-label": "Sanefa" });
  const avis = h("p", { class: "ocult", "aria-live": "polite" });
  const paleta = (fn) => h("div", { class: "fitxes", role: "group", "aria-label": "Peces" }, cfg.peces.map((p) =>
    h("button", { type: "button", class: "boto pecaPatro", "aria-label": PECES[p][0], onclick: () => fn(p) }, figura(p))));
  const casella = (i, cos, classe = "") => h("li", { class: classe }, cos, h("span", { class: "lloc" }, String(i + 1)));
  const peca = (p) => h("span", { role: "img", "aria-label": PECES[p][0] }, figura(p));

  if (mode === "explora") {
    const tros = [...cfg.patro];
    const teu = h("div", { class: "fitxes tros" });
    const pinta = () => {
      teu.replaceChildren(...(tros.length ? tros.map((p, i) => h("button", { type: "button", class: "boto pecaPatro", "aria-label": `Treu ${PECES[p][0]}`,
        onclick: () => { tros.splice(i, 1); pinta(); (teu.querySelector("button") || el.querySelector(".pecaPatro")).focus(); } }, figura(p))) : [h("p", { class: "suau" }, "Tria una peça.")]));
      tira.replaceChildren(...(tros.length ? Array.from({ length: cfg.llarg }, (_, i) => casella(i, peca(tros[i % tros.length]), Math.floor(i / tros.length) % 2 ? "parell" : "")) : []));
      avis.textContent = `El tros té ${tros.length} peces`;
    };
    el.append(h("h3", {}, "Afegeix peces"), paleta((p) => { if (tros.length < 5) { tros.push(p); pinta(); } }),
      h("h3", {}, "El tros que es repeteix"), teu, h("h3", {}, "La sanefa"), tira, avis);
    pinta();
    return undefined;
  }

  const correcta = (i) => cfg.patro[i % cfg.patro.length];
  const posades = new Map();
  let actiu = cfg.buits[0];
  const pinta = () => {
    tira.replaceChildren(...Array.from({ length: cfg.llarg }, (_, i) => {
      if (cfg.ocults?.includes(i)) return casella(i, h("span", { class: "amagada", role: "img", "aria-label": "Amagada" }));
      if (!cfg.buits.includes(i)) return casella(i, peca(correcta(i)));
      const p = posades.get(i);
      return casella(i, h("button", { type: "button", class: "buitPatro", "aria-pressed": String(actiu === i), "aria-label": `Lloc ${i + 1}: ${p ? PECES[p][0] : "buit"}`,
        onclick: () => { actiu = i; pinta(); tira.children[i].querySelector("button").focus(); } }, p ? figura(p) : "?"));
    }));
  };
  el.append(tira, h("h3", {}, "Tria la peça"), paleta((p) => {
    posades.set(actiu, p);
    avis.textContent = `${PECES[p][0]} al lloc ${actiu + 1}`;
    actiu = cfg.buits.find((i) => !posades.has(i)) ?? actiu;
    pinta();
  }), avis);
  pinta();
  return () => {
    if (posades.size < cfg.buits.length) return { be: null, text: "Encara hi ha llocs buits." };
    const mal = cfg.buits.find((i) => posades.get(i) !== correcta(i));
    if (mal != null) return { be: false, text: `Mira el lloc ${mal + 1}. Digues la sanefa en veu alta.` };
    return { be: true, text: `El tros que es repeteix té ${cfg.patro.length} peces.` };
  };
}
