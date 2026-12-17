// Text llegible: ressaltat de l'inici de les paraules, lectura en veu alta i panell d'ajustos.
import { h, icona } from "./comu.js";

const { Lectura } = window;
const tts = window.speechSynthesis;
tts?.getVoices();

/* ---------- Paraules ---------- */

/** Separa el text d'un element en paraules. L'element només pot contenir text. */
function separa(el) {
  const inici = Lectura.valors().inici;
  const trossos = el.textContent.split(/(\s+)/);
  let pos = 0;
  el.replaceChildren(...trossos.filter(Boolean).map((t) => {
    const on = pos;
    pos += t.length;
    if (/^\s/.test(t)) return t;
    const tall = Math.ceil(t.length / 2);
    const mot = h("span", { class: "mot", "data-pos": on }, inici ? [h("b", {}, t.slice(0, tall)), t.slice(tall)] : t);
    return mot;
  }));
}
/** Marca un element com a text que es pot escoltar i ressaltar. */
export function llegible(el) {
  el.dataset.llegible = "";
  separa(el);
  return el;
}
document.addEventListener("lectura", () => document.querySelectorAll("[data-llegible]").forEach(separa));

/* ---------- Veu ---------- */

let torn = 0, avisaFi = null;
const veuCatalana = () => tts?.getVoices().find((v) => v.lang.toLowerCase().startsWith("ca"));
const desmarca = () => document.querySelectorAll(".llegint,.mot.actiu").forEach((e) => e.classList.remove("llegint", "actiu"));

export function atura() {
  torn++;
  tts?.cancel();
  desmarca();
  avisaFi?.();
  avisaFi = null;
}
/** Llegeix els elements en ordre i en marca les paraules. Retorna false si no hi ha veu en català. */
export function llegeixEnVeuAlta(elements, enAcabar) {
  atura();
  const veu = veuCatalana();
  if (!veu) return false;
  const meu = torn;
  avisaFi = enAcabar;
  const cua = elements.filter((e) => e.isConnected && e.textContent.trim());
  const seguent = () => {
    if (meu !== torn) return;
    desmarca();
    const el = cua.shift();
    if (!el) return atura();
    const u = new SpeechSynthesisUtterance(el.textContent);
    u.voice = veu;
    u.lang = veu.lang;
    u.rate = Lectura.valors().veu;
    u.onboundary = (e) => {
      if (meu !== torn) return;
      const mots = [...el.querySelectorAll(".mot")];
      mots.forEach((m) => m.classList.remove("actiu"));
      mots.findLast((m) => Number(m.dataset.pos) <= e.charIndex)?.classList.add("actiu");
    };
    u.onend = u.onerror = seguent;
    el.classList.add("llegint");
    tts.speak(u);
  };
  seguent();
  return true;
}
export const SENSE_VEU = "Aquest dispositiu no té cap veu en català. Es pot instal·lar als ajustos de veu del sistema.";

/** Botó petit que llegeix un sol element, per exemple una opció de resposta. */
export function botoEscolta(el) {
  const b = h("button", { type: "button", class: "boto rodo escoltaUn", "aria-label": `Escolta: ${el.textContent}`, onclick: () => {
    if (!llegeixEnVeuAlta([el])) b.dispatchEvent(new CustomEvent("senseveu", { bubbles: true }));
  } }, icona("escolta"));
  return b;
}

/* ---------- Panell d'ajustos ---------- */

const TONS = [["cap", "Cap"], ["crema", "Crema"], ["blau", "Blau"], ["verd", "Verd"], ["rosa", "Rosa"], ["gris", "Gris"]];

