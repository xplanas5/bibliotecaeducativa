// Simetria en una graella. config: files, cols, eix ("v" o "h"), figura ([fila, columna] de la meitat donada).
import { h } from "../../nucli/comu.js";

export function munta(el, cfg, { mode }) {
  const { files, cols, eix = "v" } = cfg;
  const clau = (f, c) => `${f},${c}`;
  const reflex = (f, c) => (eix === "v" ? [f, cols - 1 - c] : [files - 1 - f, c]);
  const donada = (f, c) => (eix === "v" ? c < cols / 2 : f < files / 2);
  const pintades = new Set((cfg.figura || []).map(([f, c]) => clau(f, c)));
  const lliure = mode === "explora";
  const caselles = new Map();

  const mostra = (f, c) => {
    const b = caselles.get(clau(f, c)), si = pintades.has(clau(f, c));
    b.classList.toggle("pintada", si);
    if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", String(si));
    else b.setAttribute("aria-label", `Fila ${f + 1}, columna ${c + 1}${si ? ", pintada" : ""}`);
  };
  const toca = (f, c) => {
    const si = !pintades.has(clau(f, c));
    for (const [x, y] of lliure ? [[f, c], reflex(f, c)] : [[f, c]]) {
      pintades[si ? "add" : "delete"](clau(x, y));
      mostra(x, y);
    }
  };
  const graella = h("div", { class: `graellaMirall eix-${eix}`, style: `--cols:${cols}`, role: "group", "aria-label": "Graella amb un mirall al mig" });
  for (let f = 0; f < files; f++) {
    for (let c = 0; c < cols; c++) {
      const vora = eix === "v" ? c === cols / 2 : f === files / 2;
      const fixa = !lliure && donada(f, c);
      const b = h(fixa ? "span" : "button", { class: `casella ${vora ? "vora" : ""} ${fixa ? "fixa" : ""}`, type: fixa ? null : "button", role: fixa ? "img" : null,
        "aria-label": `Fila ${f + 1}, columna ${c + 1}`, onclick: fixa ? null : () => toca(f, c) });
      caselles.set(clau(f, c), b);
      graella.append(b);
      mostra(f, c);
    }
  }
  el.append(graella);
  if (lliure) {
    if (cfg.figura) cfg.figura.forEach(([f, c]) => { const [x, y] = reflex(f, c); pintades.add(clau(x, y)); mostra(x, y); });
    el.append(h("div", { style: "margin-top:14px" }, h("button", { type: "button", class: "boto", onclick: () => {
      pintades.clear();
      caselles.forEach((_, k) => mostra(...k.split(",").map(Number)));
    } }, "Esborra-ho tot")));
    return undefined;
  }
  return () => {
    let falten = 0, sobren = 0;
    for (let f = 0; f < files; f++) {
      for (let c = 0; c < cols; c++) {
        if (donada(f, c)) continue;
        const cal = pintades.has(clau(...reflex(f, c))), hi = pintades.has(clau(f, c));
        if (cal && !hi) falten++;
        if (!cal && hi) sobren++;
      }
    }
    if (falten === cfg.figura.length && !sobren) return { be: null, text: "Toca les caselles de l'altra banda del mirall." };
    if (sobren) return { be: false, text: `Hi ha ${sobren === 1 ? "1 casella" : `${sobren} caselles`} fora de lloc. Compta quant hi ha fins al mirall.` };
    if (falten) return { be: false, text: `Vas bé. ${falten === 1 ? "Falta 1 casella" : `Falten ${falten} caselles`}.` };
    return { be: true, text: "Les dues meitats són iguals, però girades com en un mirall." };
  };
}
