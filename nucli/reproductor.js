// Reproductor: carrega una activitat, el seu motor, i porta els quatre moments.
import { h, icona, llegeix, memoria, botoPreferit, CICLES, COBERTURA } from "./comu.js";
import { EXERCICIS } from "./exercicis.js";
import { llegible, llegeixEnVeuAlta, atura, botoEscolta, botoLectura, SENSE_VEU } from "./veu.js";

const MOMENTS = [["explora", "Explora"], ["practica", "Practica"], ["repte", "Repte"], ["reflexiona", "Reflexiona"]];
const NIVELLS = ["Encara em costa", "Ho faig amb ajuda", "Ho faig pel meu compte", "Ho sé explicar a algú altre"];
const app = document.getElementById("app");
const id = new URLSearchParams(location.search).get("id") || "";

try {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Identificador incorrecte");
  const [act, cat] = await Promise.all([llegeix(`activitats/${id}.json`), llegeix("data/cataleg.json")]);
  const fitxa = cat.activitats.find((a) => a.id === id);
  if (!fitxa || !/^[a-z-]+$/.test(act.motor) || fitxa.estat === "prevista") throw new Error("Activitat no disponible");
  const motor = await import(`../motors/${act.motor}/motor.js`);
  inicia(act, fitxa, cat.arees[act.area], motor);
} catch (e) {
  console.error(e);
  app.append(h("main", { class: "cont", style: "padding-block:48px" }, h("div", { class: "buit" },
    h("h1", {}, "No hem pogut obrir aquesta activitat"), h("p", {}, "Pot ser que l'enllaç estigui incomplet o que encara no estigui a punt."),
    h("a", { class: "boto fort", href: "index.html" }, "Torna a les activitats"))));
}

