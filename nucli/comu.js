// Utilitats compartides: creació d'elements, icones, preferits, veu i capçalera.
const TRACOS = {
  medi: "M12 21V11M12 13c-5 0-7-3-7-8 5 0 7 3 7 8ZM12 11c0-4 2-6 7-6 0 4-2 6-7 6Z",
  art: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  ef: "M14 4a2 2 0 1 0 0 .1M4 20l4-5 3-3-1-4 5 2 4-1M11 12l4 3-1 6M10 8 6 10",
  llengua: "M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2ZM12 6v14",
  estrangera: "M3 5h12v9H8l-5 4ZM18 9h3v11l-4-3h-6v-1",
  mates: "M4 7h6M7 4v6M14 7h6M4.5 14.5l5 5M9.500 14.500l-5 5M14 15h6M14 19h6",
  valors: "M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3.500-2 6.500-9 11.500Z",
  ciutadana: "M3 21h18M5 21V10h14v11M3 10l9-6 9 6M9 21v-7M15 21v-7",
  digital: "M3 5h18v11H3ZM8 20h8M12 16v4",
  emprenedora: "M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0v3H8Z",
  personal: "M12 4a4 4 0 1 0 .1 0M4 21c0-5 3-7 8-7s8 2 8 7",
  botiga: "M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 20v-5h6v5",
  laboratori: "M9 3h6M10 3v7L4 20h16L14 10V3M7 15h10",
  estudi: "M4 12v3M8 7v12M12 3v18M16 8v10M20 11v4",
  conversa: "M3 5h12v9H8l-5 4ZM18 9h3v11l-4-3h-6v-1",
  "entorn-digital": "M10 4a6 6 0 1 0 .1 0M14.500 14.500 21 21M7 10h6",
  "taller-textos": "M4 20l1-5L16 4l4 4L9 19ZM14 6l4 4M12 20h8",
  blocs: "M4 4h4v16H4ZM4 8h4M4 12h4M4 16h4M12 4h4v16h-4ZM12 8h4M12 12h4M12 16h4M19 16h3v4h-3Z",
  recta: "M2 17h20M5 14v6M12 14v6M19 14v6M5 11c1-6 6-6 7 0M12 11c1-6 6-6 7 0",
  patrons: "M6 12a2.500 2.500 0 1 0-.1 0ZM10 7h5v5h-5ZM18 12l2.500-5 2 5ZM1 17h22",
  mirall: "M12 2v20M9 6 3 18h6ZM15 6l6 12h-6Z",
  balanca: "M12 4v16M7 20h10M4 7l16-2M4 7l-3 7h6ZM20 5l-3 7h6Z",
  programa: "M6 8h12v10H6ZM12 8V4M9.500 12v1M14.500 12v1M3 12v3M21 12v3M9 21h6",
  dades: "M4 4v16h17M8 20v-6h3v6M13 20V8h3v12M18 20v-9h3v9",
  quadricula: "M4 4h16v16H4ZM4 12h16M12 4v16M4 8h8M8 4v8",
  fraccions: "M12 3a9 9 0 1 0 .1 0M12 3v9h9M12 12l-6 6.500",
  comptador: "M2 7h20v10H2ZM9 7v10M15 7v10M5 10v4M12 10v4M18 10v4",
  maquina: "M7 6h10v12H7ZM1 12h6M17 12h6M20 9l3 3-3 3M10 10h4M10 14h4",
  atzar: "M4 4h16v16H4ZM8 8v.1M16 8v.1M12 12v.1M8 16v.1M16 16v.1",
  camins: "M12 21v-7M12 14c0-5-7-3-7-9M12 14c0-5 7-3 7-9M2 8l3-3 3 3M16 8l3-3 3 3",
  inventor: "M4 20l1-5L15 5l4 4L9 19ZM19 15v6M16 18h6",
  pressupost: "M6 8h12l2 13H4ZM9 11V7a3 3 0 0 1 6 0v4",
  recepta: "M5 11h14v9H5ZM3 11h18M9 7c-2-2 1-2 0-4M14 7c-2-2 1-2 0-4",
  ombra: "M8 8a4 4 0 1 0 .1 0M8 1v2M1 8h2M3 3l1.500 1.500M13 3l-1.500 1.500M18 12v5M14 21h8M10 18l-6 3",
  equilibri: "M3 8h8M13 8h8M7 5v6M4 16h6M13 13h8M13 18h8",
  xarxa: "M5 19a2 2 0 1 0 .1 0M19 19a2 2 0 1 0 .1 0M12 3a2 2 0 1 0 .1 0M6 18l5-10M18 18 13 8M8 21h8",
  temps: "M12 3a9 9 0 1 0 .1 0M12 7v5l4 2",
  institucio: "M3 21h18M5 21V10h14v11M3 10l9-6 9 6M9 21v-7M15 21v-7",
  fonts: "M5 3h10l4 4v14H5ZM15 3v4h4M8 12h8M8 16h5",
  recicla: "M7 8h10l-1 13H8ZM5 8h14M10 8V5h4v3M11 12v5M13 12v5",
  habitat: "M3 20h18M7 20v-6M7 14l-4 0 4-9 4 9ZM16 20c0-5 2-7 5-7 0 4-2 6-5 7Z",
  plat: "M12 4a8 8 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0M1 4v6M23 4v16",
  aigua: "M12 3c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12Z",
  energia: "M13 2 5 14h6l-1 8 9-13h-7Z",
  quadern: "M6 3h13v18H6ZM3 7h5M3 12h5M3 17h5M12 8h4M12 12h4",
  estrella: "m12 3 2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800Z",
  enrere: "M15 5l-7 7 7 7", endavant: "M9 5l7 7-7 7", amunt: "M5 15l7-7 7 7", avall: "M5 9l7 7 7-7",
  be: "M5 13l4 4L19 7", revisa: "M4 12a8 8 0 1 1 3 6M4 19v-5h5", info: "M12 11v6M12 7v.1M12 3a9 9 0 1 0 .1 0",
  escolta: "M4 9v6h4l5 4V5L8 9ZM16 9a4 4 0 0 1 0 6M18.500 6a8 8 0 0 1 0 12", pista: "M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0v3H8Z",
  mapa: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14", graella: "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  explora: "M12 3a9 9 0 1 0 .1 0M15 9l-2 4-4 2 2-4Z", practica: "M4 20l1-5L16 4l4 4L9 19ZM14 6l4 4",
  repte: "M6 21V4M6 4h12l-3 4 3 4H6", reflexiona: "M3 5h18v11h-9l-5 4v-4H3ZM8 10.500h.1M12 10.500h.1M16 10.500h.1",
};
const NS = "http://www.w3.org/2000/svg";

