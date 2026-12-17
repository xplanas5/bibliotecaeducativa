// Quadrícula per a la multiplicació, l'àrea i el perímetre.
// config.forma: "rectangle" (files i columnes amb botons) o "lliure" (es pinten caselles).
// objectiu: { files, cols, area, perimetre, maxima }; maneres (rectangles diferents que cal desar); girIgual; max.
import { h } from "../../nucli/comu.js";
import { pas } from "../../nucli/exercicis.js";

export const munta = (el, cfg, ctx) => (cfg.forma === "lliure" ? lliure : rectangle)(el, cfg, ctx);

function rectangle(el, cfg, { mode }) {
  const max = cfg.max || 10, o = cfg.objectiu || {}, desats = [], explora = mode === "explora";
  const dibuix = h("div", { class: "rajoles", role: "img" }), text = h("p", { class: "resumBlocs", "aria-live": "polite" }), llista = h("ul", { class: "maneres" });
  const files = pas("Files", 2, 1, max, () => pinta()), cols = pas("Columnes", 3, 1, max, () => pinta());
  function pinta() {
    const f = files.valor(), c = cols.valor();
    dibuix.style.setProperty("--cols", c);
    dibuix.setAttribute("aria-label", `Rectangle de ${f} files i ${c} columnes`);
    dibuix.replaceChildren(...Array.from({ length: f * c }, () => h("i", {})));
    text.replaceChildren(`${f} × ${c}`, explora ? h("b", {}, ` = ${f * c}`) : "", explora ? ` (${Array(f).fill(c).join(" + ")})` : "");
  }
  pinta();
  el.append(h("div", { class: "fitxes dosPassos" }, files.el, cols.el), dibuix, text);
  if (explora) return undefined;
  if (cfg.maneres) {
    el.append(h("div", { class: "desaManera" }, h("button", { type: "button", class: "boto", onclick: () => {
      if (desats.length < 8) desats.push([files.valor(), cols.valor()]);
      llista.replaceChildren(...desats.map(([f, c]) => h("li", {}, `${f} × ${c}`)));
    } }, "Desa aquest rectangle"), llista));
  }
  return () => {
    const f = files.valor(), c = cols.valor();
    if (cfg.maneres) {
      if (!desats.length) return { be: null, text: "Fes un rectangle i desa'l." };
      const bons = new Set(desats.filter(([x, y]) => x * y === o.area).map((p) => (cfg.girIgual ? [...p].sort((x, y) => x - y) : p).join(" × ")));
      if (bons.size >= cfg.maneres) return { be: true, text: `${[...bons].join(", ")}: tots fan ${o.area}.` };
      const mal = desats.find(([x, y]) => x * y !== o.area);
      if (mal) return { be: false, text: `${mal[0]} × ${mal[1]} = ${mal[0] * mal[1]}. N'han de ser ${o.area}.` };
      return { be: false, text: `En tens ${bons.size} de ${cfg.maneres}. Prova un altre nombre de files.` };
    }
    if (f === o.files && c === o.cols) return { be: true, text: `${f} × ${c} = ${f * c}` };
    if (c === o.files && f === o.cols) return { be: false, text: "Hi ha les mateixes rajoles, però has girat files i columnes." };
    return { be: false, text: `Has fet ${f} files i ${c} columnes. Torna a llegir què es demana.` };
  };
}

function lliure(el, cfg, { mode }) {
  const { files, cols } = cfg, o = cfg.objectiu || {}, pintades = new Set(), clau = (f, c) => `${f},${c}`;
  const veins = (k) => { const [f, c] = k.split(",").map(Number); return [clau(f - 1, c), clau(f + 1, c), clau(f, c - 1), clau(f, c + 1)]; };
  const perimetre = () => [...pintades].reduce((t, k) => t + veins(k).filter((v) => !pintades.has(v)).length, 0);
  const unida = () => {
    const vist = new Set(), cua = [...pintades].slice(0, 1);
    while (cua.length) {
      const k = cua.pop();
      if (!vist.has(k)) { vist.add(k); cua.push(...veins(k).filter((v) => pintades.has(v))); }
    }
    return vist.size === pintades.size;
  };
  const text = h("p", { class: "resumBlocs", "aria-live": "polite" });
  const diu = () => { if (mode === "explora") text.textContent = `Àrea: ${pintades.size} caselles. Perímetre: ${perimetre()} costats.`; };
  const posa = (b, si) => { b.classList.toggle("pintada", si); b.setAttribute("aria-pressed", String(si)); };
  const botons = Array.from({ length: files * cols }, (_, i) => {
    const f = Math.floor(i / cols), c = i % cols, k = clau(f, c);
    const b = h("button", { type: "button", class: "casella", "aria-pressed": "false", "aria-label": `Fila ${f + 1}, columna ${c + 1}`, onclick: () => {
      const si = !pintades.has(k);
      pintades[si ? "add" : "delete"](k);
      posa(b, si); diu();
    } });
    return b;
  });
  el.append(h("div", { class: "graellaMirall", style: `--cols:${cols}`, role: "group", "aria-label": "Quadrícula" }, botons), text,
    h("button", { type: "button", class: "boto", onclick: () => { pintades.clear(); botons.forEach((b) => posa(b, false)); diu(); } }, "Esborra-ho tot"));
  diu();
  if (mode === "explora") return undefined;
  return () => {
    const a = pintades.size, p = perimetre();
    if (!a) return { be: null, text: "Pinta caselles per fer la figura." };
    if (!unida()) return { be: false, text: "Les caselles s'han de tocar per un costat. La figura ha de ser d'una sola peça." };
    if (o.maxima) {
      if (p !== o.perimetre) return { be: false, text: `El perímetre és ${p}. Ha de ser ${o.perimetre}.` };
      if (a !== o.area) return { be: false, text: `El perímetre està bé i l'àrea és ${a}. Encara n'hi pot cabre més.` };
    }
    if (a !== o.area) return { be: false, text: `Has pintat ${a} caselles. N'han de ser ${o.area}.` };
    if (o.perimetre && p !== o.perimetre) return { be: false, text: `L'àrea està bé. El perímetre és ${p} i ha de ser ${o.perimetre}. ${p > o.perimetre ? "Ajunta més les caselles." : "Estira més la figura."}` };
    return { be: true, text: `Àrea: ${a} caselles. Perímetre: ${p} costats.` };
  };
}
