// Mitjana, mediana i moda. Explora: es veuen mentre canvies els valors. Exercici: cal trobar valors que compleixin l'objectiu.
// config: noms, valors, max, unitat, objectiu { mitjana, mediana, maxim }.
import { h, nombre } from "../../nucli/comu.js";
import { pas } from "../../nucli/exercicis.js";

const suma = (a) => a.reduce((x, y) => x + y, 0);
const mediana = (a) => {
  const o = [...a].sort((x, y) => x - y), m = o.length / 2;
  return o.length % 2 ? o[Math.floor(m)] : (o[m - 1] + o[m]) / 2;
};
const moda = (a) => {
  const c = new Map();
  a.forEach((x) => c.set(x, (c.get(x) || 0) + 1));
  const m = Math.max(...c.values());
  return m === 1 ? "no n'hi ha" : [...c].filter(([, n]) => n === m).map(([x]) => x).sort((x, y) => x - y).join(" i ");
};

export function mitjana(el, cfg) {
  const valors = [...cfg.valors], o = cfg.objectiu;
  const llista = h("ul", { class: "barres" }), dades = h("div", { class: "estadistics", "aria-live": "polite" });
  const pinta = () => {
    const m = suma(valors) / valors.length, x = (m / cfg.max) * 100;
    llista.replaceChildren(...valors.map((v, i) => h("li", {}, h("span", {}, cfg.noms[i]),
      h("span", { class: "barra alta" }, h("i", { class: "b-blava", style: `width:${(v / cfg.max) * 100}%` }), !o && h("i", { class: "marca", style: `left:${x}%` })),
      h("span", { class: "quant" }, `${v} ${cfg.unitat}`))));
    if (!o) dades.replaceChildren(...[["Total", suma(valors)], ["Mitjana", nombre(m)], ["Mediana", nombre(mediana(valors))], ["Moda", moda(valors)]].map(([k, v]) => h("span", {}, `${k}: `, h("b", {}, String(v)))));
  };
  pinta();
  el.append(h("div", { class: "dadesLloc" }, h("div", { class: "controlsGrafic" }, cfg.noms.map((n, i) => pas(n, valors[i], 0, cfg.max, (v) => { valors[i] = v; pinta(); }).el)),
    h("div", {}, llista, dades, !o && h("p", { class: "suau" }, "La ratlla groga marca la mitjana."))));
  if (!o) return undefined;
  return () => {
    const t = suma(valors), n = valors.length, m = t / n;
    if (!t) return { be: null, text: "Posa algun valor." };
    if (m !== o.mitjana) return { be: false, text: `Sumen ${t}. Repartit entre ${n}, dona ${nombre(m)}. La mitjana ha de ser ${o.mitjana}.` };
    if (o.mediana != null && mediana(valors) !== o.mediana) return { be: false, text: `La mitjana està bé. Ordena els valors: el del mig és ${mediana(valors)} i ha de ser ${o.mediana}.` };
    if (o.maxim != null && Math.max(...valors) !== o.maxim) return { be: false, text: `Vas bé. Ara el valor més gran ha de ser ${o.maxim}.` };
    return { be: true, text: `Sumen ${t}, i ${t} : ${n} = ${o.mitjana}.` };
  };
}
