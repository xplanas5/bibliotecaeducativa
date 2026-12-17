// Proporcionalitat: una recepta per a un nombre de persones i les quantitats per a un altre.
// config: base, persones (exercici), ingredients [{ nom, quant, unitat, fix }], retro. `fix`: no canvia amb les persones.
import { h, nombre } from "../../nucli/comu.js";
import { campNombre, igualNum, pas } from "../../nucli/exercicis.js";

export function munta(el, cfg, { mode }) {
  const { base, ingredients } = cfg;
  const per = (x, p) => (x.fix ? x.quant : (x.quant * p) / base);
  const tria = (x) => `${x.quant} ${x.unitat}`;
  const taula = (titol, cel) => h("table", { class: "taulaRec" }, h("thead", {}, h("tr", {}, h("td", {}), h("th", { scope: "col" }, `${base} persones`), h("th", { scope: "col" }, titol))),
    h("tbody", {}, ingredients.map((x, i) => h("tr", {}, h("th", { scope: "row" }, x.nom), h("td", {}, tria(x)), h("td", {}, cel(x, i))))));
  if (mode === "explora") {
    const surt = ingredients.map(() => h("b", {})), titol = h("span", {});
    const pinta = (p) => {
      titol.textContent = p === 1 ? "1 persona" : `${p} persones`;
      ingredients.forEach((x, i) => { surt[i].textContent = `${nombre(per(x, p))} ${x.unitat}`; });
    };
    el.append(pas("Persones", base, 1, 20, pinta).el, taula(titol, (_, i) => surt[i]));
    pinta(base);
    return undefined;
  }
  const p = cfg.persones, camps = ingredients.map((x) => campNombre({ decimal: true, "aria-label": `${x.nom} per a ${p} persones` }));
  el.append(taula(`${p} persones`, (x, i) => h("span", { class: "omple" }, camps[i].camp, x.unitat)));
  return () => {
    if (camps.some((c) => c.valor() == null)) return { be: null, text: "Omple totes les caselles." };
    const i = ingredients.findIndex((x, j) => !igualNum(camps[j].valor(), per(x, p)));
    if (i < 0) return { be: true, text: cfg.retro };
    const x = ingredients[i];
    if (x.fix) return { be: false, text: `${x.nom}: pensa-hi. Canvia de debò quan hi ha més persones?` };
    if (igualNum(camps[i].valor(), x.quant + p - base)) return { be: false, text: `${x.nom}: has sumat les persones que falten. Cal multiplicar, no sumar.` };
    return { be: false, text: `${x.nom}: calcula primer quant toca a una persona.` };
  };
}
