// Llegir amb ritme. Explora: el text s'il·lumina tros a tros a la velocitat triada.
// Exercici: marcar on es fa una pausa. Cal pausa després de cada signe de puntuació; «|» al text marca pauses també bones.
import { h, icona } from "../../nucli/comu.js";

const signe = (m) => /[.,;:?!]$/.test(m);

export function munta(el, cfg, { mode }) {
  const crus = cfg.text.split(" "), mots = [], opcional = new Set();
  crus.forEach((m) => (m === "|" ? opcional.add(mots.length - 1) : mots.push(m)));
  if (mode === "explora") {
    const trossos = [[]];
    mots.forEach((m, i) => { trossos.at(-1).push(m); if ((signe(m) || opcional.has(i)) && i < mots.length - 1) trossos.push([]); });
    const spans = trossos.map((t) => h("span", { class: "tros" }, t.join(" ")));
    const text = h("p", { class: "textPausa", "data-llegible": "" }, spans.flatMap((s, i) => [s, i < spans.length - 1 ? h("span", { class: "marcaPausa", "aria-hidden": "true" }, "/") : ""]));
    let temps = null, i = 0, ritme = 1;
    const atura = () => { clearTimeout(temps); temps = null; spans.forEach((s) => s.classList.remove("ara")); boto.textContent = "Llegeix amb mi"; };
    const pas = () => {
      spans.forEach((s, j) => s.classList.toggle("ara", j === i));
      if (i >= spans.length) return atura();
      temps = setTimeout(() => { i++; pas(); }, (350 + spans[i].textContent.split(" ").length * 420) / ritme);
    };
    const boto = h("button", { type: "button", class: "boto fort", onclick: () => { if (temps) return atura(); i = 0; boto.textContent = "Atura"; pas(); } }, "Llegeix amb mi");
    const vel = [["Poc a poc", .7], ["Normal", 1]].map(([t, v]) => h("button", { type: "button", class: "boto", "aria-pressed": String(v === 1), onclick: (e) => { ritme = v; vel.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); } }, t));
    el.append(text, h("div", { class: "fitxes triaVel" }, boto, ...vel), h("p", { class: "suau" }, "Llegeix en veu alta el tros il·luminat. Les barres marquen on pots respirar."));
    return undefined;
  }
  const pausa = new Set();
  const botons = mots.map((m, i) => {
    const b = h("button", { type: "button", class: "mot-p", "aria-pressed": "false", "aria-label": `${m}: pausa després`, onclick: () => {
      if (pausa.has(i)) pausa.delete(i); else pausa.add(i);
      b.setAttribute("aria-pressed", String(pausa.has(i)));
    } }, m);
    return b;
  });
  el.append(h("p", { class: "suau" }, "Toca la paraula després de la qual fas una pausa per respirar."), h("p", { class: "textPausa", "data-llegible": "" }, botons.flatMap((b, i) => [b, i < botons.length - 1 ? " " : ""])));
  return () => {
    const falta = mots.findIndex((m, i) => signe(m) && i < mots.length - 1 && !pausa.has(i));
    if (falta >= 0) return { be: false, text: `Després de «${mots[falta]}» hi ha un signe de puntuació. Allà cal una pausa.` };
    const sobra = [...pausa].find((i) => !signe(mots[i]) && !opcional.has(i) && i < mots.length - 1);
    if (sobra != null) return { be: false, text: `Si pares després de «${mots[sobra]}», talles un tros que va junt: «${mots[sobra]} ${mots[sobra + 1]}».` };
    return { be: true, text: cfg.retro };
  };
}
