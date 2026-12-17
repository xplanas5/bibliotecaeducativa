import { h, icona, llegeix, CICLES } from "./comu.js";
import { botoLectura } from "./veu.js";

document.querySelector("mv-cap .cap").append(botoLectura());

const $ = (id) => document.getElementById(id);
const url = new URLSearchParams(location.search);
const estat = { cicle: url.get("cicle") || "1", area: url.get("area") || "medi" };
const [{ arees: nomsComplets, nodes }, { arees, activitats }] = await Promise.all([llegeix("data/curriculum.json"), llegeix("data/cataleg.json")]);
const perCriteri = {};
activitats.filter((a) => a.estat !== "prevista").forEach((a) => a.criteris.forEach((c) => (perCriteri[c.id] ??= []).push(a)));

function canvia(camp, valor, e) {
  const pare = e.currentTarget.parentElement, i = [...pare.children].indexOf(e.currentTarget);
  estat[camp] = valor;
  history.replaceState(null, "", `?${new URLSearchParams(estat)}`);
  pinta();
  pare.children[i].focus();
}
function pinta() {
  $("cicles").replaceChildren(...Object.entries(CICLES).map(([k, t]) => h("button", { type: "button", class: "boto",
    "aria-pressed": String(estat.cicle === k), onclick: (e) => canvia("cicle", k, e) }, t)));
  $("arees").replaceChildren(...Object.entries(arees).map(([k, t]) => h("button", { type: "button", class: "area", "data-area": k,
    "aria-pressed": String(estat.area === k), onclick: (e) => canvia("area", k, e) }, h("i", {}, icona(k)), t)));
  const node = nodes.find((n) => String(n.cicle) === estat.cicle && n.area === estat.area);
  $("llista").dataset.area = estat.area;
  if (!node) {
    $("recompte").textContent = "";
    $("titolArea").textContent = nomsComplets[estat.area];
    $("llista").replaceChildren(h("p", { class: "buit" }, "Aquesta àrea només es fa a cicle superior."));
    return;
  }
  const crits = node.competencies.flatMap((c) => c.criteris);
  const fets = crits.filter((c) => perCriteri[c.id]).length;
  $("titolArea").textContent = nomsComplets[estat.area];
  $("recompte").textContent = `${node.competencies.length} competències · ${crits.length} criteris · ${fets} amb activitat`;
  $("llista").replaceChildren(...node.competencies.map((c, i) => {
    const n = c.criteris.filter((x) => perCriteri[x.id]).length;
    return h("details", { class: "comp", open: n > 0 },
      h("summary", {}, h("span", { class: "num" }, String(i + 1)), h("span", {}, c.text), h("span", { class: "compte" }, `${n} de ${c.criteris.length} criteris`)),
      h("ul", {}, c.criteris.map((x) => h("li", { class: "crit" }, x.infant && h("q", {}, x.infant), h("p", { class: x.infant && "suau" }, x.text),
        (perCriteri[x.id] || []).map((a) => h("a", { href: `activitat.html?id=${a.id}` }, icona(a.icona || a.motor), a.titol))))));
  }));
}
pinta();
