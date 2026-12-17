// Història amb decisions: cada tria té conseqüències i sempre es pot tornar enrere.
// config: inici, escenes { id: { text, opcions: [{ text, va }], final ("be" o "revisa"), retro } }.
import { h, icona } from "../../nucli/comu.js";
import { llegible, botoEscolta } from "../../nucli/veu.js";

export function munta(el, cfg, { mode, mostra }) {
  const cami = [{ id: cfg.inici }];
  const passat = h("ol", { class: "passat", "aria-label": "El que ha passat" }), ara = h("div", { class: "escena", tabindex: "-1" });
  const enrere = h("button", { type: "button", class: "boto", onclick: () => { cami.pop(); pinta(true); } }, icona("enrere"), "Torna enrere");
  function pinta(focus) {
    const e = cfg.escenes[cami.at(-1).id], t = llegible(h("span", {}, e.text));
    passat.replaceChildren(...cami.slice(1).map((c) => h("li", {}, c.tria)));
    passat.hidden = cami.length < 2;
    ara.replaceChildren(h("div", { class: "textCas" }, t, botoEscolta(t)),
      e.final ? mode === "explora" ? h("p", { class: e.final === "be" ? "siFont" : "noFont" }, icona(e.final === "be" ? "be" : "revisa"), llegible(h("span", {}, e.retro))) : "" : h("div", { class: "triesHist" }, e.opcions.map((o) => {
        const x = llegible(h("span", {}, o.text));
        return h("div", { class: "resposta" }, h("button", { type: "button", class: "opcio", onclick: () => { cami.push({ id: o.va, tria: o.text }); pinta(true); } }, x), botoEscolta(x));
      })));
    enrere.disabled = cami.length < 2;
    if (focus) ara.focus({ preventScroll: true });
    if (e.final && mode === "explora") mostra(null, "Torna enrere i prova una altra decisió. Què canvia?");
  }
  el.append(passat, ara, enrere);
  pinta(false);
  if (mode === "explora") return undefined;
  return () => {
    const e = cfg.escenes[cami.at(-1).id];
    if (!e.final) return { be: null, text: "La història encara no s'ha acabat. Tria què fas." };
    return e.final === "be" ? { be: true, text: e.retro } : { be: false, text: `${e.retro} Torna enrere i prova-ho d'una altra manera.` };
  };
}
