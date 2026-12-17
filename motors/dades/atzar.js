// Atzar: una bossa de boles o dos daus. Es pot repetir l'experiment moltes vegades.
// config: boles { color: quantitat } o daus: true; condicions [[a, op, b, avis]] (b: color, nombre, "total" o { part }), total,
// aposta { pregunta, opcions, minim } (primer experimenta i després raona).
import { h, nombre } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";
import { respostes, pas } from "../../nucli/exercicis.js";

let comptador = 0;
const atzarEnter = (n) => Math.floor(Math.random() * n);

export function atzar(el, cfg, mostra) {
  const colors = cfg.daus ? [] : Object.keys(cfg.boles), n = { ...cfg.boles };
  const claus = cfg.daus ? Array.from({ length: 11 }, (_, i) => i + 2) : colors;
  const total = () => colors.reduce((t, c) => t + n[c], 0);
  let sortides = {}, fetes = 0;
  const bossa = h("div", { class: "bossa", role: "img" }), taula = h("ul", { class: "barres" }), compte = h("p", { "aria-live": "polite" });

  const pintaBossa = () => {
    bossa.setAttribute("aria-label", `Bossa amb ${colors.map((c) => `${n[c]} ${c}`).join(", ")}`);
    bossa.replaceChildren(...colors.flatMap((c) => Array.from({ length: n[c] }, () => h("span", { class: `bola b-${c}`, "aria-hidden": "true" }, c.slice(0, 2)))));
  };
  const pinta = (darrera) => {
    const sostre = Math.max(1, ...claus.map((k) => sortides[k] || 0));
    compte.textContent = fetes ? `${fetes} ${fetes === 1 ? "vegada" : "vegades"}. L'última: ${darrera}.` : "Encara no ho has provat.";
    taula.replaceChildren(...claus.map((k) => {
      const v = sortides[k] || 0;
      return h("li", {}, h("span", {}, String(k)), h("span", { class: "barra" }, h("i", { class: `b-${cfg.daus ? "blava" : k}`, style: `width:${(v / sostre) * 100}%` })),
        h("span", { class: "quant" }, `${v} (${fetes ? nombre(Math.round((v / fetes) * 100)) : 0} %)`));
    }));
  };
  const esborra = () => { sortides = {}; fetes = 0; pinta(); };
  const juga = (vegades) => {
    if (!cfg.daus && !total()) return mostra(null, "La bossa és buida. Posa-hi boles.");
    let d;
    for (let i = 0; i < vegades; i++) {
      if (cfg.daus) d = 2 + atzarEnter(6) + atzarEnter(6);
      else { let r = atzarEnter(total()); d = colors.find((c) => (r -= n[c]) < 0); }
      sortides[d] = (sortides[d] || 0) + 1;
    }
    fetes += vegades;
    return pinta(d);
  };
  const prova = cfg.condicions ? null : h("div", {}, h("h3", {}, cfg.daus ? "Suma de dos daus" : "Què surt?"), !cfg.daus && h("p", { class: "suau" }, "Cada vegada, la bola torna a la bossa."),
    h("div", { class: "fitxes" }, [1, 10, 100].map((v) => h("button", { type: "button", class: "boto", onclick: () => juga(v) }, `${cfg.daus ? "Tira" : "Treu"} ${v} ${v === 1 ? "vegada" : "vegades"}`)),
      h("button", { type: "button", class: "boto", onclick: esborra }, "Torna a zero")), compte, taula);
  const controls = cfg.daus ? null : h("div", {}, h("h3", {}, "La bossa"), bossa, h("div", { class: "controlsGrafic" }, colors.map((c) => pas(c[0].toUpperCase() + c.slice(1), n[c], 0, 12, (v) => { n[c] = v; pintaBossa(); esborra(); }).el)));
  el.append(h("div", { class: "dadesLloc" }, controls, prova));
  if (!cfg.daus) pintaBossa();
  pinta();

  if (cfg.condicions) {
    return () => {
      const t = total();
      if (!t) return { be: null, text: "Posa boles a la bossa." };
      if (cfg.total && t !== cfg.total) return { be: false, text: `Hi ha ${t} boles. N'hi ha d'haver ${cfg.total}.` };
      for (const [a, op, b, avis] of cfg.condicions) {
        const vb = b === "total" ? t : typeof b === "object" ? b.part * t : typeof b === "number" ? b : n[b];
        if (!(op === "=" ? n[a] === vb : op === ">" ? n[a] > vb : n[a] < vb)) return { be: false, text: avis };
      }
      return { be: true, text: cfg.retro };
    };
  }
  if (!cfg.aposta) return undefined;
  el.append(h("div", { class: "conclusio" }, respostes(`z${++comptador}`, h("legend", {}, llegible(h("span", {}, cfg.aposta.pregunta))), cfg.aposta.opcions.map((o, i) => ({ text: o.text, valor: i })))));
  return () => {
    if (fetes < cfg.aposta.minim) return { be: null, text: `Prova-ho almenys ${cfg.aposta.minim} vegades. Ara en portes ${fetes}.` };
    const r = el.querySelector(".conclusio input:checked")?.value;
    if (r == null) return { be: null, text: "Ara tria una resposta." };
    return { be: !!cfg.aposta.opcions[r].be, text: cfg.aposta.opcions[r].retro };
  };
}
