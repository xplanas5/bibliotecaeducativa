// Xarxa d'éssers vius: què passa si un desapareix. Els efectes es declaren al JSON, amb el perquè.
// config: especies [{ nom, x, y, menja: [noms] }], efectes { nom: { altre: ["+" | "-" | "=", perquè] } }, treu (exercici).
import { h, s, icona } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";

const DIU = { "+": "N'hi haurà més", "-": "N'hi haurà menys", "=": "Gairebé igual" };
let comptador = 0;

function dibuix(especies, fora) {
  const on = Object.fromEntries(especies.map((e) => [e.nom, e])), k = ++comptador;
  return h("div", { class: "xarxaLloc", tabindex: "0", role: "region", "aria-label": "Qui menja què" }, s("svg", { viewBox: "0 0 560 350", "aria-hidden": "true" },
    s("defs", {}, s("marker", { id: `punta${k}`, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, s("path", { d: "M0 0 10 5 0 10Z", class: "puntaX" }))),
    especies.flatMap((e) => (e.menja || []).map((m) => {
      const a = on[m], r = Math.min(74 / Math.abs(e.x - a.x), 29 / Math.abs(e.y - a.y)); // on el fil surt de la caixa
      return s("path", { d: `M${a.x + (e.x - a.x) * r} ${a.y + (e.y - a.y) * r}L${e.x - (e.x - a.x) * r} ${e.y - (e.y - a.y) * r}`, class: fora && [m, e.nom].includes(fora) ? "fil trencat" : "fil", "marker-end": `url(#punta${k})` });
    })),
    especies.map((e) => s("g", { class: e.nom === fora ? "node absent" : "node" }, s("rect", { x: e.x - 68, y: e.y - 23, width: 136, height: 46, rx: 12 }), s("text", { x: e.x, y: e.y + 6 }, e.nom)))));
}

export function munta(el, cfg, { mode }) {
  const { especies, efectes } = cfg, menja = especies.filter((e) => e.menja);
  const text = h("details", { class: "quiMenja" }, h("summary", {}, "Qui menja què?"), h("ul", {}, menja.map((e) => h("li", {}, llegible(h("span", {}, `${e.nom}: ${e.menja.join(" i ")}.`))))));
  const lloc = h("div", {});
  if (mode === "explora") {
    const surt = h("div", { "aria-live": "polite" }), botons = Object.keys(efectes).map((nom) => h("button", { type: "button", class: "boto", "aria-pressed": "false", onclick: (e) => {
      botons.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
      lloc.replaceChildren(dibuix(especies, nom));
      surt.replaceChildren(h("ul", { class: "efectes" }, Object.entries(efectes[nom]).map(([altre, [signe, per]]) => h("li", {}, h("b", {}, `${altre}: ${DIU[signe].toLowerCase()}. `), llegible(h("span", {}, per))))));
    } }, nom));
    lloc.append(dibuix(especies));
    el.append(h("p", { class: "suau" }, "La fletxa va de l'aliment cap a qui se'l menja."), lloc, text, h("h3", {}, "Què passa si desapareix?"), h("div", { class: "fitxes triaEnt" }, botons), surt);
    return undefined;
  }
  const bons = efectes[cfg.treu], k = ++comptador;
  lloc.append(dibuix(especies, cfg.treu));
  const files = Object.keys(bons).map((nom, i) => h("fieldset", { class: "prediu" }, h("legend", {}, nom), h("div", {}, Object.entries(DIU).map(([v, t]) =>
    h("label", { class: "opcio" }, h("input", { type: "radio", name: `x${k}-${i}`, value: v }), h("span", {}, t))))));
  el.append(lloc, text, h("p", { class: "absentText" }, icona("info"), h("b", {}, `Ha desaparegut: ${cfg.treu}`)), ...files);
  return () => {
    const tries = files.map((f) => f.querySelector("input:checked")?.value);
    if (tries.includes(undefined)) return { be: null, text: "Digues què passa amb cada ésser viu." };
    const noms = Object.keys(bons), i = noms.findIndex((n, j) => bons[n][0] !== tries[j]);
    return i < 0 ? { be: true, text: cfg.retro } : { be: false, text: `${noms[i]}: ${bons[noms[i]][1]}` };
  };
}
