// Comparar llocs, èpoques o institucions. Explora: se'n trien dos i es comparen. Exercici: cada cas va a un lloc.
// config: llocs [{ nom, quan, aspectes: { nom: text } }], casos [{ text, lloc, retro }], retro.
import { h } from "../../nucli/comu.js";
import { llegible, botoEscolta } from "../../nucli/veu.js";

export function munta(el, cfg, { mode }) {
  const { llocs, casos } = cfg;
  if (mode === "explora") {
    const tria = [0, 1], taula = h("div", { "aria-live": "polite" });
    const grups = [0, 1].map((g) => llocs.map((l, i) => h("button", { type: "button", class: "boto", onclick: () => { tria[g] = i; pinta(); } }, l.nom)));
    const cel = (t) => { const x = llegible(h("span", {}, t)); return [x, botoEscolta(x)]; };
    function pinta() {
      grups.forEach((bs, g) => bs.forEach((b, i) => b.setAttribute("aria-pressed", String(tria[g] === i))));
      const [a, b] = tria.map((i) => llocs[i]), cap = (l) => h("th", { scope: "col" }, l.nom, l.quan && h("small", {}, l.quan));
      taula.replaceChildren(h("table", { class: "taulaComp" }, h("thead", {}, h("tr", {}, h("td", {}), cap(a), cap(b))),
        h("tbody", {}, Object.keys(llocs[0].aspectes).map((k) => h("tr", {}, h("th", { scope: "row" }, k), [a, b].map((l) => h("td", {}, h("small", { class: "nomMobil" }, l.nom), h("div", { class: "cel" }, cel(l.aspectes[k])))))))));
    }
    el.append(...["Primer", "Segon"].map((t, g) => h("div", { class: "fitxes triaEnt", role: "group", "aria-label": t }, h("b", { class: "ordreTria" }, t), grups[g])), taula);
    pinta();
    return undefined;
  }
  const files = casos.map((c) => {
    const t = llegible(h("span", {}, c.text)), sel = h("select", { "aria-label": c.text }, h("option", { value: "" }, "Tria"), llocs.map((l, i) => h("option", { value: i }, l.nom)));
    return { c, sel, cos: h("li", {}, h("div", { class: "textCas" }, t, botoEscolta(t)), sel) };
  });
  el.append(h("ul", { class: "casos" }, files.map((f) => f.cos)));
  return () => {
    const mal = files.find((f) => f.sel.value !== "" && Number(f.sel.value) !== f.c.lloc);
    if (mal) return { be: false, text: mal.c.retro };
    if (files.some((f) => f.sel.value === "")) return { be: null, text: "Encara falten casos per col·locar." };
    return { be: true, text: cfg.retro };
  };
}
