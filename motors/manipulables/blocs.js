// Blocs de base deu: centenes, desenes i unitats, fins al 199.
// config: objectiu, minim (cal la manera amb menys peces), maneres (quantes representacions), noms.
import { h } from "../../nucli/comu.js";

const VALOR = { c: 100, d: 10, u: 1 };
const MAXIM = { c: 1, d: 19, u: 25 };

export function munta(el, cfg, { mode }) {
  const noms = { c: ["centena", "centenes"], d: ["desena", "desenes"], u: ["unitat", "unitats"], ...cfg.noms };
  const tipus = cfg.centenes ? ["c", "d", "u"] : ["d", "u"];
  const n = { c: 0, d: 0, u: 0 };
  const desades = [];
  const total = () => tipus.reduce((t, k) => t + n[k] * VALOR[k], 0);
  const descriu = (x) => tipus.filter((k) => x[k]).map((k) => `${x[k]} ${noms[k][x[k] === 1 ? 0 : 1]}`).join(" i ") || "Cap peça";

  const taula = h("div", { class: "taulaBlocs" });
  const resum = h("p", { class: "resumBlocs", "aria-live": "polite" });
  const llista = h("ul", { class: "maneres" });
  const boto = (text, fn, actiu = true) => h("button", { type: "button", class: "boto", disabled: !actiu, onclick: fn }, text);
  const afegeix = h("div", { class: "fitxes" }, tipus.map((k) => boto(`+ 1 ${noms[k][0]}`, () => { if (n[k] < MAXIM[k]) { n[k]++; pinta(); } })));
  const agrupaD = boto(`Canvia 10 ${noms.u[1]} per 1 ${noms.d[0]}`, () => { n.u -= 10; n.d++; pinta(agrupaD); });
  const trencaD = boto(`Obre 1 ${noms.d[0]}`, () => { n.d--; n.u += 10; pinta(trencaD); });
  const agrupaC = boto(`Canvia 10 ${noms.d[1]} per 1 ${noms.c[0]}`, () => { n.d -= 10; n.c++; pinta(agrupaC); });
  const buida = boto("Buida la taula", () => { n.c = n.d = n.u = 0; pinta(buida); });
  const desa = cfg.maneres && boto("Desa aquesta manera", () => {
    if (desades.length < 4) desades.push({ ...n });
    llista.replaceChildren(...desades.map((x) => h("li", {}, descriu(x))));
  });

  function pinta(origen) {
    taula.replaceChildren(...tipus.map((k) => h("div", { class: `zona zona-${k}`, role: "group", "aria-label": noms[k][1] },
      Array.from({ length: n[k] }, () => h("button", { type: "button", class: `bloc bloc-${k}`, "aria-label": `Treu 1 ${noms[k][0]}`, onclick: () => {
        n[k]--;
        pinta();
        (taula.querySelector(`.bloc-${k}`) || afegeix.children[tipus.indexOf(k)]).focus();
      } })))));
    resum.replaceChildren(descriu(n), mode === "explora" ? h("b", {}, ` = ${total()}`) : "");
    agrupaD.disabled = n.u < 10 || n.d >= MAXIM.d;
    trencaD.disabled = n.d < 1 || n.u + 10 > MAXIM.u;
    agrupaC.disabled = n.d < 10 || n.c >= MAXIM.c;
    buida.disabled = !(n.c + n.d + n.u);
    if (origen?.disabled) afegeix.firstChild.focus();
  }
  pinta();
  el.append(afegeix, taula, resum, h("div", { class: "fitxes" }, agrupaD, trencaD, cfg.centenes && agrupaC, buida), desa ? h("div", { class: "desaManera" }, desa, llista) : "");

  return () => {
    if (cfg.maneres) {
      const bones = new Set(desades.filter((x) => tipus.reduce((t, k) => t + x[k] * VALOR[k], 0) === cfg.objectiu).map((x) => tipus.map((k) => x[k]).join()));
      if (!desades.length) return { be: null, text: "Fes una manera i desa-la." };
      if (!bones.size) return { be: false, text: `Cap de les desades suma ${cfg.objectiu}. Compta de deu en deu.` };
      if (bones.size < cfg.maneres) return { be: false, text: "Ja en tens una. Obre una peça de deu i desa'n una altra." };
      return { be: true, text: `El ${cfg.objectiu} es pot fer de moltes maneres.` };
    }
    const t = total();
    if (!t) return { be: null, text: "Posa peces a la taula." };
    if (t !== cfg.objectiu) return { be: false, text: `Has fet ${t}. ${t < cfg.objectiu ? "Encara falten peces." : "Hi ha massa peces."}` };
    if (cfg.minim && (n.u >= 10 || (cfg.centenes && n.d >= 10))) return { be: false, text: `Són ${t}, però pots canviar 10 peces per 1.` };
    return { be: true, text: `${tipus.filter((k) => n[k]).map((k) => n[k] * VALOR[k]).join(" + ")} = ${t}` };
  };
}