function inicia(act, fitxa, nomArea, motor) {
  document.title = `${act.titol} · Biblioteca Educativa`;
  document.body.dataset.cicle = act.cicle;
  document.body.dataset.area = act.area;
  document.head.append(h("link", { rel: "stylesheet", href: `motors/${act.motor}/estil.css` }));
  const clau = `mv.progres.${act.id}`;
  const fets = new Set(memoria.recupera(clau, []));
  let pistes = [], iPista = 0, continua = () => {}, exercici = 0;

  const cami = h("ol", { class: "cont" });
  const feina = h("div", { class: "feina" });
  const retro = h("div", { role: "status" });
  const bPista = h("button", { type: "button", class: "boto", onclick: () => { mostra(null, pistes[iPista++ % pistes.length]); } }, icona("pista"), h("span", {}, "Pista"));
  const textEscolta = h("span", {}, "Escolta");
  const bEscolta = h("button", { type: "button", class: "boto", onclick: () => {
    if (llegint) return atura();
    const parts = [...feina.querySelectorAll("[data-llegible]")].filter((e) => !retro.contains(e) && e.checkVisibility());
    if (!llegeixEnVeuAlta(parts, () => { llegint = false; textEscolta.textContent = "Escolta"; })) return mostra(null, SENSE_VEU);
    llegint = true;
    textEscolta.textContent = "Atura";
  } }, icona("escolta"), textEscolta);
  let llegint = false;
  feina.addEventListener("senseveu", () => mostra(null, SENSE_VEU));
  const bContinua = h("button", { type: "button", class: "boto final", onclick: () => continua() });

  app.append(h("a", { class: "salt", href: "#principal" }, "Ves al contingut"),
    h("header", { class: "capAct" }, h("div", { class: "cont" },
      h("a", { class: "boto rodo", href: "index.html", "aria-label": "Torna a les activitats" }, icona("enrere")),
      h("h1", {}, act.titol, h("small", {}, `${nomArea} · ${CICLES[act.cicle]}`)), botoLectura(), botoPreferit(act.id, act.titol, ""))),
    h("nav", { class: "cami", "aria-label": "Moments de l'activitat" }, cami),
    h("main", { id: "principal", class: "cont", tabindex: "-1", style: "outline:0" }, feina),
    h("div", { class: "peu" }, h("div", { class: "cont" }, bEscolta, bPista, bContinua)));

  function mostra(be, text) {
    const tipus = be === true ? "be" : be === false ? "revisa" : "info";
    const pre = be === true ? "Molt bé! " : be === false ? "Revisa-ho. " : "";
    const t = llegible(h("span", {}, text));
    retro.replaceChildren(h("div", { class: `retro ${tipus}` }, icona(tipus), h("p", {}, pre && h("b", {}, pre), t), text !== SENSE_VEU && botoEscolta(t)));
    retro.scrollIntoView({ block: "nearest" });
  }
  function acabat(m) { fets.add(m); memoria.desa(clau, [...fets]); pintaCami(m); }
  function pintaCami(actual) {
    cami.replaceChildren(...MOMENTS.map(([k, nom]) => h("li", {}, h("button", { type: "button", class: fets.has(k) && "fet",
      "aria-current": k === actual && "step", onclick: () => {
        if (actual === "explora" && k !== "explora") acabat("explora");
        ves(k);
      } }, h("i", {}, icona(fets.has(k) && k !== actual ? "be" : k)), nom,
      fets.has(k) && h("span", { class: "ocult" }, "fet")))));
  }
  function boto(text, fort, fn) {
    bContinua.replaceChildren(text, icona("endavant"));
    bContinua.classList.toggle("fort", fort); continua = fn;
  }
  function consigna(titol, text) {
    return h("div", { class: "consigna" }, llegible(h("h2", {}, titol)), text && llegible(h("p", {}, text)));
  }
  function posaPistes(p) { pistes = p || []; iPista = 0; bPista.hidden = !pistes.length; retro.replaceChildren(); }

  function ves(m) {
    atura();
    history.replaceState(null, "", `#${m}`);
    pintaCami(m); bContinua.hidden = false;
    ({ explora, practica, repte, reflexiona })[m]();
    window.scrollTo(0, 0);
    document.getElementById("principal").focus({ preventScroll: true });
  }
  function explora() {
    const d = act.explora, lloc = h("div");
    posaPistes(d.pistes);
    feina.replaceChildren(consigna(d.consigna, d.text), lloc, retro, docent());
    motor.munta(lloc, d.config, { mode: "explora", mostra });
    boto("Practica", true, () => { acabat("explora"); ves("practica"); });
  }
  function practica() {
    const ex = act.practica[exercici], lloc = h("div", { style: "display:grid;gap:16px" });
    const seguent = () => {
      if (exercici + 1 < act.practica.length) { exercici++; ves("practica"); }
      else { exercici = 0; ves("repte"); }
    };
    posaPistes(ex.pistes);
    const comprova = ex.tipus === "motor" ? motor.munta(lloc, ex.config, { mode: "practica", mostra }) : EXERCICIS[ex.tipus](lloc, ex);
    const b = h("button", { type: "button", class: "boto fort", onclick: () => {
      const r = comprova(); mostra(r.be, r.text);
      if (!r.be) return;
      b.disabled = true;
      if (exercici + 1 === act.practica.length) acabat("practica");
      boto(exercici + 1 === act.practica.length ? "Ves al repte" : "Següent", true, seguent);
      bContinua.focus();
    } }, "Comprova");
    feina.replaceChildren(h("p", { class: "suau" }, `Exercici ${exercici + 1} de ${act.practica.length}`), consigna(ex.consigna, ex.text), lloc, h("div", {}, b), retro);
    boto("Salta'l", false, seguent);
  }
  function repte() {
    const d = act.repte, lloc = h("div");
    posaPistes(d.pistes);
    const comprova = motor.munta(lloc, d.config, { mode: "repte", mostra });
    const b = h("button", { type: "button", class: "boto fort", onclick: () => {
      const r = comprova(); mostra(r.be, r.text);
      if (r.be) { acabat("repte"); boto("Reflexiona", true, () => ves("reflexiona")); bContinua.focus(); }
    } }, "Comprova");
    feina.replaceChildren(consigna(d.consigna, d.text), lloc, h("div", {}, b), retro);
    boto("Salta'l", false, () => ves("reflexiona"));
  }
  function reflexiona() {
    posaPistes([]);
    const blocs = fitxa.criteris.map((c, i) => h("fieldset", { class: "auto" }, h("legend", {}, llegible(h("span", {}, c.infant || c.text))),
      h("div", { class: "opcions quatre" }, NIVELLS.map((n, j) => h("label", { class: "opcio" }, h("input", { type: "radio", name: `n${i}`, value: j }), h("span", {}, n))))));
    feina.replaceChildren(consigna(act.reflexiona.consigna, act.reflexiona.text), ...blocs, retro);
    boto("Acaba", true, () => {
      const r = blocs.map((b) => b.querySelector("input:checked")?.value);
      if (r.includes(undefined)) return mostra(null, "Tria una resposta per a cada frase.");
      acabat("reflexiona");
      posaPistes([]);
      const fluix = fitxa.criteris.filter((_, i) => Number(r[i]) < 2);
      feina.replaceChildren(consigna("Has acabat el camí!", fluix.length ? "Pots tornar a practicar el que encara et costa:" : "Explica a algú com ho has fet."),
        fluix.length ? h("ul", {}, fluix.map((c) => h("li", {}, h("b", {}, c.infant || c.text)))) : "",
        h("div", { style: "display:flex;gap:12px;flex-wrap:wrap" },
          h("button", { type: "button", class: "boto", onclick: () => ves(fluix.length ? "practica" : "explora") }, icona("revisa"), "Torna-hi"),
          h("a", { class: "boto fort", href: `index.html?cicle=${act.cicle}` }, "Tria una altra activitat")));
      bContinua.hidden = true;
    });
  }
  function docent() {
    return h("details", { class: "docent" }, h("summary", {}, "Informació per al docent"),
      h("p", {}, `${COBERTURA[act.cobertura]}. Durada aproximada: ${act.durada} minuts.`), act.docent && h("p", {}, act.docent),
      h("h3", {}, "Criteris d'avaluació"), h("ul", {}, fitxa.criteris.map((c) => h("li", {}, c.text, " ", h("code", {}, c.id),
        c.rubrica && h("details", {}, h("summary", {}, "Rúbrica"), h("ol", {}, c.rubrica.map((r) => h("li", {}, r))))))),
      h("h3", {}, "Sabers"), h("ul", {}, fitxa.sabers.map((c) => h("li", {}, c.text))));
  }
  const inici = location.hash.slice(1);
  ves(MOMENTS.some(([k]) => k === inici) ? inici : "explora");
}
