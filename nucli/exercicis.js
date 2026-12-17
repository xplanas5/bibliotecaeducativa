// Exercicis comuns del moment Practica. Cada funció munta l'exercici a `el` i retorna
// comprova() -> { be: boolean|null, text }. `be: null` vol dir que encara falta resposta.
import { h, icona } from "./comu.js";
import { llegible, botoEscolta } from "./veu.js";

let comptador = 0;
const barreja = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

/** Camp per escriure un nombre. Amb decimals accepta coma o punt. `valor()` és null si és buit o no és un nombre. */
export function campNombre({ decimal, ...atributs } = {}) {
  const tipus = decimal ? { type: "text", inputmode: "decimal" } : { type: "number", inputmode: "numeric" };
  const camp = h("input", { ...tipus, class: "camp", autocomplete: "off", ...atributs });
  const valor = () => {
    const t = camp.value.trim().replace(",", ".");
    return t === "" || !Number.isFinite(Number(t)) ? null : Number(t);
  };
  return { camp, valor };
}
export const igualNum = (a, b) => a != null && Math.abs(a - b) < 1e-6;

/** Control de menys i més per a un nombre enter. */
export function pas(nom, inici, min, max, enCanvi) {
  let v = inici;
  const out = h("output", {}, String(v));
  const mou = (d) => { v = Math.max(min, Math.min(max, v + d)); out.textContent = v; enCanvi?.(v); };
  const boto = (d) => h("button", { type: "button", class: "boto rodo", "aria-label": `${d < 0 ? "Treu" : "Posa"} 1 a ${nom}`, onclick: () => mou(d) }, d < 0 ? "-" : "+");
  return { el: h("div", { class: "pas", role: "group", "aria-label": nom }, h("span", {}, nom), h("div", {}, boto(-1), out, boto(1))), valor: () => v };
}

/** Llista de respostes d'opció única. Cada text té el seu botó d'escolta. */
export function respostes(nom, llegenda, opcions) {
  return h("fieldset", { class: "respostes" }, llegenda, opcions.map(({ text, valor }) => {
    const t = llegible(h("span", {}, text));
    return h("div", { class: "resposta" }, h("label", { class: "opcio" }, h("input", { type: "radio", name: nom, value: valor }), t), botoEscolta(t));
  }));
}

export function tria(el, ex) {
  const nom = `tria${++comptador}`;
  el.append(respostes(nom, h("legend", { class: "ocult" }, ex.consigna),
    barreja(ex.opcions).map((o) => ({ text: o.text, valor: ex.opcions.indexOf(o) }))));
  return () => {
    const i = el.querySelector("input:checked")?.value;
    if (i == null) return { be: null, text: "Tria una resposta." };
    return { be: !!ex.opcions[i].be, text: ex.opcions[i].retro };
  };
}

export function ordena(el, ex) {
  let ordre = barreja(ex.elements);
  if (ordre.every((x, i) => x === ex.elements[i])) ordre.reverse();
  const llista = h("ol", { class: "ordena" });
  const avis = h("p", { class: "ocult", "aria-live": "polite" });
  const mou = (i, d) => {
    [ordre[i], ordre[i + d]] = [ordre[i + d], ordre[i]];
    pinta();
    const bs = llista.children[i + d].querySelectorAll("button");
    (bs[d < 0 ? 0 : 1].disabled ? bs[d < 0 ? 1 : 0] : bs[d < 0 ? 0 : 1]).focus();
    avis.textContent = `${ordre[i + d]}, posició ${i + d + 1}`;
  };
  const pinta = () => llista.replaceChildren(...ordre.map((x, i) => h("li", {}, llegible(h("span", {}, x)),
    h("button", { type: "button", class: "boto rodo", "aria-label": `Puja ${x}`, disabled: i === 0, onclick: () => mou(i, -1) }, icona("amunt")),
    h("button", { type: "button", class: "boto rodo", "aria-label": `Baixa ${x}`, disabled: i === ordre.length - 1, onclick: () => mou(i, 1) }, icona("avall")))));
  pinta();
  el.append(llista, avis);
  return () => ordre.every((x, i) => x === ex.elements[i])
    ? { be: true, text: ex.retro.be } : { be: false, text: ex.retro.revisa };
}

export function classifica(el, ex) {
  const lloc = new Map(ex.elements.map((e) => [e, null]));
  let triada = null;
  const safata = h("div", { class: "fitxes" });
  const calaixos = ex.calaixos.map((nom, i) => ({ i, cos: h("div", { class: "fitxes" }),
    boto: h("button", { type: "button", class: "boto", onclick: () => {
      if (!triada) return;
      lloc.set(triada, i); triada = null; pinta();
      (safata.querySelector("button") || calaixos[i].boto).focus();
    } }, nom) }));
  const ordre = barreja(ex.elements);
  const fitxa = (e) => h("button", { type: "button", class: "opcio", "aria-pressed": String(triada === e), onclick: () => {
    triada = triada === e ? null : e; lloc.set(e, null); pinta();
    [...safata.children].find((b) => b.textContent === e.text)?.focus();
  } }, llegible(h("span", {}, e.text)));
  const pinta = () => {
    safata.replaceChildren(...ordre.filter((e) => lloc.get(e) == null).map(fitxa));
    calaixos.forEach((c) => {
      c.boto.disabled = !triada;
      c.cos.replaceChildren(...ordre.filter((e) => lloc.get(e) === c.i).map(fitxa));
    });
  };
  pinta();
  el.append(h("p", { class: "suau" }, "Toca una targeta i després el calaix."), safata,
    h("div", { class: "calaixos" }, calaixos.map((c) => h("div", { class: "calaix" }, c.boto, c.cos))));
  return () => {
    if ([...lloc.values()].includes(null)) return { be: null, text: "Encara queden targetes per col·locar." };
    const mal = ex.elements.find((e) => lloc.get(e) !== e.calaix);
    return mal ? { be: false, text: mal.retro || ex.retro.revisa } : { be: true, text: ex.retro.be };
  };
}

export function omple(el, ex) {
  const { camp, valor } = campNombre({ decimal: ex.decimal, "aria-label": ex.etiqueta || "Resposta" });
  el.append(h("div", { class: "omple" }, ex.abans && h("span", {}, ex.abans), camp, ex.despres && h("span", {}, ex.despres)));
  return () => {
    const v = valor();
    if (v == null) return { be: null, text: "Escriu un nombre." };
    if (igualNum(v, ex.resposta)) return { be: true, text: ex.retro.be };
    return { be: false, text: ex.errors?.[v] || ex.retro.revisa };
  };
}

export const EXERCICIS = { tria, ordena, classifica, omple };
