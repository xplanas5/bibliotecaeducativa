import { h, icona, llegeix, preferits, botoPreferit, CICLES } from "./comu.js";
import { botoLectura } from "./veu.js";

document.querySelector("mv-cap .cap").append(botoLectura());

const $ = (id) => document.getElementById(id);
const url = new URLSearchParams(location.search);
const estat = { cicle: url.get("cicle") || "", area: url.get("area") || "", q: url.get("q") || "" };
const nomesPreferits = url.has("preferits");
const { arees, activitats } = await llegeix("data/cataleg.json");
const pla = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

customElements.define("mv-fitxa", class extends HTMLElement {
  set dades(a) {
    const llesta = a.estat !== "prevista";
    this.replaceChildren(h("article", { class: `fitxa ${llesta ? "" : "prevista"}`, "data-area": a.area },
      h("div", { class: "vinyeta" }, icona(a.icona || a.motor)),
      llesta && botoPreferit(a.id, a.titol),
      h("div", { class: "dins" },
        h("h2", {}, llesta ? h("a", { href: `activitat.html?id=${a.id}` }, a.titol) : a.titol),
        h("span", { class: "on" }, `${arees[a.area]} · ${CICLES[a.cicle]}`),
        h("p", {}, a.resum),
        h("span", { class: "estat" }, !llesta ? "En preparació" : a.estat === "revisada" ? `${a.durada} minuts` : `${a.durada} minuts · Pendent de revisió docent`))));
  }
});

if (nomesPreferits) {
  $("portada").hidden = $("filtres").hidden = true;
  $("titolPreferits").hidden = false;
  document.title = "Preferits · Biblioteca Educativa";
  const c = document.querySelector("mv-cap");
  c.replaceChildren(); c.setAttribute("pagina", "preferits"); c.connectedCallback();
  c.querySelector(".cap").append(botoLectura());
}

function botons() {
  const tries = [["", "Tots", "De 1r a 6è"], ["1", CICLES[1], "Cicle inicial"], ["2", CICLES[2], "Cicle mitjà"], ["3", CICLES[3], "Cicle superior"]];
  $("cicles").replaceChildren(...tries.map(([v, t, p]) => h("button", { type: "button", class: "cicle", "aria-pressed": String(estat.cicle === v),
    onclick: (e) => canvia("cicle", v, e) }, h("b", {}, t), h("span", {}, p))));
  $("arees").replaceChildren(...Object.entries(arees).map(([k, nom]) => h("button", { type: "button", class: "area", "data-area": k,
    "aria-pressed": String(estat.area === k), onclick: (e) => canvia("area", estat.area === k ? "" : k, e) }, h("i", {}, icona(k)), nom)));
}
function canvia(camp, valor, e) {
  const lloc = e && [e.currentTarget.parentElement, [...e.currentTarget.parentElement.children].indexOf(e.currentTarget)];
  estat[camp] = valor;
  const p = new URLSearchParams(Object.entries(estat).filter(([, v]) => v));
  history.replaceState(null, "", p.size ? `?${p}` : location.pathname);
  pinta();
  lloc?.[0].children[lloc[1]].focus();
}
function pinta() {
  if (!nomesPreferits) botons();
  const q = pla(estat.q);
  const trobades = activitats.filter((a) => nomesPreferits ? preferits.te(a.id)
    : (!estat.cicle || String(a.cicle) === estat.cicle) && (!estat.area || a.area === estat.area) && (!q || pla(`${a.titol} ${a.resum} ${a.paraules || ""}`).includes(q)));
  const n = trobades.filter((a) => a.estat !== "prevista").length, m = trobades.length - n;
  $("recompte").textContent = !trobades.length ? "" : [`${n} ${n === 1 ? "activitat" : "activitats"} per fer`, m && `${m} en preparació`].filter(Boolean).join(" · ");
  if (trobades.length) {
    $("llista").className = "graella";
    $("llista").replaceChildren(...trobades.map((a) => Object.assign(document.createElement("mv-fitxa"), { dades: a })));
  } else {
    $("llista").className = "";
    $("llista").replaceChildren(h("div", { class: "buit" }, nomesPreferits
      ? [h("p", {}, "Encara no tens cap preferit. Toca l'estrella d'una activitat per desar-la aquí."), h("a", { class: "boto", href: "index.html" }, "Mira les activitats")]
      : [h("p", {}, "Encara no hi ha cap activitat amb aquests filtres. Al mapa curricular pots veure què s'hi treballarà."),
        h("a", { class: "boto", href: `mapa.html?${new URLSearchParams({ cicle: estat.cicle || "1", area: estat.area || "medi" })}` }, icona("mapa"), "Mira-ho al mapa")]));
  }
}
$("cerca").value = estat.q;
$("cerca").addEventListener("input", (e) => canvia("q", e.target.value));
document.addEventListener("preferit", () => nomesPreferits && pinta());
pinta();
