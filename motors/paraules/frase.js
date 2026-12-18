// Construir frases amb peces i veure si concorden en gènere, nombre i persona.
// config: caselles [{ nom, opcions: [{ text, g, n, p }] }], inici [índexs], objectiu { n, g, p, conte: [text] }, retro.
// Cada tret (g, n, p) l'han de compartir totes les peces que el tenen.
import { h, icona } from "../../nucli/comu.js";
import { llegible, botoEscolta } from "../../nucli/veu.js";

const TRET = { g: "gènere", n: "nombre", p: "persona" };
const VALOR = { m: "masculí", f: "femení", s: "singular", p: "plural", 1: "primera", 2: "segona", 3: "tercera" };
let comptador = 0;

export function desacord(peces) {
  for (const t of Object.keys(TRET)) {
    const amb = peces.filter((x) => x[t] != null);
    const diferent = amb.find((x) => String(x[t]) !== String(amb[0][t]));
    if (diferent) return { tret: t, a: amb[0], b: diferent };
  }
  return null;
}

export function munta(el, cfg, { mode }) {
  const k = ++comptador, tria = (cfg.inici || cfg.caselles.map(() => 0)).slice();
  const text = h("p", { class: "fraseFeta" }), estat = h("p", { class: "estatFrase", "aria-live": "polite" });
  const peces = () => cfg.caselles.map((c, i) => c.opcions[tria[i]]);
  const pinta = () => {
    const fr = peces().map((x) => x.text).join(" ").replace(/ ([.,?!])/g, "$1");
    text.replaceChildren(llegible(h("span", {}, fr[0].toUpperCase() + fr.slice(1) + (cfg.final || ""))));
    const d = desacord(peces());
    estat.className = `estatFrase ${d ? "fora" : "dins"}`;
    estat.replaceChildren(icona(d ? "revisa" : "be"), h("span", {}, d ? `«${d.a.text}» i «${d.b.text}» no concorden en ${TRET[d.tret]}.` : "Totes les peces concorden."));
  };
  const selects = cfg.caselles.map((c, i) => {
    const s = h("select", { id: `fr${k}-${i}`, onchange: () => { tria[i] = Number(s.value); } }, c.opcions.map((o, j) => h("option", { value: j }, o.text)));
    s.value = String(tria[i]);
    return h("div", { class: "peca" }, h("label", { for: `fr${k}-${i}` }, c.nom), s);
  });
  const sortida = h("div", { class: "sortidaFrase" });
  const refresca = () => { pinta(); sortida.replaceChildren(text, botoEscolta(text.firstChild)); };
  el.append(h("div", { class: "peces" }, selects), sortida, estat);
  el.querySelectorAll("select").forEach((s) => s.addEventListener("change", refresca));
  refresca();
  if (mode === "explora") return undefined;
  const o = cfg.objectiu || {};
  return () => {
    const p = peces(), d = desacord(p);
    if (d) return { be: false, text: `«${d.a.text}» i «${d.b.text}» no concorden en ${TRET[d.tret]}. Canvia'n una.` };
    for (const t of Object.keys(TRET)) {
      const v = p.find((x) => x[t] != null)?.[t];
      if (o[t] != null && String(v) !== String(o[t])) return { be: false, text: `La frase concorda, però l'has de posar en ${VALOR[o[t]]}.` };
    }
    const falta = (o.conte || []).find((x) => !p.some((y) => y.text === x));
    if (falta) return { be: false, text: `Concorda, però la frase ha de fer servir «${falta}».` };
    return { be: true, text: cfg.retro || "Totes les peces concorden." };
  };
}
