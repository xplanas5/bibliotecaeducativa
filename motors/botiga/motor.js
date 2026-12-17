// Motor botiga: comprar, pagar i rebre canvi amb euros sencers.
// config.joc: "lliure" (explora), "paga" (import exacte) o "encarrec" (compra amb condicions).
import { h, icona } from "../../nucli/comu.js";
import { producte, diner } from "./dibuixos.js";
import { llegible } from "../../nucli/veu.js";

const PRODUCTES = {
  poma: ["Poma", "menjar"], pa: ["Pa", "menjar"], suc: ["Suc", "beguda"], formatge: ["Formatge", "menjar"],
  platans: ["Plàtans", "menjar"], aigua: ["Aigua", "beguda"], galetes: ["Galetes", "menjar"], globus: ["Globus", "festa"],
};
const suma = (a) => a.reduce((x, y) => x + y, 0);
const nomDiner = (v) => (v <= 2 ? `Moneda de ${v} €` : `Bitllet de ${v} €`);
const canviEn = (n) => [50, 20, 10, 5, 2, 1].flatMap((v) => {
  const k = Math.floor(n / v);
  n -= k * v;
  return Array(k).fill(v);
});

function moneder(valors, enCanviar) {
  const posats = [];
  const taulell = h("div", { class: "taulell" });
  const avis = h("p", { class: "ocult", "aria-live": "polite" });
  const cartera = h("div", { class: "cartera", role: "group", "aria-label": "Moneder" }, valors.map((v) =>
    h("button", { type: "button", class: "peca", "aria-label": nomDiner(v), onclick: () => {
      if (posats.length < 14) { posats.push(v); pinta(); }
    } }, diner(v))));
  const treu = (i) => {
    posats.splice(i, 1);
    pinta();
    (taulell.querySelectorAll(".peca")[Math.max(0, i - 1)] || cartera.querySelector("button")).focus();
  };
  function pinta() {
    avis.textContent = `Sobre el taulell: ${posats.length} peces`;
    taulell.replaceChildren(...(posats.length
      ? posats.map((v, i) => h("button", { type: "button", class: "peca", "aria-label": `Treu ${nomDiner(v)}`, onclick: () => treu(i) }, diner(v)))
      : [h("p", { class: "suau" }, "Toca els diners per posar-los aquí.")]));
    enCanviar?.(posats);
  }
  pinta();
  return { posats, pinta, el: h("div", { class: "pagament" },
    h("div", {}, h("h3", {}, "El teu moneder"), cartera), h("div", {}, h("h3", {}, "Sobre el taulell"), taulell, avis)) };
}

function botiga(preus, enCanviar) {
  const cistell = [];
  const llista = h("ul", { class: "cistell" });
  const avis = h("p", { class: "ocult", "aria-live": "polite" });
  const prestatge = h("div", { class: "prestatge", role: "group", "aria-label": "Prestatge" }, Object.entries(preus).map(([p, v]) =>
    h("button", { type: "button", class: "article", "aria-label": `Agafa ${PRODUCTES[p][0]}, ${v} €`, onclick: () => {
      if (cistell.length < 8) { cistell.push(p); pinta(); }
    } }, producte(p), h("span", {}, PRODUCTES[p][0]), h("b", {}, `${v} €`))));
  const torna = (i) => {
    cistell.splice(i, 1);
    pinta();
    (llista.querySelector("button") || prestatge.querySelector("button")).focus();
  };
  function pinta() {
    avis.textContent = `Cistell: ${cistell.map((p) => PRODUCTES[p][0]).join(", ") || "buit"}`;
    llista.replaceChildren(...(cistell.length
      ? cistell.map((p, i) => h("li", {}, producte(p), h("span", {}, `${PRODUCTES[p][0]}: ${preus[p]} €`),
        h("button", { type: "button", class: "boto", "aria-label": `Torna ${PRODUCTES[p][0]} al prestatge`, onclick: () => torna(i) }, "Torna")))
      : [h("li", { class: "suau" }, "El cistell és buit.")]));
    enCanviar?.(cistell);
  }
  return { cistell, pinta, prestatge, el: h("div", {}, h("h3", {}, "El teu cistell"), llista, avis) };
}

