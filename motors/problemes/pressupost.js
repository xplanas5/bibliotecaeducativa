// Pressupost: es tria una opció de cada part, es calcula cada part i després el total.
// config: grups [{ nom, cal, opcions: [{ text, preu, paquet, descompte }] }], limit, millor (cal l'opció més barata de cada part).
// cal: unitats que es necessiten. paquet: quantes en porta cada paquet (1 si no es diu; 0 vol dir preu únic per a tothom).
import { h } from "../../nucli/comu.js";
import { campNombre, igualNum, respostes } from "../../nucli/exercicis.js";

let comptador = 0;
const arrodoneix = (x) => Math.round(x * 100) / 100;
const euros = (x) => `${x % 1 ? x.toFixed(2).replace(".", ",") : x}\u00a0€`;
const paquets = (g, o) => (o.paquet === 0 ? 1 : Math.ceil((g.cal || 1) / (o.paquet || 1)));
const cost = (g, o) => arrodoneix(paquets(g, o) * o.preu * (1 - (o.descompte || 0) / 100));
const compte = (g, o) => `${paquets(g, o) > 1 ? `${paquets(g, o)} × ${euros(o.preu)}` : euros(o.preu)}${o.descompte ? ` amb un ${o.descompte}\u00a0% menys` : ""}`;

export function munta(el, cfg, { mode }) {
  const k = ++comptador, explora = mode === "explora";
  const grups = cfg.grups.map((g, i) => {
    const c = campNombre({ decimal: true, "aria-label": `Cost: ${g.nom}` }), surt = h("b", {});
    const cos = h("div", { class: "grupPres" }, respostes(`p${k}-${i}`, h("legend", {}, g.nom), g.opcions.map((o, j) => ({ text: `${o.text}: ${euros(o.preu)}`, valor: j }))),
      explora ? h("p", {}, "Cost: ", surt) : h("label", { class: "omple" }, "Cost:", c.camp, "€"));
    return { ...g, cos, surt, valor: c.valor, opcio: () => g.opcions[cos.querySelector("input[type=radio]:checked")?.value] };
  });
  const total = campNombre({ decimal: true });
  el.append(h("div", { class: "pressupost" }, grups.map((g) => g.cos)));
  if (explora) {
    const resum = h("p", { class: "resumPres", "aria-live": "polite" });
    const pinta = () => {
      let t = 0;
      grups.forEach((g) => {
        const o = g.opcio();
        if (o) t += cost(g, o);
        g.surt.textContent = !o ? "tria una opció" : compte(g, o) === euros(cost(g, o)) ? euros(cost(g, o)) : `${compte(g, o)} = ${euros(cost(g, o))}`;
      });
      t = arrodoneix(t);
      resum.textContent = `Total: ${euros(t)}. ${t <= cfg.limit ? `En sobren ${euros(arrodoneix(cfg.limit - t))}.` : `Us passeu de ${euros(arrodoneix(t - cfg.limit))}.`}`;
    };
    el.addEventListener("change", pinta);
    el.append(resum);
    pinta();
    return undefined;
  }
  if (grups.length > 1) el.append(h("label", { class: "omple totalPres" }, h("b", {}, "Total:"), total.camp, "€"));
  return () => {
    let t = 0;
    for (const g of grups) {
      const o = g.opcio();
      if (!o) return { be: null, text: `${g.nom}: tria una opció.` };
      const v = g.valor(), c = cost(g, o);
      if (v == null) return { be: null, text: `${g.nom}: calcula'n el cost.` };
      if (!igualNum(v, c)) return { be: false, text: `${g.nom}: torna-ho a calcular. Són ${compte(g, o)}.` };
      if (cfg.millor && g.opcions.some((x) => cost(g, x) < c)) return { be: false, text: `${g.nom}: el càlcul està bé, però hi ha una opció més barata.` };
      t += c;
    }
    t = arrodoneix(t);
    if (grups.length > 1) {
      if (total.valor() == null) return { be: null, text: "Les parts estan bé. Ara calcula el total." };
      if (!igualNum(total.valor(), t)) return { be: false, text: "Les parts estan bé. Torna a sumar el total." };
    }
    if (cfg.limit && t > cfg.limit) return { be: false, text: `El càlcul està bé, però ${euros(t)} passa de ${euros(cfg.limit)}. Canvia alguna opció.` };
    const parts = grups.map((g) => euros(cost(g, g.opcio()))).join(" + ");
    return { be: true, text: `${parts}${grups.length > 1 ? ` = ${euros(t)}` : ""}.${cfg.limit ? ` En sobren ${euros(arrodoneix(cfg.limit - t))}.` : ""}` };
  };
}
