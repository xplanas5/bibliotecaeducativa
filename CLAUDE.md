# Activitats del Mapa Curricular de Primària

Web gratuïta amb activitats interactives (simulació i pràctica) vinculades als criteris
d'avaluació de primària a Catalunya. Pla: `docs/PLA.md`. Prompts per fases: `docs/PROMPTS.md`.

## Arquitectura
- Web estàtica a GitHub Pages. JavaScript natiu (mòduls ES i Web Components), HTML i CSS.
  Sense framework, sense npm i sense pas de compilació.
- Eines de validació i generació en Python 3 (`scripts/`). En aquest ordinador no hi ha Node.
- Servidor local: `python -m http.server 8000`.
- Les activitats són dades: `activitats/<id>.json` indica un motor i el seu contingut.
  Els motors viuen a `motors/<nom>/`. No es crea mai una pàgina HTML per activitat.
- Firebase (pla Spark) només per al compte de docent i els preferits.

## Dades curriculars
- `data/curriculum.json` és la font de veritat. Es genera amb `scripts/extreu_curriculum.py`.
- La unitat és el cicle (1, 2, 3), no el curs. Identificadors: `mates.1.c2.1` (criteri),
  `mates.1.b6.1` (saber). No te n'inventis cap: comprova'ls al fitxer.
- Els identificadors són posicionals. Un cop publicada la primera activitat no es poden reordenar.
- No facis servir la pestanya `Mapa` del full de càlcul: és incompleta i té columnes desplaçades.

## Tota activitat
1. Quatre moments: Explora (simulació) → Practica → Repte (context nou) → Reflexiona.
2. Declara entre 1 i 4 criteris i els sabers que treballa de debò. No n'inflis la llista.
3. Declara `cobertura`: `completa`, `parcial` o `suport` (quan la competència és presencial).
4. La retroacció explica el perquè. Res de puntuacions comparatives, rànquings ni compte enrere.
5. Funciona amb teclat, tàctil i lector de pantalla, des de 360 px d'ample.
6. Tot text té botó d'escolta. Al cicle 1 les consignes tenen 12 paraules com a màxim.

## Estil
- Tota la interfície i totes les activitats en català (cap versió en aranès). Excepció: llengua estrangera. Colors, mides i tipografia només via variables de `nucli/estil.css`.
- Apte per a dislèxia d'entrada, per a tothom: criteris a `docs/DISLEXIA.md`. Mides en `rem`, mai en px.
  Els textos que llegeix l'alumnat passen per `llegible()` (`nucli/veu.js`) perquè es puguin escoltar.
- Ha de funcionar amb els ajustos de lectura al màxim a 360 px i amb el tema fosc.
- WCAG 2.2 AA. El color no és mai l'únic senyal. Respecta `prefers-reduced-motion`.
- Noms, famílies i contextos diversos, i entorns de Catalunya (rurals i urbans).

## Privacitat
- L'alumnat no s'identifica mai i cap resposta seva surt del dispositiu.
- Cap dada personal, fitxer .xlsx ni credencial al repositori, que és públic.
- Sense analítica de tercers, fonts remotes ni rastrejadors.

## Abans de donar una feina per feta
Executa `python scripts/valida.py` (quan existeixi), prova l'activitat al navegador i digues
què no has pogut comprovar.
