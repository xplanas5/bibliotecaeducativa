// Fonts d'informació: s'investiga qui ho diu, quan i per què, i es decideix quines són fiables.
// config: pregunta, fonts [{ titol, tros, dades: { nom: text }, fiable, motiu }], retro. Totes les fonts són inventades.
import { h, icona } from "../../nucli/comu.js";
import { llegible, botoEscolta } from "../../nucli/veu.js";

export function munta(el, cfg, { mode }) {
  const explora = mode === "explora";
  const fitxes = cfg.fonts.map((f) => {
    const dades = h("div", { class: "dadesFont", "aria-live": "polite" }), marca = h("input", { type: "checkbox" }), tros = llegible(h("span", {}, f.tros));
    const b = h("button", { type: "button", class: "boto", onclick: () => {
      x.vista = true;
      b.hidden = true;
      dades.tabIndex = -1;
      dades.replaceChildren(...[h("dl", {}, Object.entries(f.dades).map(([k, v]) => [h("dt", {}, k), h("dd", {}, llegible(h("span", {}, v)))]).flat()),
        explora && h("p", { class: f.fiable ? "siFont" : "noFont" }, icona(f.fiable ? "be" : "revisa"), llegible(h("span", {}, f.motiu)))].filter(Boolean));
      dades.focus();
    } }, "Investiga la font");
    const x = { f, marca, vista: false, cos: h("li", { class: "font" }, h("h3", {}, f.titol), h("div", { class: "textCas" }, tros, botoEscolta(tros)), dades, b, !explora && h("label", { class: "opcio" }, marca, h("span", {}, "La faria servir"))) };
    return x;
  });
  el.append(h("p", { class: "preguntaFont" }, "Pregunta: ", llegible(h("b", {}, cfg.pregunta))), h("ul", { class: "fonts" }, fitxes.map((x) => x.cos)));
  if (explora) return undefined;
  return () => {
    const cal = fitxes.find((x) => !x.vista);
    if (cal) return { be: null, text: `Abans de decidir, investiga totes les fonts. Et falta «${cal.f.titol}».` };
    if (!fitxes.some((x) => x.marca.checked)) return { be: null, text: "Marca les fonts que faries servir." };
    const mal = fitxes.find((x) => x.marca.checked !== !!x.f.fiable);
    return mal ? { be: false, text: `«${mal.f.titol}»: ${mal.f.motiu}` } : { be: true, text: cfg.retro };
  };
}
