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

/** Llegeix un text en veu alta. Retorna false si el dispositiu no té cap veu en català. */
export function escolta(text) {
  const veu = window.speechSynthesis?.getVoices().find((v) => v.lang.toLowerCase().startsWith("ca"));
  if (!veu) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = veu; u.lang = veu.lang; u.rate = 0.9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
  return true;
}
window.speechSynthesis?.getVoices();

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
        h("a", { class: "marca", href: "index.html" }, logo, "Mapa Viu"),
        h("nav", { class: "nav", "aria-label": "Principal" },
          enllac("activitats", "index.html", "graella", "Activitats"),
          enllac("mapa", "mapa.html", "mapa", "Mapa curricular"),
          enllac("preferits", "index.html?preferits=1", "estrella", "Preferits"))));
  }
});
