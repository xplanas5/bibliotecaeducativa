// Comprensió: un text escrit o oral, un glossari i preguntes que demanen marcar la frase que ho prova.
// config: titol, frases ["…", "¶" per canviar de paràgraf], oral (el text s'escolta i es pot mostrar després), glossari { mot: definició },
// pregunta { text, opcions: [{ text, be, retro }], prova: [índexs de frases] }.
import { h, icona } from "../../nucli/comu.js";
import { llegible, botoEscolta, llegeixEnVeuAlta } from "../../nucli/veu.js";
import { respostes } from "../../nucli/exercicis.js";

let comptador = 0;

export function munta(el, cfg, { mode, mostra }) {
  const k = ++comptador, q = mode === "explora" ? null : cfg.pregunta, prova = q?.prova, triades = new Set();
  const paragrafs = [[]];
  cfg.frases.forEach((f, i) => (f === "¶" ? paragrafs.push([]) : paragrafs.at(-1).push([f, i])));
  const glossa = h("div", { "aria-live": "polite" });
  const mot = (t) => {
    const net = t.toLowerCase().replace(/[.,;:?!«»"]/g, "");
    const d = cfg.glossari?.[net];
    return d ? h("button", { type: "button", class: "glossa", onclick: () => glossa.replaceChildren(h("p", { class: "siFont" }, icona("info"), llegible(h("span", {}, `${t.replace(/[.,;:?!«»"]/g, "")}: ${d}`)))) }, t) : t;
  };
  const cos = h("article", { class: "lectura", "data-llegible": "" }, cfg.titol && h("h3", {}, cfg.titol), paragrafs.map((p) => h("p", {}, p.flatMap(([f, i]) => {
    const peces = f.split(" ").flatMap((w, j) => [j ? " " : "", mot(w)]);
    if (!prova) return [h("span", {}, ...peces), " "];
    const b = h("span", { class: "frase", role: "button", tabindex: "0", "aria-pressed": "false" }, ...peces);
    const tg = (e) => {
      if (e.target.closest(".glossa")) return;
      if (triades.has(i)) triades.delete(i); else triades.add(i);
      b.setAttribute("aria-pressed", String(triades.has(i)));
    };
    b.addEventListener("click", tg);
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tg(e); } });
    return [b, " "];
  }))));
  if (cfg.oral) {
    cos.hidden = true;
    const escolta = h("button", { type: "button", class: "boto fort", onclick: () => { if (!llegeixEnVeuAlta([cos])) mostra(null, "No hi ha veu en català. Llegeix el text o demana a algú que te'l llegeixi."); } }, icona("escolta"), "Escolta el text");
    const veure = h("button", { type: "button", class: "boto", onclick: () => { cos.hidden = !cos.hidden; veure.textContent = cos.hidden ? "Mostra el text" : "Amaga el text"; } }, "Mostra el text");
    el.append(h("div", { class: "fitxes" }, escolta, veure));
  }
  el.append(cos, cfg.glossari ? h("p", { class: "suau" }, "Les paraules subratllades tenen explicació.") : "", glossa);
  if (!q) return undefined;
  const t = llegible(h("span", {}, q.text));
  el.append(respostes(`ll${k}`, h("legend", {}, t, " ", botoEscolta(t)), q.opcions.map((o, i) => ({ text: o.text, valor: i }))));
  if (prova) el.append(h("p", { class: "consellProva" }, icona("pista"), "Toca la frase del text que ho demostra."));
  return () => {
    const i = el.querySelector(`input[name="ll${k}"]:checked`)?.value;
    if (i == null) return { be: null, text: "Tria una resposta." };
    const o = q.opcions[i];
    if (!o.be) return { be: false, text: o.retro };
    if (prova && !triades.size) return { be: null, text: "La resposta és bona. Ara toca la frase que ho demostra." };
    if (prova && ![...triades].every((x) => prova.includes(x))) return { be: false, text: "Aquesta frase no ho demostra. Busca'n una altra." };
    return { be: true, text: o.retro };
  };
}
