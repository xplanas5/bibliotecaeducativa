// Motor dades: recollir respostes, fer un gràfic i interpretar-lo.
// config.joc: "enquesta" (explora), "llegeix" (pregunta sobre un gràfic) o "construeix" (fer el gràfic),
// "mitjana" (mitjana, mediana i moda) o "atzar" (bossa de boles o daus). `passa`: quant val cada quadret.
import { h } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";
import { respostes, pas, campNombre } from "../../nucli/exercicis.js";
import { atzar } from "./atzar.js";
import { mitjana } from "./mitjana.js";

let comptador = 0;

/** Gràfic de barres fet de quadrets: cada quadret val `passa`. */
function grafic(categories, valors, sostre, passa = 1) {
  return h("div", { class: "grafic", role: "img", "aria-label": `Gràfic. ${categories.map((c, i) => `${c}: ${valors[i] * passa}`).join(". ")}` },
    h("div", { class: "eixY", "aria-hidden": "true" }, Array.from({ length: sostre }, (_, i) => h("span", {}, String((sostre - i) * passa)))),
    categories.map((c, i) => h("div", { class: "columna", "aria-hidden": "true" },
      h("div", { class: "pila" }, Array.from({ length: sostre }, (_, k) => h("span", { class: k >= sostre - valors[i] ? `ple ple${i}` : "" }))), h("span", { class: "nomCat" }, c))));
}
const compta = (cfg) => cfg.categories.map((_, i) => cfg.persones.filter(([, r]) => r === i).length);

export function munta(el, cfg, { mostra }) {
  return { enquesta, llegeix, construeix, mitjana, atzar }[cfg.joc](el, cfg, mostra);
}

function enquesta(el, cfg, mostra) {
  const vist = new Set(), sostre = Math.max(...compta(cfg)) + 1;
  const lloc = h("div");
  const pinta = () => lloc.replaceChildren(grafic(cfg.categories, cfg.categories.map((_, i) => [...vist].filter((p) => cfg.persones[p][1] === i).length), sostre));
  const gent = h("div", { class: "gent", role: "group", "aria-label": "Persones de la classe" }, cfg.persones.map(([nom, r], i) => {
    const diu = h("span", { class: "diu" }, "?");
    const b = h("button", { type: "button", class: "boto persona", onclick: () => {
      if (vist.has(i)) return;
      vist.add(i);
      diu.textContent = cfg.categories[r];
      b.classList.add("feta");
      pinta();
      if (vist.size === cfg.persones.length) mostra(null, "Ja has preguntat a tothom. Què et diu el gràfic?");
    } }, h("b", {}, nom), diu);
    return b;
  }));
  pinta();
  el.append(h("div", { class: "dadesLloc" }, h("div", {}, h("h3", {}, cfg.pregunta), gent), h("div", {}, h("h3", {}, "El gràfic"), lloc)));
}

function llegeix(el, cfg) {
  el.append(grafic(cfg.categories, cfg.valors, Math.max(...cfg.valors) + 1, cfg.passa));
  const { camp, valor } = campNombre({ min: 0, "aria-label": "Resposta" });
  el.append(h("div", { class: "omple", style: "margin-top:16px" }, camp, cfg.unitat));
  return () => {
    const v = valor();
    if (v == null) return { be: null, text: "Escriu un nombre." };
    if (v === cfg.resposta) return { be: true, text: cfg.retro.be };
    return { be: false, text: cfg.errors?.[v] || cfg.retro.revisa };
  };
}

function construeix(el, cfg) {
  const passa = cfg.passa || 1, bons = cfg.taula ? cfg.taula.map((v) => v / passa) : compta(cfg), sostre = Math.max(...bons) + 2, valors = cfg.categories.map(() => 0), k = ++comptador;
  const lloc = h("div");
  const pinta = () => lloc.replaceChildren(grafic(cfg.categories, valors, sostre, passa));
  const controls = h("div", { class: "controlsGrafic" }, cfg.categories.map((c, i) => pas(c, 0, 0, sostre, (v) => { valors[i] = v; pinta(); }).el));
  pinta();
  el.append(h("div", { class: "dadesLloc" }, h("div", {}, h("h3", {}, "Les respostes"), h("ul", { class: "gent" }, cfg.taula
    ? cfg.taula.map((v, i) => h("li", { class: "persona feta" }, h("b", {}, cfg.categories[i]), h("span", { class: "diu" }, `${v} ${cfg.unitat}`)))
    : cfg.persones.map(([nom, r]) => h("li", { class: "persona feta" }, h("b", {}, nom), h("span", { class: "diu" }, cfg.categories[r]))))),
    h("div", {}, h("h3", {}, "El gràfic"), lloc, controls)));
  if (cfg.conclusio) {
    el.append(h("div", { class: "conclusio" }, respostes(`d${k}`, h("legend", {}, llegible(h("span", {}, cfg.conclusio.pregunta))), cfg.conclusio.opcions.map((o, i) => ({ text: o.text, valor: i })))));
  }
  return () => {
    if (!valors.some(Boolean)) return { be: null, text: passa > 1 ? `Posa quadrets. Cada un val ${passa}.` : "Posa un quadret per cada persona." };
    const i = valors.findIndex((v, j) => v !== bons[j]);
    if (i >= 0) return { be: false, text: `Torna a comptar: ${cfg.categories[i]}. ${valors[i] < bons[i] ? "Falten quadrets." : "Sobren quadrets."}` };
    if (!cfg.conclusio) return { be: true, text: cfg.taula ? `Cada quadret val ${passa} ${cfg.unitat}.` : `Són ${cfg.persones.length} quadrets, un per persona.` };
    const r = el.querySelector(".conclusio input:checked")?.value;
    if (r == null) return { be: null, text: "El gràfic està bé. Ara tria una resposta." };
    return { be: !!cfg.conclusio.opcions[r].be, text: cfg.conclusio.opcions[r].retro };
  };
}