function panell() {
  const v = Lectura.valors();
  const tria = (clau, titol, opcions, nota) => h("fieldset", { class: "ajust" }, h("legend", {}, titol), h("div", { class: "segment" },
    opcions.map(([k, t]) => h("label", { class: `triaAjust ${clau === "to" ? `to-${k}` : ""}` },
      h("input", { type: "radio", name: `aj-${clau}`, value: k, checked: v[clau] === k, onchange: () => Lectura.canvia({ [clau]: k }) }), h("span", {}, t)))),
    nota && h("p", { class: "nota" }, nota));
  const llisca = (clau, titol, pas, mostra, minim, maxim) => {
    const valor = h("output", {}, mostra(v[clau]));
    const [min, max] = Lectura.LIMITS[clau];
    // step i min/max s'han de posar abans del valor, o el navegador l'arrodoneix.
    const camp = h("input", { type: "range", min, max, step: pas, oninput: (e) => {
      Lectura.canvia({ [clau]: Number(e.target.value) });
      valor.textContent = mostra(Number(e.target.value));
    } });
    camp.value = v[clau];
    return h("label", { class: "ajust" }, h("span", { class: "titolAjust" }, titol, valor), camp, h("span", { class: "extrems" }, h("span", {}, minim), h("span", {}, maxim)));
  };
  const commuta = (clau, titol, nota) => h("label", { class: "ajust commuta" },
    h("input", { type: "checkbox", checked: v[clau], onchange: (e) => Lectura.canvia({ [clau]: e.target.checked }) }),
    h("span", {}, h("b", {}, titol), h("span", { class: "nota" }, nota)));
  const decimal = (n, d) => n.toFixed(d).replace(".", ",");
  return [
    tria("lletra", "Tipus de lletra", [["lexend", "Lexend"], ["atkinson", "Atkinson"]]),
    llisca("mida", "Mida del text", 1, (n) => String(n), "Petita", "Gran"),
    llisca("linia", "Espai entre línies", 0.1, (n) => decimal(n, 1), "Ajustat", "Ampli"),
    llisca("espai", "Espai entre lletres", 0.01, (n) => String(Math.round(n * 100)), "Cap", "Molt"),
    tria("to", "Color de fons", TONS, "Només amb el tema clar."),
    tria("tema", "Tema", [["clar", "Clar"], ["sistema", "Com el dispositiu"], ["fosc", "Fosc"]]),
    llisca("veu", "Velocitat de la veu", 0.05, (n) => decimal(n, 2), "Lenta", "Normal"),
    commuta("inici", "Ressalta l'inici de les paraules", "A algunes persones els ajuda a seguir la línia. Prova si et va bé."),
    commuta("pal", "Lletra de pal", "Tot en majúscules, per a qui comença a llegir."),
  ];
}
let dialeg = null;
function obre() {
  if (!dialeg) {
    const cos = h("div", { class: "cosAjustos" });
    const mostra = llegible(h("p", { class: "mostraText" }, "La guineu travessa el bosc a poc a poc. Busca un lloc tranquil per descansar."));
    const pinta = () => cos.replaceChildren(...panell());
    dialeg = h("dialog", { class: "ajustos", "aria-labelledby": "titolAjustos" },
      h("div", { class: "capAjustos" }, h("h2", { id: "titolAjustos" }, "Ajustos de lectura"),
        h("button", { type: "button", class: "boto", onclick: () => dialeg.close() }, "Tanca")),
      mostra, cos,
      h("button", { type: "button", class: "boto", onclick: () => { Lectura.canvia(Lectura.INICIALS); pinta(); } }, icona("revisa"), "Torna als valors inicials"));
    dialeg.addEventListener("click", (e) => { if (e.target === dialeg) dialeg.close(); });
    dialeg.pinta = pinta;
    document.body.append(dialeg);
  }
  dialeg.pinta();
  dialeg.showModal();
}
export const botoLectura = () => h("button", { type: "button", class: "boto botoLectura", "aria-haspopup": "dialog", onclick: obre, "aria-label": "Ajustos de lectura" },
  h("b", { "aria-hidden": "true" }, "Aa"), h("span", {}, "Lectura"));
