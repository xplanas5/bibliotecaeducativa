# Pla d'acció

## 1. Què hi ha al mapa curricular

Els dos cursos de cada cicle tenen exactament el mateix contingut. Per això es treballa per cicle,
no per curs: cal cobrir **503 criteris** i no 1.006.

| Àrea o competència | Cicle 1 | Cicle 2 | Cicle 3 | Criteris | Activitats (mínim) |
|---|---:|---:|---:|---:|---:|
| Medi natural, social i cultural | 24 | 32 | 33 | 89 | 30 |
| Llengua catalana, castellana i aranès | 23 | 23 | 23 | 69 | 23 |
| Llengua estrangera | 17 | 25 | 25 | 67 | 22 |
| Matemàtiques | 14 | 20 | 21 | 55 | 18 |
| Educació física | 15 | 15 | 15 | 45 | 15 |
| Educació artística | 8 | 11 | 11 | 30 | 10 |
| Valors cívics i ètics | – | – | 17 | 17 | 6 |
| Competència digital | 7 | 16 | 17 | 40 | 13 |
| Personal, social i aprendre a aprendre | 10 | 14 | 14 | 38 | 13 |
| Ciutadana | 9 | 9 | 10 | 28 | 9 |
| Emprenedora | 7 | 9 | 9 | 25 | 8 |
| **Total** | **134** | **174** | **195** | **503** | **167** |

A més, hi ha 1.011 sabers. La darrera columna és una estimació: suposa que cada activitat
treballa uns 3 criteris. Matemàtiques i llengües en demanaran més, perquè els sabers hi pesen més.

El text complet és a `data/curriculum.json`, amb la versió "en paraules d'infant" i la rúbrica
de quatre nivells de cada criteri.

### Errors detectats al full de càlcul

1. **Columnes desplaçades.** A 4T no hi ha Valors i tot el que ve després queda sota una capçalera
   equivocada: sota "Competència ciutadana", per exemple, hi ha blocs i sabers de Competència digital.
   A 3R, 5È i 6È només es desplaça la competència personal, social i d'aprendre a aprendre.
2. **La pestanya `Mapa` hereta l'error** i, a més, li falten elements a tots els cursos.
3. **28 criteris sense rúbrica**: competència personal, social i d'aprendre a aprendre (cicles 2 i 3).
4. **Textos tallats o bruts**: "hàbits de vida so", números de nota al peu enganxats
   ("aprenentatge9") i guionets perduts ("gestionarlos").

`curriculum.json` ja té resolts els punts 1 i 2. Els punts 3 i 4 són a la fase 0.
Si una altra aplicació llegeix aquest full, també li convé la correcció.

## 2. Què pot fer una aplicació i què no

Una aplicació no pot certificar una competència: la pot fer practicar i en pot donar evidències.
Cada activitat ho declara amb un camp `cobertura`:

- **Completa**: es treballa i es comprova en pantalla (càlcul, comprensió lectora, programació per blocs).
- **Parcial**: se n'assaja una part (conversa, presa de decisions, experimentació).
- **Suport**: passa fora de la pantalla (joc motriu, treball en equip). L'aplicació prepara,
  guia i ajuda a registrar.

Gairebé tota l'educació física i una bona part de la personal i la ciutadana seran de suport.

## 3. Tecnologia

**Recomanació: web estàtica a GitHub Pages, GitHub Actions per validar i publicar, i Firebase
només per al compte i els preferits.**

| | GitHub Pages + Firebase | Tot en Apps Script |
|---|---|---|
| Rapidesa | Fitxers estàtics, càrrega ràpida | Cada visita executa un script |
| Ús simultani | Adequat per a tota la comunitat | Topalls d'execucions simultànies |
| Obrir-ho sense compte | Sí | Depèn de la configuració del domini |
| Sense connexió | Possible | No |
| Col·laboració i versions | Nativa a GitHub | Limitada |
| Compte xtec | Amb Firebase Authentication | Natiu dins el domini |
| Cost | 0 € dins dels límits | 0 € dins dels límits |

GitHub Actions no pot gestionar l'inici de sessió: només executa tasques quan canvia el codi.
Per això cal una segona peça. Apps Script queda com a **pla B per als preferits** si el domini xtec
bloqueja Firebase.

### Límits gratuïts

