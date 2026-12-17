// Un mateix problema resolt per camins diferents. config: problema, camins [{ nom, passos: [{ text, resposta }] }], minim.
import { h, icona, nombre } from "../../nucli/comu.js";
import { llegible } from "../../nucli/veu.js";
import { campNombre, igualNum } from "../../nucli/exercicis.js";

export function munta(el, cfg, { mode, mostra }) {
  const fets = new Set(), minim = cfg.minim || 1;
  let actual = null;
  const camins = cfg.camins.map((c) => {
    const decimal = c.passos.some((p) => p.resposta % 1 !== 0);
    const camps = c.passos.map((p) => campNombre({ decimal, "aria-label": `Resultat de ${p.text}` }));
    const cos = h("ol", { class: "passosCami", hidden: true }, c.passos.map((p, i) => h("li", {}, llegible(h("span", {}, p.text)), h("span", { "aria-hidden": "true" }, "="), camps[i].camp)));
    return { ...c, camps, cos, boto: h("button", { type: "button", class: "boto", "aria-pressed": "false", onclick: () => obre(c.nom) }, c.nom) };
  });
  function obre(nom) {
    actual = camins.find((c) => c.nom === nom);
    camins.forEach((c) => { c.cos.hidden = c !== actual; c.boto.setAttribute("aria-pressed", String(c === actual)); });
  }
  const comprova = () => {
    if (!actual) return { be: null, text: "Tria un camí per començar." };
    const i = actual.passos.findIndex((p, j) => actual.camps[j].valor() != null && !igualNum(actual.camps[j].valor(), p.resposta));
    if (i >= 0) return { be: false, text: `Mira el pas ${i + 1}: ${actual.passos[i].text}.` };
    if (actual.camps.some((c) => c.valor() == null)) return { be: null, text: "Encara falten passos per omplir." };
    if (!fets.has(actual.nom)) { fets.add(actual.nom); actual.boto.prepend(icona("be")); }
    const r = nombre(actual.passos.at(-1).resposta);
    if (fets.size < minim) return { be: null, text: `Dona ${r}. Ara prova un altre camí. Arribarà al mateix lloc?` };
    return { be: true, text: fets.size > 1 ? `Són camins diferents i tots donen ${r}.` : `Dona ${r}. Per un altre camí també hi arribaries.` };
  };
  el.append(h("p", { class: "enunciat" }, llegible(h("b", {}, cfg.problema))), h("div", { class: "fitxes triaCami", role: "group", "aria-label": "Camins" }, camins.map((c) => c.boto)), ...camins.map((c) => c.cos));
  if (mode !== "explora") return comprova;
  el.append(h("button", { type: "button", class: "boto fort", onclick: () => { const r = comprova(); mostra(r.be, r.text); } }, "Comprova els passos"));
  return undefined;
}
