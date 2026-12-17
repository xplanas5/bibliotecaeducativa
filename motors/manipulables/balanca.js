// Balança de dos plats per treballar =, > i <. Les peces porten el pes en quilos.
// config: peses, esquerra i dreta (peces fixes), caixa (pes amagat a l'esquerra), preguntaCaixa, errors.
import { h, s } from "../../nucli/comu.js";

const suma = (a) => a.reduce((x, y) => x + y, 0);

export function munta(el, cfg, { mode }) {
  const fixes = [cfg.esquerra || [], cfg.dreta || []];
  const meves = [[], []];
  const pes = (i) => suma(fixes[i]) + suma(meves[i]) + (i === 0 ? cfg.caixa || 0 : 0);
  const braç = h("div", { class: "dibuixBalanca" });
  const text = h("p", { class: "signe", "aria-live": "polite" });
  const plats = [0, 1].map(() => h("div", { class: "plat" }));
  const NOMS = ["Plat esquerre", "Plat dret"];

  function peça(v, i, j) {
    const cos = `${v} kg`;
    if (j == null) return h("span", { class: "pesa fixaPes" }, cos);
    return h("button", { type: "button", class: "pesa", "aria-label": `Treu ${cos}`, onclick: () => {
      meves[i].splice(j, 1);
      pinta();
      el.querySelector(`[data-plat="${i}"] button`)?.focus();
    } }, cos);
  }
  function pinta() {
    const [a, b] = [pes(0), pes(1)], g = Math.max(-12, Math.min(12, (b - a) * 2));
    const r = (g * Math.PI) / 180, dx = 150 * Math.cos(r), dy = 150 * Math.sin(r);
    const plat = (x, y) => [s("path", { d: `M${x} ${y}l-46 62h92Z`, class: "cordes" }), s("path", { d: `M${x - 54} ${y + 62}h108q-10 22-54 22t-54-22Z`, class: "platBal" })];
    braç.replaceChildren(s("svg", { viewBox: "0 0 440 190", "aria-hidden": "true" },
      s("path", { d: "M214 50h12v118h44v14H170v-14h44Z", class: "peuBal" }),
      s("path", { d: `M${220 - dx} ${50 - dy}L${220 + dx} ${50 + dy}`, class: "barraBal" }), s("circle", { cx: 220, cy: 50, r: 10, class: "peuBal" }),
      plat(220 - dx, 50 - dy), plat(220 + dx, 50 + dy)));
    plats.forEach((p, i) => p.replaceChildren(...(i === 0 && cfg.caixa ? [h("span", { class: "pesa caixaPes" }, "Caixa ?")] : []),
      ...fixes[i].map((v) => peça(v)), ...meves[i].map((v, j) => peça(v, i, j))));
    const signe = a === b ? "=" : a > b ? ">" : "<";
    const paraules = a === b ? "pesen igual" : a > b ? "l'esquerre pesa més" : "el dret pesa més";
    text.replaceChildren(h("b", {}, cfg.caixa ? signe : `${a} ${signe} ${b}`), ` Els plats: ${paraules}.`);
    if (cfg.amagaSigne) text.replaceChildren();
  }
  const pots = mode === "explora" ? [0, 1] : [1];
  el.append(braç, h("div", { class: "plats" }, [0, 1].map((i) => h("div", { "data-plat": i }, h("h3", {}, NOMS[i]), plats[i],
    pots.includes(i) && h("div", { class: "fitxes", role: "group", "aria-label": `Afegeix al ${NOMS[i].toLowerCase()}` }, cfg.peses.map((v) =>
      h("button", { type: "button", class: "boto", "aria-label": `Afegeix ${v} kg al ${NOMS[i].toLowerCase()}`, onclick: () => { if (meves[i].length < 8) { meves[i].push(v); pinta(); } } }, `+ ${v} kg`)))))), text);
  let camp;
  if (cfg.preguntaCaixa) {
    camp = h("input", { type: "number", inputmode: "numeric", min: 0 });
    el.append(h("label", { class: "omple", style: "margin-top:16px" }, cfg.preguntaCaixa, camp, "kg"));
  }
  pinta();
  if (mode === "explora") return undefined;

  return () => {
    const [a, b] = [pes(0), pes(1)];
    if (!meves[1].length) return { be: null, text: "Posa peces al plat dret." };
    if (a !== b) return { be: false, text: `Encara no hi ha equilibri. El plat dret pesa ${b < a ? "menys" : "massa"}.` };
    if (!camp) return { be: true, text: `${suma(fixes[0])} = ${[...fixes[1], ...meves[1]].join(" + ")}` };
    if (camp.value === "") return { be: null, text: "Hi ha equilibri! Ara escriu quant pesa la caixa." };
    const v = Number(camp.value);
    if (v === cfg.caixa) return { be: true, text: `${cfg.caixa} + ${suma(fixes[0])} = ${b}` };
    return { be: false, text: v === b ? `${b} kg és tot el plat. Treu-ne els ${suma(fixes[0])} kg de fora.` : "Mira quant pesa cada plat i torna-ho a pensar." };
  };
}