export function munta(el, cfg, { mostra }) {
  return { paga, encarrec }[cfg.joc]?.(el, cfg) ?? lliure(el, cfg, mostra);
}

function paga(el, cfg) {
  const m = moneder(cfg.moneder);
  el.append(m.el);
  return () => {
    const t = suma(m.posats);
    if (!t) return { be: null, text: "Posa diners sobre el taulell." };
    if (t < cfg.import) return { be: false, text: `Has posat ${t} €. Encara en falten.` };
    if (t > cfg.import) return { be: false, text: `Has posat ${t} €. N'hi ha massa.` };
    if (cfg.peces && m.posats.length > cfg.peces) return { be: false, text: `Són ${t} €, però pots fer servir menys peces.` };
    return { be: true, text: `${m.posats.join(" + ")} = ${t}` };
  };
}

function encarrec(el, cfg) {
  const b = botiga(cfg.preus);
  const total = h("input", { type: "number", inputmode: "numeric", min: 0 });
  b.pinta();
  el.append(h("ul", { class: "encarrec" }, cfg.condicions.map((c) => h("li", {}, icona("repte"), llegible(h("span", {}, c.text))))),
    b.prestatge, b.el, h("label", { class: "omple" }, "Tot costa", total, "€"));
  return () => {
    const preus = b.cistell.map((p) => cfg.preus[p]);
    const t = suma(preus);
    if (!t) return { be: null, text: "Omple el cistell." };
    const falta = cfg.condicions.find((c) => c.tipus && b.cistell.filter((p) => PRODUCTES[p][1] === c.tipus).length < c.minim);
    if (falta) return { be: false, text: falta.retro };
    if (total.value === "") return { be: null, text: "Escriu quant costa tot." };
    if (Number(total.value) !== t) return { be: false, text: `Torna a sumar: ${preus.join(" + ")}.` };
    const sobra = cfg.pressupost - t;
    if (sobra < 0) return { be: false, text: `Costa ${t} € i només tens ${cfg.pressupost} €.` };
    if (sobra < cfg.sobra) return { be: false, text: `Et sobren ${sobra} €. Te n'han de sobrar ${cfg.sobra}.` };
    return { be: true, text: `Gastes ${t} € i te'n sobren ${sobra}.` };
  };
}

/** Joc lliure: no hi ha cap resposta correcta, només conseqüències. */
function lliure(el, cfg, mostra) {
  const cost = h("b"), posat = h("b"), canvi = h("div", { class: "canvi" });
  const totalCistell = (c) => suma(c.map((p) => cfg.preus[p]));
  const b = botiga(cfg.preus, (c) => { cost.textContent = `${totalCistell(c)} €`; });
  const m = moneder(cfg.moneder, (p) => { posat.textContent = `${suma(p)} €`; });
  b.pinta();
  const fes = () => {
    const c = totalCistell(b.cistell), t = suma(m.posats);
    canvi.replaceChildren();
    if (!c) return mostra(null, "Primer posa alguna cosa al cistell.");
    if (t < c) return mostra(null, `Has posat ${t} €. Falten ${c - t} €.`);
    const torna = canviEn(t - c);
    if (torna.length) {
      canvi.append(h("h3", {}, "El canvi"), h("div", { class: "cartera" },
        torna.map((v) => h("span", { class: "peca", role: "img", "aria-label": nomDiner(v) }, diner(v)))));
    }
    b.cistell.length = m.posats.length = 0;
    b.pinta();
    m.pinta();
    mostra(null, t === c ? "Import just! No cal canvi. Gràcies!" : `Gràcies! Et torno ${t - c} €: ${t} - ${c} = ${t - c}.`);
  };
  el.append(b.prestatge, h("div", { class: "mostrador" }, b.el, m.el),
    h("div", { class: "compte" }, h("p", {}, "Costa ", cost), h("p", {}, "Has posat ", posat),
      h("button", { type: "button", class: "boto fort", onclick: fes }, "Paga")), canvi);
}
