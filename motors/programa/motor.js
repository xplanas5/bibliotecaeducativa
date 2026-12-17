// Motor programa: ordres amb fletxes i repeticions que mouen un robot per una graella.
// config: cols, files, inici [x, y], meta, parets [[x, y]], recull (objecte), maxOrdres, maxCops, noms,
// repeteix (vegades que es pot repetir tot el programa), direccions (noms), dibuixParet (taula, casa o roca).
import { h, s, icona } from "../../nucli/comu.js";

const DIR = { dreta: [1, 0, "Dreta"], esquerra: [-1, 0, "Esquerra"], amunt: [0, -1, "Amunt"], avall: [0, 1, "Avall"] };
const FLETXA = { dreta: "M4 12h15M13 6l6 6-6 6", esquerra: "M20 12H5M11 6l-6 6 6 6", amunt: "M12 20V5M6 11l6-6 6 6", avall: "M12 4v15M6 13l6 6 6-6" };
const fletxa = (d) => s("svg", { class: "ico", viewBox: "0 0 24 24", "aria-hidden": "true" }, s("path", { d: FLETXA[d] }));
const igual = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Executa el programa i retorna el camí, si ha xocat i si ha recollit l'objecte. */
export function executa(cfg, programa, voltes = 1) {
  const ordres = Array.from({ length: voltes }, () => programa.map((o, i) => ({ ...o, i }))).flat();
  let p = [...cfg.inici], recollit = !cfg.recull;
  const cami = [{ p, ordre: -1 }];
  for (const { i, ...o } of ordres) {
    for (let k = 0; k < o.cops; k++) {
      const q = [p[0] + DIR[o.dir][0], p[1] + DIR[o.dir][1]];
      const paret = (cfg.parets || []).some((w) => igual(w, q));
      if (paret || q[0] < 0 || q[1] < 0 || q[0] >= cfg.cols || q[1] >= cfg.files) return { cami, xoc: i, paret, p, recollit };
      p = q;
      if (cfg.recull && igual(p, cfg.recull)) recollit = true;
      cami.push({ p, ordre: i, recollit });
    }
  }
  return { cami, xoc: null, p, recollit };
}

const robot = () => s("svg", { viewBox: "0 0 48 48", class: "robot", "aria-hidden": "true" },
  s("path", { d: "M24 4v7", stroke: "#4A5560", "stroke-width": 3 }), s("circle", { cx: 24, cy: 5, r: 4, fill: "#C8443C" }),
  s("rect", { x: 7, y: 11, width: 34, height: 25, rx: 7, fill: "#2F6FB0" }), s("rect", { x: 12, y: 17, width: 24, height: 12, rx: 6, fill: "#fff" }),
  s("circle", { cx: 19, cy: 23, r: 3, fill: "#1F2933" }), s("circle", { cx: 29, cy: 23, r: 3, fill: "#1F2933" }),
  s("path", { d: "M12 39h9v5h-9ZM27 39h9v5h-9Z", fill: "#4A5560" }));
const DIBUIX = {
  meta: () => s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, s("path", { d: "M10 44V6h28v38Z", fill: "#3F8F4F" }), s("path", { d: "M14 10h20v34H14Z", fill: "#8CC59A" }), s("circle", { cx: 30, cy: 28, r: 2.5, fill: "#1F2933" })),
  casa: () => s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, s("path", { d: "M4 22 24 5l20 17Z", fill: "#B5482F" }), s("path", { d: "M8 22h32v21H8Z", fill: "#E8CFA0" }), s("path", { d: "M14 28h7v7h-7ZM27 28h7v15h-7Z", fill: "#6B4A2B" })),
  roca: () => s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, s("path", { d: "M3 43 17 11l9 12 6-7 13 27Z", fill: "#7C8087" }), s("path", { d: "m17 11 5 7-5 4-4-2Z", fill: "#fff" })),
  taula: () => s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, s("path", { d: "M4 16h40v8H4ZM8 24h5v18H8ZM35 24h5v18h-5Z", fill: "#A8743F" })),
  recull: () => s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, s("path", { d: "M8 8h14q2 0 2 3v30q0-3-3-3H8ZM40 8H26q-2 0-2 3v30q0-3 3-3h13Z", fill: "#E3B127", stroke: "#7A5600", "stroke-width": 2 })),
};