/** Crea un element. Els fills de text s'insereixen sempre com a text, mai com a HTML. */
export function h(tag, atr = {}, ...fills) {
  const e = document.createElement(tag);
  posa(e, atr);
  e.append(...fills.flat().filter((f) => f != null && f !== false));
  return e;
}
/** Igual que h(), per a SVG. */
export function s(tag, atr = {}, ...fills) {
  const e = document.createElementNS(NS, tag);
  posa(e, atr);
  e.append(...fills.flat().filter((f) => f != null && f !== false));
  return e;
}
function posa(e, atr) {
  for (const [k, v] of Object.entries(atr)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "value" || k === "checked" || k === "disabled") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
}
export const icona = (nom) =>
  s("svg", { class: "ico", viewBox: "0 0 24 24", "aria-hidden": "true" }, s("path", { d: TRACOS[nom] || TRACOS.info }));

/** Nombre escrit a la catalana: coma decimal i com a màxim tres decimals. */
export const nombre = (n) => (Math.round(n * 1000) / 1000).toLocaleString("ca-ES", { maximumFractionDigits: 3, useGrouping: false });

export const CICLES = { 1: "1r i 2n", 2: "3r i 4t", 3: "5è i 6è" };
export const COBERTURA = {
  completa: "Es treballa i es comprova en pantalla",
  parcial: "Se n'assaja una part en pantalla",
  suport: "Prepara i guia una tasca presencial",
};
export const llegeix = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No s'ha pogut carregar ${url}`);
  return r.json();
};

const desa = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const recupera = (k, defecte) => { try { return JSON.parse(localStorage.getItem(k)) ?? defecte; } catch { return defecte; } };
export const memoria = { desa, recupera };

/** Preferits. A la fase 3 s'hi afegirà la sincronització amb el compte sense tocar qui ho fa servir. */
export const preferits = {
  tots: () => recupera("mv.preferits", []),
  te: (id) => preferits.tots().includes(id),
  canvia(id) {
    const ara = preferits.tots();
    desa("mv.preferits", ara.includes(id) ? ara.filter((x) => x !== id) : [...ara, id]);
    return preferits.te(id);
  },
};

export function botoPreferit(id, titol, classe = "estrella") {
  const b = h("button", { type: "button", class: `boto rodo ${classe}`, "aria-pressed": String(preferits.te(id)),
    "aria-label": `Preferit: ${titol}`, onclick: () => {
      b.setAttribute("aria-pressed", String(preferits.canvia(id)));
      b.dispatchEvent(new CustomEvent("preferit", { bubbles: true }));
    } }, icona("estrella"));
  return b;
}

customElements.define("mv-cap", class extends HTMLElement {
  connectedCallback() {
    const on = this.getAttribute("pagina");
    const enllac = (id, url, ico, text) => h("a", { href: url, "aria-current": on === id && "page" }, icona(ico), text);
    const logo = s("svg", { viewBox: "0 0 34 34", "aria-hidden": "true" },
      s("rect", { width: 34, height: 34, rx: 9, fill: "#1F2933" }),
      s("path", { d: "M7 25c4-1 4-7 9-7s4-8 11-9", fill: "none", stroke: "#fff", "stroke-width": 2.5, "stroke-dasharray": "0.1 4.6", "stroke-linecap": "round" }),
      s("circle", { cx: 7, cy: 25, r: 3.5, fill: "#8FC79A" }), s("circle", { cx: 27, cy: 9, r: 4.5, fill: "#F2B84B" }));
    this.append(h("a", { class: "salt", href: "#principal" }, "Ves al contingut"),
      h("header", { class: "cont cap" },
        h("a", { class: "marca", href: "index.html" }, logo, "Biblioteca Educativa"),
        h("nav", { class: "nav", "aria-label": "Principal" },
          enllac("activitats", "index.html", "graella", "Activitats"),
          enllac("mapa", "mapa.html", "mapa", "Mapa curricular"),
          enllac("preferits", "index.html?preferits=1", "estrella", "Preferits"))));
  }
});
