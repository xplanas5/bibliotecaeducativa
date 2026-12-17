// Inventor de problemes: es tria una història, uns nombres i una pregunta, i es mira si es pot resoldre.
// config: histories [{ nom, text, dades: [[clau, nom, valor]], preguntes: [{ text, op, perque }] }], vull { op, resultat }.
// Sense `op` la pregunta no es pot respondre, i `perque` ho explica.
import { h, nombre } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";
import { campNombre, respostes } from "../../nucli/exercicis.js";

const OPS = {
  "a + b": (a, b) => a + b, "a - b": (a, b) => a - b, "a × b": (a, b) => a * b, "a : b": (a, b) => a / b,
  "a × b + c": (a, b, c) => a * b + c, "a × b - c": (a, b, c) => a * b - c, "c - a × b": (a, b, c) => c - a * b,
  "(a + b) × c": (a, b, c) => (a + b) * c, "a × b : c": (a, b, c) => (a * b) / c,
};
let comptador = 0;

export function munta(el, cfg, { mode, mostra }) {
  const k = ++comptador;
  const histories = cfg.histories.map((hi, i) => {
    const camps = hi.dades.map(([clau, nom, valor]) => ({ clau, nom, ...campNombre({ min: 1, value: valor }) }));
    const enunciat = h("p", { class: "enunciat" });
    const cos = h("div", { class: "historia", hidden: i > 0 }, h("h3", {}, "Els nombres"), h("div", { class: "nombresHist" }, camps.map((c) => h("label", {}, h("span", {}, c.nom), c.camp))),
      respostes(`inv${k}-${i}`, h("legend", {}, "La pregunta"), hi.preguntes.map((p, j) => ({ text: p.text, valor: j }))), h("h3", {}, "El teu problema"), enunciat);
    const pregunta = () => hi.preguntes[cos.querySelector("input[type=radio]:checked")?.value];
    const vals = () => Object.fromEntries(camps.map((c) => [c.clau, c.valor()]));
    const pinta = () => {
      const v = vals();
      enunciat.replaceChildren(llegible(h("span", {}, `${hi.text.replace(/\{(\w)\}/g, (_, x) => (v[x] == null ? "?" : nombre(v[x])))} ${pregunta()?.text || ""}`)));
    };
    cos.addEventListener("input", pinta);
    pinta();
    return { nom: hi.nom, cos, pregunta, vals };
  });
  let actual = histories[0];
  const botons = histories.map((x) => h("button", { type: "button", class: "boto", "aria-pressed": String(x === actual), onclick: () => {
    actual = x;
    histories.forEach((y, i) => { y.cos.hidden = y !== x; botons[i].setAttribute("aria-pressed", String(y === x)); });
  } }, x.nom));
  el.append(h("h3", {}, "La història"), h("div", { class: "fitxes triaCami" }, botons), ...histories.map((x) => x.cos));

  const comprova = () => {
    const p = actual.pregunta(), v = actual.vals(), vull = cfg.vull || {};
    if (Object.values(v).some((x) => x == null || x <= 0)) return { be: null, text: "Escriu tots els nombres. Han de ser més grans que zero." };
    if (!p) return { be: null, text: "Tria una pregunta." };
    if (!p.op) return { be: false, text: p.perque };
    const r = OPS[p.op](v.a, v.b, v.c), expr = p.op.replace(/[abc]/g, (x) => nombre(v[x]));
    if (r < 0) return { be: false, text: `${expr} no es pot fer en aquesta història. Canvia els nombres.` };
    if (r % 1) return { be: false, text: `${expr} no dona just. Canvia els nombres perquè es pugui repartir.` };
    if (vull.op && p.op !== vull.op) return { be: false, text: `Es pot resoldre: ${expr} = ${nombre(r)}. Però es demana una altra operació.` };
    if (vull.resultat != null && r !== vull.resultat) return { be: false, text: `${expr} = ${nombre(r)}. Canvia els nombres perquè doni ${vull.resultat}.` };
    return { be: true, text: `Es pot resoldre: ${expr} = ${nombre(r)}.` };
  };
  if (mode !== "explora") return comprova;
  el.append(h("button", { type: "button", class: "boto fort", onclick: () => { const r = comprova(); mostra(r.be, r.text); } }, "Es pot resoldre?"));
  return undefined;
}
