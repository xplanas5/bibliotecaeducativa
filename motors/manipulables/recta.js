// Recta numèrica amb salts. config: min, max, inici, salts, ruta (nombres per on cal passar, l'últim és el final), maxSalts.
import { h, s } from "../../nucli/comu.js";

export function munta(el, cfg, { mode, mostra }) {
  const { min = 0, max = 20, inici, salts, ruta } = cfg;
  const fets = [];
  const X = (n) => 30 + ((n - min) * 740) / (max - min);
  const Y = 120;
  const parades = () => fets.reduce((p, d) => [...p, p.at(-1) + d], [inici]);
  const dibuix = h("div", { class: "desplaca rectaLloc", tabindex: "0", role: "region", "aria-label": "Recta numèrica" });
  const compte = h("p", { class: "compteRecta", "aria-live": "polite" });

  function pinta() {
    const p = parades(), ara = p.at(-1);
    dibuix.replaceChildren(s("svg", { viewBox: "0 0 800 170", class: "recta", "aria-hidden": "true" },
      s("path", { d: `M14 ${Y}H786`, class: "eix" }),
      Array.from({ length: max - min + 1 }, (_, i) => min + i).flatMap((n) => [
        s("path", { d: `M${X(n)} ${Y - 8}v16`, class: "eix" }),
        s("text", { x: X(n), y: Y + 36, class: ruta?.includes(n) ? "num meta" : "num" }, String(n))]),
      fets.map((d, i) => {
        const a = X(p[i]), b = X(p[i + 1]), alt = Math.min(96, 30 + Math.abs(b - a) * 0.4);
        return s("g", { class: d > 0 ? "salt-mes" : "salt-menys" }, s("path", { d: `M${a} ${Y - 8}Q${(a + b) / 2} ${Y - alt * 1.6} ${b} ${Y - 8}` }),
          s("text", { x: (a + b) / 2, y: Y - alt * 0.8 - 12 }, `${d > 0 ? "+" : "-"}${Math.abs(d)}`));
      }),
      (ruta || []).map((n) => s("path", { d: `M${X(n)} ${Y - 10}v-30l18 8-18 8`, class: "bandera" })),
      s("circle", { cx: X(ara), cy: Y, r: 13, class: "granota" }), s("circle", { cx: X(ara) - 5, cy: Y - 11, r: 5, class: "granota" }), s("circle", { cx: X(ara) + 5, cy: Y - 11, r: 5, class: "granota" }),
      s("circle", { cx: X(ara) - 5, cy: Y - 12, r: 2, fill: "#fff" }), s("circle", { cx: X(ara) + 5, cy: Y - 12, r: 2, fill: "#fff" })));
    compte.textContent = `${inici}${fets.map((d) => ` ${d > 0 ? "+" : "-"} ${Math.abs(d)}`).join("")}${fets.length ? ` = ${ara}` : ""}`;
    dibuix.scrollLeft = (X(ara) / 800) * dibuix.scrollWidth - dibuix.clientWidth / 2;
    desfes.disabled = !fets.length;
  }
  const salta = (d) => {
    const ara = parades().at(-1) + d;
    if (ara < min || ara > max) return mostra(null, `Aquest salt surt de la recta. Va del ${min} al ${max}.`);
    if (fets.length < 12) { fets.push(d); pinta(); }
  };
  const boto = (d) => h("button", { type: "button", class: "boto", "aria-label": `${d > 0 ? "Endavant" : "Enrere"} ${Math.abs(d)}`, onclick: () => salta(d) }, `${d > 0 ? "+" : "-"} ${Math.abs(d)}`);
  const desfes = h("button", { type: "button", class: "boto", onclick: () => { fets.pop(); pinta(); if (desfes.disabled) el.querySelector(".saltsFila button").focus(); } }, "Desfés l'últim salt");
  el.append(dibuix, compte, h("div", { class: "saltsFila", role: "group", "aria-label": "Endavant" }, salts.map((d) => boto(d))),
    h("div", { class: "saltsFila", role: "group", "aria-label": "Enrere" }, salts.map((d) => boto(-d))), h("div", {}, desfes));
  pinta();
  if (mode === "explora") return undefined;

  return () => {
    const p = parades(), final = ruta.at(-1);
    if (!fets.length) return { be: null, text: "Fes saltar la granota." };
    let des = 1;
    for (const meta of ruta) {
      const on = p.indexOf(meta, des);
      if (on < 0) return { be: false, text: p.at(-1) === final && ruta.length > 1 ? `Primer has de passar pel ${meta}.` : `Ets al ${p.at(-1)}. Has d'arribar al ${meta}.` };
      des = on + 1;
    }
    if (p.at(-1) !== final) return { be: false, text: `Ets al ${p.at(-1)}. Has d'acabar al ${final}.` };
    if (cfg.maxSalts && fets.length > cfg.maxSalts) return { be: false, text: `Hi arribes! Ara prova-ho amb ${cfg.maxSalts} salts.` };
    if (ruta.length > 1 && final === inici) {
      const d = ruta[0] - inici;
      return { be: true, text: `${inici} + ${d} = ${ruta[0]} i ${ruta[0]} - ${d} = ${inici}. Restar desfà la suma.` };
    }
    return { be: true, text: compte.textContent };
  };
}
