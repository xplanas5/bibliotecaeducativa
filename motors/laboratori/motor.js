// Motor laboratori: dos tests, variables, predicció, mesura i registre.
// Els resultats surten del model declarat al JSON: inici + base × producte dels factors.
import { h, s } from "../../nucli/comu.js";
import { respostes } from "../../nucli/exercicis.js";
import { llegible } from "../../nucli/veu.js";

let comptador = 0;

const factor = (cfg, tria, clau) => cfg.variables.reduce((p, v) => p * v.opcions[tria[v.id]].efecte[clau], 1);
const mesura = (cfg, tria, clau) => Math.min(cfg.mesures[clau].maxim ?? Infinity, Math.round((cfg.mesures[clau].inici || 0) + cfg.mesures[clau].base * factor(cfg, tria, clau)));

function barreja(a, b, t) {
  const canal = (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t);
  return `rgb(${canal(1)} ${canal(3)} ${canal(5)})`;
}

/** Planta: l'alçada i les fulles venen de les mesures; el color i la inclinació, de la vitalitat. */
function planta(alcada, fulles, vital, llum) {
  const alt = 12 + alcada * 3.6, terra = 148, color = barreja("#D9C76A", "#3D8B45", vital);
  const pas = (alt - 10) / Math.max(fulles, 1);
  const [corba, punta] = vital < 0.1 ? [98, 112] : vital < 0.3 ? [94, 84] : [84, 80];
  return s("svg", { viewBox: "0 0 160 200", class: "test", "aria-hidden": "true" },
    s("rect", { width: 160, height: 200, rx: 10, fill: { fosc: "#3B4450", ombra: "#C9D4D8", sol: "#FFF1C4" }[llum] }),
    llum === "sol" && s("circle", { cx: 134, cy: 26, r: 14, fill: "#F2B84B" }),
    s("path", { d: `M80 ${terra}Q${corba} ${terra - alt / 2} ${punta} ${terra - alt}`, fill: "none", stroke: color, "stroke-width": 5, "stroke-linecap": "round" }),
    Array.from({ length: fulles }, (_, i) => s("path", { d: "M0 0C8-14 26-14 32-4 24 6 8 8 0 0Z", fill: color,
      transform: `translate(82 ${terra - 8 - pas * (i + 0.6)}) scale(${i % 2 ? -1 : 1} 1)` })),
    s("path", { d: "M48 146h64l-8 44H56Z", fill: "#B5623C" }), s("path", { d: "M44 140h72v11H44Z", fill: "#CC7A50" }));
}

/** Got amb termòmetre: l'embolcall i la tapa surten de les variables. */
function got(graus, tria) {
  const nivell = (graus / 100) * 110;
  return s("svg", { viewBox: "0 0 160 200", class: "test", "aria-hidden": "true" },
    s("rect", { width: 160, height: 200, rx: 10, fill: "#E4EEF3" }),
    s("path", { d: "M30 60h76l-8 112H38Z", fill: tria.got === "metall" ? "#AEB8C0" : "#D9B68A", stroke: "#4A5560", "stroke-width": 3 }),
    tria.roba !== "res" && s("path", { d: "M32 84h72l-6 72H38Z", fill: tria.roba === "llana" ? "#B5482F" : "#F3F0E6", stroke: "#4A5560", "stroke-width": 2, "stroke-dasharray": tria.roba === "llana" ? "5 4" : "none" }),
    tria.tapa === "si" && s("path", { d: "M24 48h88v13H24Z", fill: "#4A5560" }),
    s("rect", { x: 124, y: 40, width: 14, height: 122, rx: 7, fill: "#fff", stroke: "#4A5560", "stroke-width": 2 }),
    s("rect", { x: 128, y: 158 - nivell, width: 6, height: nivell, fill: "#C8443C" }), s("circle", { cx: 131, cy: 168, r: 12, fill: "#C8443C", stroke: "#4A5560", "stroke-width": 2 }));
}

/** Objecte dins de l'aigua: la mida surt del volum i la profunditat, de la part submergida. */
function aigua(submergit, tria, fet) {
  const m = { petit: 34, mitja: 48, gran: 66 }[tria.volum], linia = 70, y = !fet ? 14 : submergit >= 100 ? 190 - m : linia - m * (1 - submergit / 100);
  return s("svg", { viewBox: "0 0 160 200", class: "test", "aria-hidden": "true" },
    s("rect", { width: 160, height: 200, rx: 10, fill: "#E4EEF3" }), s("path", { d: `M8 ${linia}H152V192H8Z`, fill: "#8CC1DE" }),
    s("rect", { x: 80 - m / 2, y, width: m, height: m, rx: tria.forma === "bola" ? m / 2 : 5, fill: { poca: "#E9C46A", mitjana: "#C98A4B", molta: "#7A4B2A" }[tria.massa], stroke: "#1F2933", "stroke-width": 2 }),
    s("path", { d: `M8 ${linia}H152`, stroke: "#2F6FB0", "stroke-width": 3 }));
}

const DIBUIXOS = {
  planta: (r, t, fet, cfg) => planta(r[0], fet ? r[1] : 2, fet ? Math.min(1, factor(cfg, t, Object.keys(cfg.mesures)[1])) : 0.9, t.llum),
  got: (r, t, fet) => got(fet ? r[0] : 80, t),
  aigua: (r, t, fet) => aigua(r[0], t, fet),
};

