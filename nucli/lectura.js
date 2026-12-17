// Ajustos de lectura. Es carrega al <head> com a script clàssic perquè s'apliquin abans de pintar.
// Criteris i valors inicials adaptats de Lletra Amiga (vegeu docs/DISLEXIA.md).
(function () {
  const CLAU = "mv.lectura";
  const INICIALS = { lletra: "lexend", mida: 20, linia: 1.8, espai: 0.02, to: "cap", tema: "sistema", inici: false, pal: false, veu: 0.9 };
  const LIMITS = { mida: [16, 30], linia: [1.3, 2.2], espai: [0, 0.15], veu: [0.6, 1.2] };
  const OPCIONS = { lletra: ["lexend", "atkinson"], to: ["cap", "crema", "blau", "verd", "rosa", "gris"], tema: ["clar", "sistema", "fosc"] };
  const fosc = matchMedia("(prefers-color-scheme: dark)");

  function neteja(v) {
    const n = { ...INICIALS };
    for (const k of Object.keys(INICIALS)) {
      const x = v?.[k];
      if (LIMITS[k]) { if (Number.isFinite(x)) n[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], x)); }
      else if (OPCIONS[k]) { if (OPCIONS[k].includes(x)) n[k] = x; }
      else n[k] = x === true;
    }
    return n;
  }
  let valors;
  try { valors = neteja(JSON.parse(localStorage.getItem(CLAU))); } catch { valors = { ...INICIALS }; }

  function aplica() {
    const r = document.documentElement;
    r.style.setProperty("--mida", `${valors.mida}px`);
    r.style.setProperty("--linia-text", valors.linia);
    r.style.setProperty("--espai", `${valors.espai}em`);
    r.dataset.lletra = valors.lletra;
    r.dataset.to = valors.to;
    r.dataset.tema = valors.tema === "sistema" ? (fosc.matches ? "fosc" : "clar") : valors.tema;
    r.classList.toggle("pal", valors.pal);
  }
  window.Lectura = {
    INICIALS, LIMITS,
    valors: () => ({ ...valors }),
    canvia(nous) {
      valors = neteja({ ...valors, ...nous });
      try { localStorage.setItem(CLAU, JSON.stringify(valors)); } catch { /* mode privat */ }
      aplica();
      document.dispatchEvent(new CustomEvent("lectura"));
    },
  };
  fosc.addEventListener("change", aplica);
  aplica();
})();
