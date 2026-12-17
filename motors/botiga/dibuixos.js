// Il·lustracions SVG de la botiga: productes, monedes i bitllets.
import { s } from "../../nucli/comu.js";

const P = (d, fill) => s("path", { d, fill });
const C = (cx, cy, r, fill) => s("circle", { cx, cy, r, fill });
const DIBUIXOS = {
  poma: () => [P("M32 20c-5-5-20-4-20 12 0 14 10 24 16 22 3-1 5-1 8 0 6 2 16-8 16-22 0-16-15-17-20-12Z", "#D6453D"), P("M31 20c0-6 2-10 6-13l3 2c-4 3-5 6-5 11Z", "#6B4A2B"), P("M38 14c2-6 8-8 14-6-2 6-8 8-14 6Z", "#4E9A51")],
  pa: () => [P("M6 36c0-12 12-18 26-18s26 6 26 18c0 8-4 12-10 12H16C10 48 6 44 6 36Z", "#D9974A"), P("M17 24l6 12h5l-6-13ZM29 22l6 13h5l-6-13ZM41 23l6 11 4-1-6-9Z", "#F3CE92")],
  suc: () => [P("M18 18h28v38H18Z", "#F08A24"), P("M18 18l5-8h18l5 8Z", "#F9B35C"), C(32, 37, 9, "#FFD27F"), P("M35 12l4-9 8 2-1 3-5-1-3 7Z", "#4A5560")],
  formatge: () => [P("M6 34 46 14c8 2 12 10 12 20Z", "#F8D66D"), P("M6 34h52v16H6Z", "#F0B93A"), C(20, 42, 4, "#D99A1C"), C(42, 40, 5, "#D99A1C"), C(38, 26, 3, "#E5AE2C")],
  platans: () => [P("M14 10c-2 22 10 40 36 42l4-6C34 42 24 28 22 10Z", "#F5CF45"), P("M24 10c2 16 12 28 32 30l1-6C42 30 34 22 31 10Z", "#E8B92B"), P("M13 6h18l1 6H13Z", "#6B4A2B")],
  aigua: () => [P("M26 6h12v8H26Z", "#0B5C8A"), P("M24 14h16l4 10v30c0 2-2 4-4 4H24c-2 0-4-2-4-4V24Z", "#A9D6EE"), P("M20 32h24v14H20Z", "#FFFFFF"), P("M32 34c4 5 4 9 0 9s-4-4 0-9Z", "#0B5C8A")],
  galetes: () => [C(24, 38, 18, "#D9974A"), C(42, 26, 18, "#E5AD66"), ...[[36, 20], [47, 22], [42, 33], [16, 38], [25, 47]].map(([x, y]) => C(x, y, 3, "#6B3E1E"))],
  globus: () => [P("M21 40l10 18 12-16 1 1-12 17h-2L20 41Z", "#4A5560"), P("M44 12c8 0 13 6 13 14S50 42 44 42s-13-8-13-16 5-14 13-14Z", "#2F7FB8"), P("M22 6c9 0 15 7 15 16S29 40 22 40 7 31 7 22 13 6 22 6Z", "#C2376F")],
};
export const producte = (id) => s("svg", { viewBox: "0 0 64 64", "aria-hidden": "true", class: "dib" }, DIBUIXOS[id]());

const BITLLET = { 5: "#A3ACB3", 10: "#D98074", 20: "#7FA9D6", 50: "#E6A35C" };
const valor = (x, y, mida, v, centre) =>
  s("text", { x, y, "font-size": mida, "font-weight": 700, fill: "#1F2933", "text-anchor": centre && "middle" }, String(v));

/** Monedes d'1 i 2 € i bitllets, esquemàtics i amb el valor sempre visible. */
export function diner(v) {
  if (v <= 2) {
    const [fora, dins] = v === 1 ? ["#D9AE45", "#DDE1E4"] : ["#C3C9CE", "#E3BC57"];
    const r = v === 1 ? 27 : 30;
    return s("svg", { viewBox: "0 0 64 64", "aria-hidden": "true", class: "moneda" },
      s("circle", { cx: 32, cy: 32, r, fill: fora, stroke: "#6F6A5A", "stroke-width": 1.5 }), C(32, 32, r - 8, dins), valor(32, 41, 26, v, true));
  }
  return s("svg", { viewBox: "0 0 112 64", "aria-hidden": "true", class: "bitllet" },
    s("rect", { x: 1, y: 3, width: 110, height: 58, rx: 4, fill: BITLLET[v], stroke: "#4A5560", "stroke-width": 1.5 }),
    s("path", { d: "M70 54V30a15 15 0 0 1 30 0v24M78 54V31a7 7 0 0 1 14 0v23", fill: "none", stroke: "#fff", "stroke-width": 3, opacity: 0.75 }),
    valor(12, 42, 30, v));
}
