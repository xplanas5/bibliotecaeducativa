// Fraccions. config.forma: "tires" (parts d'una tira) o "cent" (cent caselles: fracció, decimal i percentatge).
// tires: objectiu [num, den], exacte (cal aquell denominador), referencia [num, den], diferent (un altre denominador).
// cent: objectiu (de 0 a 100), errors, retro.
import { h, s, nombre } from "../../nucli/comu.js";
import { pas } from "../../nucli/exercicis.js";

export const munta = (el, cfg, ctx) => (cfg.forma === "cent" ? cent : tires)(el, cfg, ctx);

function tira(nom, den0, num0, fixa, enCanvi) {
  let den = den0;
  const pintades = new Set(Array.from({ length: num0 }, (_, i) => i));
  const barra = h("div", { class: "tiraFrac", role: fixa ? "img" : "group" }), text = h("b", {});
  const toca = (i) => () => { pintades[pintades.has(i) ? "delete" : "add"](i); pinta(); };
  function pinta() {
    text.textContent = `${pintades.size}/${den}`;
    barra.setAttribute("aria-label", `${nom}: ${pintades.size} de ${den} parts`);
    if (barra.children.length !== den) {
      barra.replaceChildren(...Array.from({ length: den }, (_, i) => (fixa ? h("span", { class: "part" }) : h("button", { type: "button", class: "part", "aria-label": `Part ${i + 1}`, onclick: toca(i) }))));
    }
    [...barra.children].forEach((b, i) => {
      b.classList.toggle("plena", pintades.has(i));
      if (!fixa) b.setAttribute("aria-pressed", String(pintades.has(i)));
    });
    enCanvi?.();
  }
  const parts = fixa ? null : pas("Parts iguals", den, 1, 10, (v) => { den = v; pintades.clear(); pinta(); });
  return { cos: h("div", { class: "unaTira" }, h("p", {}, `${nom}: `, text), barra, parts && parts.el), pinta, num: () => pintades.size, den: () => den };
}

function tires(el, cfg, { mode }) {
  if (mode === "explora") {
    const signe = h("p", { class: "resumBlocs", "aria-live": "polite" });
    let a, b;
    const compara = () => {
      if (!a || !b) return;
      const x = a.num() * b.den(), y = b.num() * a.den();
      signe.textContent = `${a.num()}/${a.den()} ${x === y ? "=" : x > y ? ">" : "<"} ${b.num()}/${b.den()}`;
    };
    a = tira("Tira de dalt", 2, 1, false, compara);
    b = tira("Tira de baix", 4, 1, false, compara);
    el.append(a.cos, b.cos, signe);
    a.pinta(); b.pinta();
    return undefined;
  }
  const r = cfg.referencia, [on, od] = cfg.objectiu || r;
  if (r) {
    const model = tira("Model", r[1], r[0], true);
    model.pinta();
    el.append(model.cos);
  }
  const t = tira("La teva tira", 1, 0, false);
  t.pinta();
  el.append(t.cos);
  return () => {
    const n = t.num(), d = t.den();
    if (!n) return { be: null, text: "Parteix la tira i pinta les parts." };
    if (cfg.exacte && d !== od) return { be: false, text: `Has fet ${d} ${d === 1 ? "part" : "parts"}. N'hi ha d'haver ${od}.` };
    if (cfg.diferent && d === od) return { be: false, text: "Fes servir un nombre de parts diferent del model." };
    if (n * od !== on * d) return { be: false, text: `Has pintat ${n}/${d}. ${n * od > on * d ? "És massa." : "Encara en falta."}` };
    return { be: true, text: cfg.diferent ? `${on}/${od} = ${n}/${d}. Ocupen el mateix tros.` : cfg.retro };
  };
}

function cent(el, cfg, { mode }) {
  const explora = mode === "explora";
  const quadrets = Array.from({ length: 100 }, (_, i) => s("rect", { x: (i % 10) * 20 + 1, y: Math.floor(i / 10) * 20 + 1, width: 18, height: 18, rx: 2 }));
  const barra = h("input", { type: "range", min: 0, max: 100, class: "rang", "aria-label": "Caselles pintades" });
  const text = h("p", { class: "resumBlocs", "aria-live": "polite" });
  const simple = (n) => { let a = n, b = 100; while (b) [a, b] = [b, a % b]; return `${n / a}/${100 / a}`; };
  const pinta = () => {
    const n = Number(barra.value);
    quadrets.forEach((q, i) => q.setAttribute("class", i < n ? "ple" : "buit100"));
    text.textContent = explora ? `${n}/100${n && n < 100 && simple(n) !== `${n}/100` ? ` = ${simple(n)}` : ""} = ${nombre(n / 100)} = ${n} %` : `${n} caselles de 100`;
  };
  const mou = (d) => { barra.value = String(Number(barra.value) + d); pinta(); };
  barra.addEventListener("input", pinta);
  barra.value = explora ? "25" : "0";
  el.append(h("div", { class: "cent" }, s("svg", { viewBox: "0 0 200 200", "aria-hidden": "true" }, quadrets), h("div", {}, text, barra,
    h("div", { class: "fitxes" }, [-10, -1, 1, 10].map((d) => h("button", { type: "button", class: "boto", "aria-label": `${d > 0 ? "Pinta" : "Esborra"} ${Math.abs(d)}`, onclick: () => mou(d) }, `${d > 0 ? "+" : "-"} ${Math.abs(d)}`))))));
  pinta();
  if (explora) return undefined;
  return () => {
    const n = Number(barra.value);
    if (!n) return { be: null, text: "Pinta caselles." };
    if (n !== cfg.objectiu) return { be: false, text: cfg.errors?.[n] || `Has pintat ${n} de 100. ${n > cfg.objectiu ? "És massa." : "Encara en falten."}` };
    return { be: true, text: cfg.retro };
  };
}