- **GitHub Pages**: web de fins a 1 GB i uns 100 GB de trànsit al mes (límit orientatiu).
  El repositori ha de ser públic.
- **GitHub Actions**: gratuït en repositoris públics amb màquines estàndard.
- **Firestore (Spark)**: 50.000 lectures i 20.000 escriptures al dia. Amb un document per docent,
  cada sessió gasta una lectura. El pla Spark no demana targeta: si se supera el límit, els
  preferits deixen de sincronitzar-se fins l'endemà, però no arriba cap factura.

### Per què sense framework

Una web que ha de durar anys i que mantindran docents no hauria de dependre d'actualitzar paquets.
A més, en aquest ordinador no hi ha Node. Amb JavaScript natiu només cal Python, que ja hi és.

### La decisió clau: motors i contingut

No es programen 167 aplicacions. Es programen **13 motors** i cada activitat és un fitxer JSON que
n'omple un. Així, una millora d'accessibilitat arriba a totes les activitats alhora, i un docent pot
proposar una activitat sense programar.

## 4. Tipus d'activitat

Totes segueixen els mateixos quatre moments:

1. **Explora**: simulació lliure, sense resposta correcta.
2. **Practica**: exercicis graduats, amb pistes i retroacció.
3. **Repte**: aplicació en un context nou i sense ajudes.
4. **Reflexiona**: autoavaluació amb la frase "en paraules d'infant" i els quatre nivells de la rúbrica.

| Motor | Què simula | Àrees principals |
|---|---|---|
| `laboratori` | Experiment amb variables, mesura i predicció | Medi |
| `sistema` | Ecosistema, cos humà, aigua, energia, clima | Medi, EF |
| `botiga` | Compres, canvi, pressupost, projecte | Mates, Emprenedora |
| `manipulables` | Recta, blocs, fraccions, geometria, balança | Mates |
| `dades` | Recollida de dades, gràfics i atzar | Mates, Medi |
| `programa` | Blocs que mouen un robot per una graella | Digital, Mates |
| `entorn-digital` | Cercador, correu i contrasenyes ficticis | Digital, Llengua |
| `conversa` | Diàleg amb decisions i conseqüències | Estrangera, Valors, Ciutadana, Personal |
| `comprensio` | Text o àudio amb recerca d'evidències | Llengua, Estrangera |
| `taller-textos` | Planificar, escriure, revisar i editar | Llengua, Estrangera |
| `mapa-temps` | Mapes, itineraris i línies del temps | Medi, Ciutadana |
| `estudi` | So, ritme, imatge i color | Artística |
| `quadern` | Guia i registre d'una tasca presencial | EF, Personal, treball en equip |
| `entorn` | Ombres, equilibris, xarxes tròfiques, comparacions, fonts i històries amb decisions | Medi, Valors, Ciutadana |
| `paraules` | Frases que concorden, buits, revisió d'errors, lectura amb evidències i pauses | Llengua, Estrangera |

El moment Practica comparteix un mateix joc d'exercicis: triar, ordenar, relacionar, classificar,
omplir i situar. Formen part del nucli, no de cada motor.

## 5. Estil comú

- **Caràcter**: net, càlid i tranquil. Una sola tasca per pantalla i cap animació decorativa.
- **Estructura fixa**: capçalera amb títol i àrea, barra dels quatre moments, zona de treball i peu
  amb Escolta, Pista i Continua. Sempre al mateix lloc.
- **Tipografia i lectura**: Lexend, amb Atkinson Hyperlegible com a alternativa, i ajustos de lectura a tot
  el web. Criteris per a dislèxia a `docs/DISLEXIA.md`.
- **Formes**: cantonades de 12 px, botons de 48 px com a mínim, il·lustració SVG de traç pla.
- **Colors base**: fons `#FBF9F4`, text `#1F2933`, acció `#0B5C8A`, encert `#1E6B3A`, revisa `#8A4B00`.
- **Error**: "Revisa-ho" en ocre i amb icona, mai una creu vermella.

| Àrea | Color | Àrea | Color |
|---|---|---|---|
| Medi | `#2E7D32` | Valors | `#8A5A00` |
| Artística | `#AD1457` | Ciutadana | `#4E5B31` |
| Educació física | `#BF360C` | Digital | `#3949AB` |
| Llengua | `#1565C0` | Emprenedora | `#9C4400` |
| Estrangera | `#6A1B9A` | Personal | `#A02C5A` |
| Matemàtiques | `#00697A` | | |

