// Ombres al llarg del dia. El sol surt per l'esquerra (est), és més alt a la 1 del migdia i es pon per la dreta.
// config.objectiu: { curta } o { passes, costat } (costat: "dreta" o "esquerra").
import { h, s } from "../../nucli/comu.js";

const PRIMERA = 8, ULTIMA = 18, ALT = 70;

/** Model simplificat: el sol puja fins a 65 graus. L'ombra es mesura en passes de 10 unitats del dibuix. */
export function ombraA(hora) {
  const arc = ((hora - 7) * Math.PI) / 12, alcada = ((65 * Math.PI) / 180) * Math.sin(arc);
  const llarg = ALT / Math.tan(alcada);
  return { arc, llarg, passes: Math.round(llarg / 10), costat: hora < 13 ? "dreta" : hora > 13 ? "esquerra" : "" };
}

export function munta(el, cfg, { mode }) {
  let hora = 9, mogut = false;
  const dibuix = h("div", { class: "cel-ombra" }), text = h("p", { class: "lectura", "aria-live": "polite" });
  const barra = h("input", { type: "range", min: PRIMERA, max: ULTIMA, value: hora, class: "rang", "aria-label": "Hora del dia" });
  const pinta = () => {
    const { arc, llarg, passes, costat } = ombraA(hora), x = 400 - 330 * Math.cos(arc), y = 235 - 205 * Math.sin(arc), punta = costat === "esquerra" ? 400 - llarg : 400 + llarg;
    barra.value = String(hora);
    barra.setAttribute("aria-valuetext", `Les ${hora}`);
    dibuix.replaceChildren(s("svg", { viewBox: "0 0 800 300", "aria-hidden": "true" },
      s("rect", { width: 800, height: 300, fill: "#CFE6F5" }), s("path", { d: "M70 235A330 205 0 0 1 730 235", fill: "none", stroke: "#7FA8C2", "stroke-width": 3, "stroke-dasharray": "4 10" }),
      s("rect", { y: 235, width: 800, height: 65, fill: "#B7CE9A" }),
      s("path", { d: `M392 240H408L${costat ? punta : 408} 252L392 252Z`, fill: "#3C4A3A", opacity: 0.75 }),
      s("circle", { cx: x, cy: y, r: 30, fill: "#F4B92E", stroke: "#C98A00", "stroke-width": 3 }),
      s("path", { d: "M392 245v-48h16v48Z", fill: "#7A5230" }), s("circle", { cx: 400, cy: 188, r: 27, fill: "#3F8F4F" })));
    text.textContent = `Hora: ${hora}. L'ombra fa ${passes} passes${costat ? ` i va cap ${costat === "dreta" ? "a la dreta" : "a l'esquerra"}` : ""}.`;
  };
  const mou = (d) => { hora = Math.max(PRIMERA, Math.min(ULTIMA, hora + d)); mogut = true; pinta(); };
  barra.addEventListener("input", () => { hora = Number(barra.value); mogut = true; pinta(); });
  el.append(dibuix, text, barra, h("div", { class: "fitxes" }, h("button", { type: "button", class: "boto", onclick: () => mou(-1) }, "1 hora abans"), h("button", { type: "button", class: "boto", onclick: () => mou(1) }, "1 hora després")));
  pinta();
  if (mode === "explora") return undefined;
  return () => {
    const o = cfg.objectiu, { passes, costat } = ombraA(hora);
    if (!mogut) return { be: null, text: "Mou el sol per canviar l'ombra." };
    if (o.curta) return hora === 13 ? { be: true, text: "El sol és ben amunt. Per això l'ombra és curta." } : { be: false, text: "Encara pot ser més curta. Puja més el sol." };
    if (passes !== o.passes) return { be: false, text: `Ara fa ${passes} passes. N'ha de fer ${o.passes}.` };
    if (costat !== o.costat) return { be: false, text: "Té la mida bona, però va cap a l'altra banda." };
    return { be: true, text: "L'ombra va sempre a l'altra banda del sol." };
  };
}