export function munta(el, cfg, { mode, mostra }) {
  const noms = { meta: "porta", paret: "taula", recull: "llibre", ...cfg.noms };
  const dirs = { dreta: "Dreta", esquerra: "Esquerra", amunt: "Amunt", avall: "Avall", ...cfg.direccions };
  const ordres = [];
  let voltes = 1;
  let rellotge = 0, pos = cfg.inici, recollit = false, actual = -1;
  const taula = h("div", { class: "taulaRobot", style: `--cols:${cfg.cols}`, role: "img" });
  const llista = h("ol", { class: "ordres", "aria-label": "Programa" });
  const avis = h("p", { class: "ocult", "aria-live": "polite" });

  function pintaTaula() {
    const on = (p) => `fila ${p[1] + 1}, columna ${p[0] + 1}`;
    taula.setAttribute("aria-label", [`Robot: ${on(pos)}`, cfg.meta && `${noms.meta}: ${on(cfg.meta)}`, cfg.recull && !recollit && `${noms.recull}: ${on(cfg.recull)}`,
      ...(cfg.parets || []).map((w) => `${noms.paret}: ${on(w)}`)].filter(Boolean).join(". "));
    taula.replaceChildren(...Array.from({ length: cfg.files * cfg.cols }, (_, i) => {
      const q = [i % cfg.cols, Math.floor(i / cfg.cols)];
      return h("div", { class: "cel" }, cfg.meta && igual(q, cfg.meta) && DIBUIX.meta(), (cfg.parets || []).some((w) => igual(w, q)) && DIBUIX[cfg.dibuixParet || "taula"](),
        cfg.recull && !recollit && igual(q, cfg.recull) && DIBUIX.recull(), igual(q, pos) && robot());
    }));
  }
  function pintaOrdres() {
    llista.replaceChildren(...(ordres.length ? ordres.map((o, i) => h("li", { class: i === actual ? "ara" : "" },
      h("span", { class: "dirOrdre" }, fletxa(o.dir), h("span", {}, dirs[o.dir])),
      h("button", { type: "button", class: "boto", "aria-label": `Repeteix ${o.cops} ${o.cops === 1 ? "vegada" : "vegades"}. Canvia-ho`, onclick: () => { o.cops = (o.cops % (cfg.maxCops || 4)) + 1; torna(); llista.children[i].querySelectorAll("button")[0].focus(); } }, `× ${o.cops}`),
      h("button", { type: "button", class: "boto", "aria-label": `Treu l'ordre ${i + 1}`, onclick: () => { ordres.splice(i, 1); torna(); (llista.querySelector("button") || el.querySelector(".fletxes button")).focus(); } }, "Treu"))) : [h("li", { class: "suau" }, "Encara no hi ha cap ordre.")]));
  }
  function torna() {
    clearInterval(rellotge);
    pos = cfg.inici; recollit = false; actual = -1;
    pintaTaula(); pintaOrdres();
  }
  function prova() {
    torna();
    if (!ordres.length) return mostra(null, "Primer dona-li una ordre.");
    const r = executa(cfg, ordres, voltes);
    let k = 1;
    rellotge = setInterval(() => {
      if (!el.isConnected) return clearInterval(rellotge);
      if (k < r.cami.length) {
        pos = r.cami[k].p; actual = r.cami[k].ordre; recollit ||= !!r.cami[k].recollit && !!cfg.recull; k++;
        pintaTaula(); pintaOrdres();
        return undefined;
      }
      clearInterval(rellotge);
      avis.textContent = `El robot s'atura a la fila ${pos[1] + 1}, columna ${pos[0] + 1}`;
      if (r.xoc != null) mostra(null, `Pum! L'ordre ${r.xoc + 1} el fa xocar. Què canviaries?`);
      else if (mode === "explora") mostra(null, "Ha fet totes les ordres. On el portaràs ara?");
      return undefined;
    }, 380);
    return undefined;
  }
  const textVoltes = () => `Repeteix-ho tot × ${voltes}`;
  const bVoltes = cfg.repeteix && h("button", { type: "button", class: "boto voltes", onclick: () => { voltes = (voltes % cfg.repeteix) + 1; bVoltes.textContent = textVoltes(); torna(); } }, textVoltes());
  el.append(h("div", { class: "robotLloc" }, taula, h("div", {},
    h("h3", {}, "Afegeix ordres"), h("div", { class: "fletxes" }, Object.keys(DIR).map((d) => h("button", { type: "button", class: "boto", onclick: () => { if (ordres.length < 8) { ordres.push({ dir: d, cops: 1 }); torna(); } } }, fletxa(d), dirs[d]))),
    h("h3", {}, "El teu programa"), llista, bVoltes,
    h("div", { class: "fitxes" }, h("button", { type: "button", class: `boto ${mode === "explora" ? "fort" : ""}`, onclick: prova }, icona("endavant"), "Prova el programa")))), avis);
  torna();
  if (mode === "explora") return undefined;

  return () => {
    if (!ordres.length) return { be: null, text: "Primer dona-li una ordre." };
    const r = executa(cfg, ordres, voltes);
    if (r.xoc != null) return { be: false, text: r.paret ? `L'ordre ${r.xoc + 1} el fa xocar amb la ${noms.paret}.` : `L'ordre ${r.xoc + 1} el fa sortir de la graella.` };
    if (!r.recollit) return { be: false, text: `Encara no ha passat pel ${noms.recull}.` };
    if (!igual(r.p, cfg.meta)) return { be: false, text: `S'atura abans o després de la ${noms.meta}. Prova el programa i mira-ho.` };
    if (cfg.maxOrdres && ordres.length > cfg.maxOrdres) return { be: false, text: `Hi arriba! Ara fes-ho amb ${cfg.maxOrdres} ordres. Usa les repeticions.` };
    return { be: true, text: `El robot hi arriba amb ${ordres.length} ${ordres.length === 1 ? "ordre" : "ordres"}.` };
  };
}