Tots superen el contrast AA (4,5:1) amb text blanc a sobre i també damunt del fons. Com que n'hi ha
de semblants, cada àrea porta sempre icona i nom.

## 6. Comptes, preferits i privacitat

- **Qualsevol persona** pot fer totes les activitats sense compte.
- **L'alumnat no inicia mai sessió.** El progrés es desa només al seu dispositiu.
- **Els docents** entren amb Google. Només s'admeten adreces `@xtec.cat`, i ho comproven les regles
  de Firestore, no pas només la pantalla.
- **Preferits**: funcionen també sense compte, desats al navegador. En entrar, es fusionen amb el compte.
- **Dades desades a Firestore**: un document per docent amb la llista d'activitats. Cap nom ni correu.
  Firebase Authentication sí que conserva el correu, el nom i la foto del compte.
- Hi haurà un botó per esborrar el compte i una pàgina de privacitat.

## 7. Riscos

| Risc | Resposta |
|---|---|
| L'administració de xtec.cat pot bloquejar l'accés d'aplicacions externes | Provar-ho a la fase 0, abans de construir res. Pla B amb Apps Script |
| Protecció de dades en l'àmbit educatiu | Consultar-ho amb el Departament abans d'obrir els comptes a altres docents |
| Errors de contingut generat amb IA | Cap activitat passa a `revisada` sense que la validi un docent |
| Veu en català absent en alguns dispositius | Detectar-ho i oferir àudio pregravat al cicle 1 |
| Volum de feina | Publicar per lots. El web ja és útil amb les 6 activitats del pilot |

## 8. Fases

| Fase | Resultat | Es passa a la següent quan... |
|---|---|---|
| 0. Fonaments | Dades netes, repositori i prova d'inici de sessió | Un compte xtec real hi entra, o s'activa el pla B |
| 1. Nucli | Estil, components, catàleg i validador | El catàleg funciona amb teclat i mòbil |
| 2. Pilot | 6 motors amb 1 activitat cadascun | S'ha provat amb alumnat de cada cicle |
| 3. Comptes | Inici de sessió i preferits | Les regles de seguretat passen les proves |
| 4. Motors | Els 7 motors restants | Cada motor té 1 activitat revisada |
| 5. Producció | Lots de 5 a 8 activitats per àrea i cicle | L'informe de cobertura arriba a l'objectiu |
| 6. Comunitat | Guia per contribuir i formulari de propostes | – |

### Pilot

| Activitat | Motor | Cicle | Criteris |
|---|---|---|---|
| La botiga del barri | `botiga` | 1 | `mates.1.c1.1`, `mates.1.c2.1`, `mates.1.c2.2` |
| La màquina de ritmes | `estudi` | 1 | `art.1.c3.1`, `art.1.c3.2` |
| Què necessita una planta? | `laboratori` | 2 | `medi.2.c2.1`, `medi.2.c2.3`, `medi.2.c2.4` |
| At the market | `conversa` | 2 | `estrangera.2.c2.1`, `estrangera.2.c2.2` |
| Me'n puc refiar? | `entorn-digital` | 3 | `digital.3.c1.1`, `digital.3.c1.2` |
| De l'esborrany al text final | `paraules` | 3 | `llengua.3.c5.2`, `llengua.3.c9.2` |

Cobreix els tres cicles, sis àrees i sis motors ben diferents. Si l'estil comú aguanta aquí,
aguantarà a la resta.

## 9. Decisions preses (17 de desembre de 2026)

1. **Repositori**: de moment al compte personal, preparat per traspassar-lo a una organització. Per això
   totes les rutes són relatives i no hi ha cap nom d'usuari escrit al codi. En traspassar-lo canvia
   l'adreça de GitHub Pages i cal autoritzar el domini nou a Firebase.
2. **Llicència**: CC BY-SA 4.0 per al contingut i MIT per al codi.
3. **Llengua**: només català.

## Fonts

- [Límits de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Facturació de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [Preus de Firebase](https://firebase.google.com/pricing)
- [Quotes d'Apps Script](https://developers.google.com/apps-script/guides/services/quotas)
- [Accés d'aplicacions externes per a menors a Google Workspace](https://support.google.com/a/answer/13288950)
