// Equilibri: es reparteixen quantitats i els indicadors canvien a l'instant.
// config: parts [{ nom, inici, max, valors: [un per indicador] }], indicadors [{ nom, unitat, min, max, avis }], retro.
import { h, icona, nombre } from "../../nucli/comu.js";
import { pas } from "../../nucli/exercicis.js";

const SINGULAR = { hores: "hora", litres: "litre", unitats: "unitat", parts: "part", minuts: "minut", vegades: "vegada" };

export function munta(el, cfg, { mode }) {
  const { parts, indicadors } = cfg, q = parts.map((p) => p.inici || 0);
  const llista = h("ul", { class: "indicadors", "aria-live": "polite" });
  const valor = (i) => parts.reduce((t, p, j) => t + p.valors[i] * q[j], 0);
  const estat = (ind, v) => (ind.min != null && v < ind.min ? -1 : ind.max != null && v > ind.max ? 1 : 0);
  const limit = (ind) => (ind.min != null && ind.min === ind.max ? `han de ser ${ind.min}` : [ind.min != null && `mínim ${ind.min}`, ind.max != null && `màxim ${ind.max}`].filter(Boolean).join(", "));
  const pinta = () => llista.replaceChildren(...indicadors.map((ind, i) => {
    const v = valor(i), e = estat(ind, v);
    return h("li", { class: e ? "fora" : "dins" }, icona(e ? "revisa" : "be"), h("div", {}, h("span", {}, `${ind.nom}: `), h("b", {}, `${nombre(v)}${ind.unitat ? `\u00a0${(v === 1 && SINGULAR[ind.unitat]) || ind.unitat}` : ""}`), h("span", { class: "limit" }, `${e ? (e < 0 ? "Falta" : "Massa") : "Bé"} (${limit(ind)})`)));
  }));
  let tocat = false;
  el.append(h("div", { class: "combinaLloc" }, h("div", { class: "partsComb" }, parts.map((p, j) => pas(p.nom, q[j], 0, p.max, (v) => { q[j] = v; tocat = true; pinta(); }).el)), h("div", {}, h("h3", {}, "Com va?"), llista)));
  pinta();
  if (mode === "explora") return undefined;
  return () => {
    if (!tocat) return { be: null, text: "Canvia les quantitats amb els botons." };
    const mal = indicadors.find((ind, i) => estat(ind, valor(i)));
    return mal ? { be: false, text: mal.avis } : { be: true, text: cfg.retro };
  };
}
