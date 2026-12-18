// Revisar un text: es marquen les paraules que estan malament i se'n tria la correcció.
// config: text (paraules separades per espais), errors [{ mot (com surt al text), opcions: [text], bona: índex, motiu }], retro.
// A Explora, cada marca diu de seguida si és un error i per què.
import { h, icona } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";

export function munta(el, cfg, { mode }) {
  const explora = mode === "explora", mots = cfg.text.split(" ");
  const err = Object.fromEntries(cfg.errors.map((e) => [e.mot, e]));
  const marcats = new Map(), avis = h("div", { "aria-live": "polite" }), arreglos = h("div", { class: "arreglos" });
  const text = h("p", { class: "textRevisa", "data-llegible": "" });
  const botons = mots.map((m, i) => h("button", { type: "button", class: "mot-r", "aria-pressed": "false", onclick: () => alterna(i) }, m));
  botons.forEach((b, i) => text.append(b, i < mots.length - 1 ? " " : ""));
  function alterna(i) {
    const b = botons[i], on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    if (on) marcats.set(i, null); else marcats.delete(i);
    const e = err[mots[i]];
    if (explora && on) avis.replaceChildren(h("p", { class: e ? "siFont" : "noFont" }, icona(e ? "be" : "info"), llegible(h("span", {}, e ? `Sí, «${mots[i]}» s'ha de corregir. ${e.motiu}` : `«${mots[i]}» està bé.`))));
    pinta();
  }
  function pinta() {
    arreglos.replaceChildren(...[...marcats.keys()].sort((a, b) => a - b).filter((i) => err[mots[i]]).map((i) => {
      const e = err[mots[i]];
      const s = h("select", { "aria-label": `Correcció de ${mots[i]}`, onchange: () => { marcats.set(i, s.value === "" ? null : Number(s.value)); } },
        h("option", { value: "" }, "Tria com s'escriu"), e.opcions.map((o, j) => h("option", { value: j }, o)));
      if (marcats.get(i) != null) s.value = String(marcats.get(i));
      return h("label", { class: "arreglo" }, h("span", {}, h("s", {}, mots[i]), " →"), s);
    }));
  }
  el.append(h("p", { class: "suau" }, explora ? "Toca les paraules que creguis que estan malament." : `Hi ha ${cfg.errors.length} errors. Toca'ls per corregir-los.`), text, avis, arreglos);
  if (explora) return undefined;
  return () => {
    const bo = [...marcats.keys()].find((i) => !err[mots[i]]);
    if (bo != null) return { be: false, text: `«${mots[bo]}» està ben escrita. Desmarca-la.` };
    const falten = cfg.errors.filter((e) => !mots.some((m, i) => m === e.mot && marcats.has(i)));
    if (falten.length) return { be: null, text: falten.length === 1 ? "Encara falta trobar un error." : `Encara falten ${falten.length} errors per trobar.` };
    const sense = cfg.errors.find((e) => marcats.get(mots.indexOf(e.mot)) == null);
    if (sense) return { be: null, text: `Tria com s'escriu «${sense.mot}».` };
    const mal = cfg.errors.find((e) => marcats.get(mots.indexOf(e.mot)) !== e.bona);
    return mal ? { be: false, text: `«${mal.mot}»: ${mal.motiu}` } : { be: true, text: cfg.retro };
  };
}
