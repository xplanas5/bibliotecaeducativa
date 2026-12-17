// Màquina de regles: entra un nombre i en surt un altre (entra × a + b).
// Explora: es veu la figura i la taula creix. Exercici: es busca la regla a partir d'exemples i es prediu un cas llunyà.
// config: a, b, noms [entrada, sortida], exemples, demana.
import { h, s } from "../../nucli/comu.js";
import { pas, campNombre } from "../../nucli/exercicis.js";

/** Taules en fila: dues cadires per taula i una a cada punta. */
const taules = (n) => s("svg", { viewBox: `0 0 ${n * 50 + 60} 110`, style: `width:${(n * 50 + 60) / 16}rem`, class: "taulesFig", "aria-hidden": "true" },
  Array.from({ length: n }, (_, i) => [s("rect", { x: 31 + i * 50, y: 32, width: 48, height: 46, class: "taulaFig" }), s("circle", { cx: 55 + i * 50, cy: 16, r: 10 }), s("circle", { cx: 55 + i * 50, cy: 94, r: 10 })]).flat(),
  s("circle", { cx: 15, cy: 55, r: 10 }), s("circle", { cx: n * 50 + 45, cy: 55, r: 10 }));

export function munta(el, cfg, { mode }) {
  const f = (n) => cfg.a * n + cfg.b, noms = cfg.noms;
  const fila = (n) => h("tr", {}, h("td", {}, String(n)), h("td", {}, String(f(n))));
  const cos = h("tbody", {});
  const taula = h("table", { class: "taulaMaq" }, h("thead", {}, h("tr", {}, noms.map((x) => h("th", { scope: "col" }, x)))), cos);
  if (mode === "explora") {
    const lloc = h("div", { class: "figuraLloc", tabindex: "0", role: "region", "aria-label": "Dibuix" }), vist = new Set();
    const pinta = (n) => {
      vist.add(n);
      lloc.replaceChildren(taules(n));
      cos.replaceChildren(...[...vist].sort((x, y) => x - y).map(fila));
    };
    el.append(pas(noms[0], 1, 1, 8, pinta).el, lloc, taula);
    pinta(1);
    return undefined;
  }
  cos.append(...cfg.exemples.map(fila));
  const regla = h("p", { class: "resumBlocs", "aria-live": "polite" });
  const per = pas("Multiplica per", 1, 0, 12, () => diu()), mes = pas("I suma", 0, 0, 12, () => diu());
  function diu() { regla.textContent = `${noms[0]} × ${per.valor()} + ${mes.valor()}`; }
  diu();
  el.append(h("div", { class: "maquinaLloc" }, taula, h("div", {}, h("h3", {}, "La teva regla"), per.el, mes.el, regla)));
  const { camp, valor } = campNombre();
  if (cfg.demana) el.append(h("label", { class: "omple" }, `${noms[0]}: ${cfg.demana}. ${noms[1]}:`, camp));
  return () => {
    const g = (n) => per.valor() * n + mes.valor();
    const mal = cfg.exemples.find((n) => g(n) !== f(n));
    if (mal != null) return { be: false, text: `Amb ${mal}, la teva regla dona ${g(mal)} i ha de donar ${f(mal)}. Mira quant creix cada vegada.` };
    if (!cfg.demana) return { be: true, text: `Cada pas en suma ${cfg.a}. Per això es multiplica per ${cfg.a}.` };
    if (valor() == null) return { be: null, text: `La regla funciona! Ara fes-la servir per al ${cfg.demana}.` };
    if (valor() !== f(cfg.demana)) return { be: false, text: `La regla és bona. Torna a calcular ${cfg.demana} × ${cfg.a} + ${cfg.b}.` };
    return { be: true, text: `${cfg.demana} × ${cfg.a} + ${cfg.b} = ${f(cfg.demana)}` };
  };
}