export function munta(el, cfg, { mode, mostra }) {
  const k = ++comptador, nomTest = cfg.nomTest || "Test", vars = cfg.variables, claus = Object.keys(cfg.mesures);
  const inicials = cfg.inicials || [{}, {}];
  const tests = ["A", "B"].map((nom, i) => ({ nom, vista: h("div"), dades: h("p", { class: "dades" }),
    tria: Object.fromEntries(vars.map((v) => [v.id, inicials[i][v.id] ?? v.defecte])) }));
  const registre = [];
  let prediccio = null;

  function dibuixa(t, fet) {
    const r = claus.map((c) => (fet ? mesura(cfg, t.tria, c) : cfg.mesures[c].inici || 0));
    t.vista.replaceChildren(DIBUIXOS[cfg.dibuix || "planta"](r, t.tria, fet, cfg));
    t.dades.replaceChildren(...claus.map((c, i) => h("span", {}, `${cfg.mesures[c].nom}: `, h("b", {}, fet ? `${r[i]}${cfg.mesures[c].unitat}` : "?"))));
  }
  function opcions(nom, llegenda, llista, enTriar, classe = "") {
    return h("fieldset", { class: `variable ${classe}` }, h("legend", {}, llegenda), h("div", {}, llista.map(([valor, text, triat]) =>
      h("label", {}, h("input", { type: "radio", name: nom, value: valor, checked: !!triat, onchange: () => enTriar(valor) }), h("span", {}, text)))));
  }
  const banc = h("div", { class: "banc" }, tests.map((t) => h("section", { class: "muntatge", "aria-label": `${nomTest} ${t.nom}` },
    h("h3", {}, `${nomTest} ${t.nom}`), h("div", {}, t.vista, t.dades),
    h("div", {}, vars.map((v) => opcions(`v${k}${t.nom}${v.id}`, v.nom, Object.entries(v.opcions).map(([id, o]) => [id, o.nom, t.tria[v.id] === id]),
      (id) => { t.tria[v.id] = id; tests.forEach((x) => dibuixa(x, false)); }))))));
  tests.forEach((t) => dibuixa(t, false));

  const pred = opcions(`p${k}`, cfg.prediccio, [["A", `${nomTest} A`], ["B", `${nomTest} B`], ["=", "Igual"]], (v) => { prediccio = v; }, "pred");
  const cos = h("tbody");
  const quadern = h("div", { class: "desplaca", tabindex: "0", role: "region", "aria-label": "Quadern de proves", hidden: true },
    h("table", { class: "registre" }, h("caption", {}, "Quadern de proves"),
      h("thead", {}, h("tr", {}, ["Prova", nomTest, ...vars.map((v) => v.nom), ...claus.map((c) => cfg.mesures[c].nom)].map((t) => h("th", { scope: "col" }, t)))), cos));

  function fesProva() {
    if (!prediccio) return mostra(null, "Abans de començar, digues què creus que passarà.");
    tests.forEach((t) => dibuixa(t, true));
    const diferents = vars.filter((v) => tests[0].tria[v.id] !== tests[1].tria[v.id]);
    const r = tests.map((t) => claus.map((c) => mesura(cfg, t.tria, c)));
    registre.push({ tries: tests.map((t) => ({ ...t.tria })), diferents: diferents.map((v) => v.id) });
    cos.append(...tests.map((t, i) => h("tr", {}, i === 0 && h("th", { scope: "rowgroup", rowspan: 2 }, String(registre.length)), h("td", {}, t.nom),
      vars.map((v) => h("td", {}, v.opcions[t.tria[v.id]].nom)), r[i].map((x, j) => h("td", {}, `${x}${cfg.mesures[claus[j]].unitat}`)))));
    quadern.hidden = false;
    const [a, b] = r.map((x) => x[claus.indexOf(cfg.compara)]);
    const real = a === b ? "=" : a > b ? "A" : "B";
    const encert = prediccio === real ? "Ha passat el que havies predit. " : "No ha passat el que havies predit. ";
    const pensa = !diferents.length ? "Tots dos eren iguals. Què canviaries per comparar?"
      : diferents.length === 1 ? `Només has canviat una cosa: ${diferents[0].nom.toLowerCase()}. Què en pots dir?`
        : `Has canviat ${diferents.length} coses alhora. Com sabràs quina ha fet l'efecte?`;
    pred.querySelectorAll("input").forEach((i) => { i.checked = false; });
    prediccio = null;
    mostra(null, encert + pensa);
  }
  el.append(banc, h("div", { class: "marxa" }, pred, h("button", { type: "button", class: "boto fort", onclick: fesProva }, cfg.accio)), quadern);
  if (mode !== "repte") return undefined;

  const o = cfg.objectiu;
  el.append(h("div", { class: "conclusio" }, respostes(`c${k}`, h("legend", {}, llegible(h("span", {}, o.pregunta))),
    o.conclusions.map((c, i) => ({ text: c.text, valor: i })))));
  return () => {
    if (!registre.length) return { be: null, text: "Primer fes com a mínim una prova." };
    const justa = registre.some((r) => r.diferents.length === 1 && r.diferents[0] === o.variable
      && (!o.calComparar || r.tries.some((t) => t[o.variable] === o.calComparar)));
    if (!justa) return { be: false, text: o.retroProva };
    const i = el.querySelector(".conclusio input:checked")?.value;
    if (i == null) return { be: null, text: "Ja tens una bona prova. Ara tria una conclusió." };
    return { be: !!o.conclusions[i].be, text: o.conclusions[i].retro };
  };
}
