// Comptador de posicions: cada columna suma o resta una unitat del seu ordre, també amb decimals.
// config: valor, ordres (p. ex. [1000, 100, 10, 1] o [1, 0.1, 0.01]), max, objectiu, maxMoviments.
import { h, nombre } from "../../nucli/comu.js";

const NOMS = { 1000: "Milers", 100: "Centenes", 10: "Desenes", 1: "Unitats", 0.1: "Dècimes", 0.01: "Centèsimes", 0.001: "Mil·lèsimes" };
const UN = { 1000: "1 miler", 100: "1 centena", 10: "1 desena", 1: "1 unitat", 0.1: "1 dècima", 0.01: "1 centèsima", 0.001: "1 mil·lèsima" };

export function munta(el, cfg, { mode, mostra }) {
  // Es treballa en enters de l'ordre més petit per evitar errors de coma flotant.
  const { ordres } = cfg, petit = ordres.at(-1), enter = (x) => Math.round(x / petit);
  const max = enter(cfg.max);
  let v = enter(cfg.valor), moviments = 0;
  const text = h("p", { class: "compteRecta", "aria-live": "polite" });
  const xifres = ordres.map(() => h("span", { class: "xifra", "aria-hidden": "true" }));
  const xifra = (x, i) => (i ? Math.floor(x / enter(ordres[i])) % 10 : Math.floor(x / enter(ordres[0])));
  const plural = () => `${moviments} ${moviments === 1 ? "moviment" : "moviments"}`;
  const pinta = (abans = v) => {
    xifres.forEach((x, i) => { x.textContent = xifra(v, i); x.classList.toggle("canviada", xifra(v, i) !== xifra(abans, i)); });
    text.textContent = `${nombre(v * petit)}${mode === "explora" ? "" : ` (${plural()})`}`;
  };
  const mou = (ordre, d) => {
    const nou = v + d * enter(ordre);
    if (nou < 0 || nou > max) return mostra(null, `Aquest comptador va del 0 al ${nombre(cfg.max)}.`);
    const abans = v;
    v = nou; moviments++;
    return pinta(abans);
  };
  const boto = (o, d) => h("button", { type: "button", class: "boto rodo", "aria-label": `${d > 0 ? "Suma" : "Resta"} ${UN[o]}`, onclick: () => mou(o, d) }, d > 0 ? "+" : "-");
  el.append(h("div", { class: "comptador", style: `--cols:${ordres.length}` }, ordres.map((o, i) =>
    h("div", { class: "ordre" }, h("span", { class: "nomOrdre" }, NOMS[o]), boto(o, 1), h("span", { class: `${o === 1 && petit < 1 ? "comaDesp" : ""}` }, xifres[i]), boto(o, -1)))), text,
  h("button", { type: "button", class: "boto", onclick: () => { v = enter(cfg.valor); moviments = 0; pinta(); } }, "Torna al principi"));
  pinta();
  if (mode === "explora") return undefined;
  return () => {
    const fi = nombre(cfg.objectiu);
    if (!moviments) return { be: null, text: "Toca els botons de més i menys." };
    if (v !== enter(cfg.objectiu)) return { be: false, text: `Ets al ${nombre(v * petit)}. Has d'arribar al ${fi}.` };
    if (moviments > cfg.maxMoviments) return { be: false, text: `Hi has arribat amb ${plural()}. Es pot fer amb ${cfg.maxMoviments}. Torna al principi i prova-ho.` };
    return { be: true, text: cfg.retro || `Del ${nombre(cfg.valor)} al ${fi} amb ${plural()}.` };
  };
}
