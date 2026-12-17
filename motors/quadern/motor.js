// Motor quadern: prepara, guia i registra una tasca que es fa fora de la pantalla.
// config.joc: "rols" (qui fa què) o "passos" (llista de passos i registre de mesures).
import { h, icona } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";

export function munta(el, cfg) {
  return cfg.joc === "rols" ? rols(el, cfg) : passos(el, cfg);
}

function rols(el, cfg) {
  let gir = 0;
  const lloc = h("div", { class: "rols", "aria-live": "polite" });
  const pinta = () => lloc.replaceChildren(...cfg.rols.map((_, i) => {
    const p = `Persona ${i + 1}`, r = cfg.rols[(i + gir) % cfg.rols.length];
    return h("div", { class: "rol" }, h("p", { class: "suau" }, p), h("h3", {}, r.nom), h("ul", {}, r.fa.map((t) => h("li", {}, icona("be"), llegible(h("span", {}, t))))));
  }));
  pinta();
  el.append(h("div", { class: "material" }, h("b", {}, "Us cal: "), llegible(h("span", {}, cfg.material))), lloc,
    h("button", { type: "button", class: "boto", onclick: () => { gir = (gir + 1) % cfg.rols.length; pinta(); } }, icona("revisa"), "Canvieu els papers"));
}

function passos(el, cfg) {
  const caselles = cfg.passos.map(() => h("input", { type: "checkbox" }));
  const camps = cfg.registre.files.map(() => cfg.registre.columnes.map(() => h("input", { type: "number", inputmode: "numeric", min: 0 })));
  el.append(h("ol", { class: "passos" }, cfg.passos.map((t, i) => h("li", {}, h("label", { class: "opcio" }, caselles[i], llegible(h("span", {}, t)))))),
    h("h3", {}, cfg.registre.titol), h("div", { class: "registreParella" }, cfg.registre.files.map((f, i) => h("fieldset", {}, h("legend", {}, f),
      cfg.registre.columnes.map((c, j) => h("label", { class: "omple" }, h("span", {}, c), camps[i][j]))))));
  return () => {
    const falta = caselles.findIndex((c) => !c.checked);
    if (falta >= 0) return { be: null, text: `Us falta el pas ${falta + 1}. Marqueu-lo quan estigui fet.` };
    if (camps.flat().some((c) => !(Number(c.value) > 0))) return { be: null, text: "Escriviu tots els nombres al quadern." };
    const [a, b] = camps.map((f) => Number(f.at(-1).value));
    return { be: true, text: a === b ? cfg.retro.iguals : cfg.retro.diferents };
  };
}
