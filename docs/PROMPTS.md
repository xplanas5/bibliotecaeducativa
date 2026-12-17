# Prompts per activar el pla

Enganxa'ls d'un en un a Claude Code, obert en aquesta carpeta, i en ordre. Comença una conversa nova
per a cada prompt: `CLAUDE.md` es carrega sol i conté les normes comunes. El text entre
`[claudàtors]` l'has d'omplir tu.

## Fase 0. Fonaments

### 0.1 Netejar les dades

```text
Llegeix docs/PLA.md (apartat 1) i data/curriculum.json.
Busca textos tallats, números de nota enganxats a paraules, guionets perduts i errates.
Crea data/correccions.json amb parelles {original, corregit, motiu} i fes que
scripts/extreu_curriculum.py les apliqui. No canviïs el sentit de cap criteri: si un text
és tallat, contrasta'l amb el decret del currículum de primària i cita'n la font; si no la
trobes, marca'l com a pendent.
Redacta també, com a proposta, la frase "en paraules d'infant" i els quatre nivells de rúbrica
dels 28 criteris que no en tenen, imitant els existents. Marca'ls amb "proposta": true.
Acaba amb una taula de tots els canvis perquè els revisi.
```

### 0.2 Crear el repositori

```text
Inicia git en aquesta carpeta i prepara un repositori públic a GitHub, [propietari]/[nom].
Afegeix README.md en català, llicència MIT per al codi i CC BY-SA 4.0 per al contingut, i un
workflow de GitHub Actions que publiqui a GitHub Pages en cada canvi a main.
Publica-hi una pàgina provisional. Comprova abans que no hi hagi cap dada personal ni cap .xlsx.
Ensenya'm què es publicarà i espera el meu vistiplau abans de crear el repositori.
```

### 0.3 Provar l'inici de sessió amb xtec

```text
Vull saber si un compte @xtec.cat pot entrar amb Google en una web externa amb Firebase.
Guia'm pas a pas per crear el projecte Firebase al pla Spark (sense targeta, Firestore a Europa)
i autoritzar el domini de GitHub Pages. Demana només els permisos bàsics de perfil.
Fes una pàgina mínima prova-login.html amb signInWithPopup que mostri si ha funcionat o l'error exacte.
Quan t'expliqui el resultat, anota la decisió a docs/DECISIONS.md: Firebase, o pla B amb Apps Script.
```

## Fase 1. Nucli

### 1.1 Sistema visual i components

```text
Llegeix docs/PLA.md (apartats 4 i 5). Crea nucli/estil.css amb totes les variables de disseny i
nucli/components/ amb Web Components accessibles: capçalera, barra dels quatre moments, botons
Escolta, Pista i Continua, missatge de retroacció, targeta d'activitat i autoavaluació.
Afegeix els sis exercicis comuns: triar, ordenar, relacionar, classificar, omplir i situar.
Arrossegar ha de tenir sempre una alternativa amb teclat i amb tocs.
Fes estil.html, una pàgina que els mostri tots en tots els estats. Prova-la al navegador a 360 px
i a 1280 px, i només amb teclat. Ensenya'm captures abans de continuar.
```

### 1.2 Format de les activitats i validador

```text
Defineix el format activitats/<id>.json i documenta'l a docs/FORMAT.md. Camps mínims: id, títol,
motor, cicle, àrea, criteris, sabers, cobertura, durada, estat (esborrany, provada, revisada),
autoria, i el contingut dels quatre moments.
Crea scripts/valida.py: comprova l'esquema, que els identificadors existeixin a curriculum.json i
siguin del mateix cicle, que no faltin textos alternatius i que les consignes del cicle 1 no passin
de 12 paraules. Crea scripts/genera.py: genera data/cataleg.json i docs/COBERTURA.md, amb els
criteris coberts i els pendents per àrea i cicle.
Afegeix tots dos al workflow: si la validació falla, no es publica. Inclou proves amb fitxers erronis.
```

### 1.3 Catàleg i reproductor

```text
Crea index.html (catàleg) i activitat.html?id=... (reproductor que carrega el motor indicat).
El catàleg filtra per cicle, àrea, competència i tipus, cerca per text i desa els filtres a l'URL.
Cada fitxa mostra els criteris, els sabers i la cobertura per al docent.
Els preferits funcionen amb localStorage darrere d'una interfície nucli/preferits.js, pensada per
afegir-hi després la sincronització. El progrés de l'alumnat queda només al dispositiu.
Mostra les activitats en estat esborrany només amb ?esborranys=1. Prova-ho tot al navegador.
```

## Fase 2. Pilot

Repeteix aquest prompt per a cada una de les sis files de la taula "Pilot" de `docs/PLA.md`.
Comença per La botiga del barri: serveix de model per a la resta.

```text
Construeix el motor [nom del motor] i l'activitat "[títol]" de la taula Pilot de docs/PLA.md.
Abans de programar, llegeix a curriculum.json els criteris, la frase d'infant i la rúbrica, i
presenta'm una fitxa breu: què manipula l'alumnat, què descobreix, quins errors són previsibles i
quina retroacció rep cadascun. Espera el meu vistiplau.
Després programa el motor, separat del contingut, perquè una altra activitat el pugui reutilitzar
només amb un altre JSON. Comprova-ho fent-ne una segona variant mínima d'exemple.
Valida, prova els quatre moments al navegador amb ratolí, teclat i mida de mòbil, i corregeix el
que falli. Deixa l'activitat en estat "esborrany".
```

### 2.7 Revisió del pilot

```text
Revisa les sis activitats del pilot com un conjunt: coherència d'estil, llenguatge adequat al cicle,
accessibilitat WCAG 2.2 AA i si cada activitat treballa de debò els criteris que declara.
Incorpora aquestes observacions d'aula: [observacions].
Fes primer la llista de problemes per gravetat. Després corregeix al nucli tot el que sigui comú
i deixa per a cada motor només el que sigui propi.
```

## Fase 3. Comptes i preferits

```text
Llegeix docs/DECISIONS.md i l'apartat 6 de docs/PLA.md. Afegeix l'inici de sessió de docents i
sincronitza nucli/preferits.js amb el compte: un document per docent, només amb la llista
d'activitats. En entrar, fusiona els preferits locals amb els del compte sense perdre'n cap.
Les regles de Firestore han d'exigir correu verificat acabat en @xtec.cat, que cadascú accedeixi
només al seu document, i un límit de mida i de camps. Escriu proves de les regles que intentin
saltar-se-les.
Afegeix la pàgina Els meus preferits, tancar sessió, esborrar el compte i privacitat.html.
Si Firebase falla o s'esgota la quota, el web ha de continuar funcionant sense compte.
```

## Fase 4. Motors restants

Un motor per conversa, en aquest ordre: `manipulables`, `comprensio`, `programa`, `dades`,
`sistema`, `mapa-temps`, `quadern`.

```text
Construeix el motor [nom] descrit a l'apartat 4 de docs/PLA.md, seguint l'estructura dels motors
existents i reutilitzant el nucli. Tria a docs/COBERTURA.md un grup d'1 a 4 criteris pendents que
hi encaixin bé i proposa'm l'activitat amb una fitxa breu. Espera el meu vistiplau.
Programa'l, fes l'activitat, valida i prova-ho al navegador. Documenta a docs/FORMAT.md les opcions
del motor perquè es puguin crear activitats sense tocar el codi.
```

## Fase 5. Producció per lots

### 5.1 Planificar un lot

```text
Llegeix docs/COBERTURA.md. Proposa un lot de 5 a 8 activitats per a [àrea], cicle [1, 2 o 3],
que cobreixi el màxim de criteris pendents amb els motors existents.
Dona'm una taula: títol, motor, criteris, sabers, cobertura i idea de la simulació.
Assenyala els criteris que no es poden treballar bé en pantalla i proposa'ls amb el motor quadern.
No programis res encara.
```

### 5.2 Produir el lot

```text
Crea les activitats aprovades d'aquest lot: [enganxa la taula aprovada].
Només contingut JSON; si un motor es queda curt, para i explica-m'ho. Comprova amb càlcul o amb
fonts totes les respostes correctes i totes les dades factuals, i anota les fonts a l'activitat.
Valida, prova cada activitat sencera al navegador i regenera la cobertura.
Acaba amb una llista del que ha de revisar un docent. Deixa-les en estat "esborrany".
```

### 5.3 Revisió crítica

Fes-la en una conversa nova, perquè qui revisa no sigui qui ha creat el contingut.

```text
Revisa com a docent exigent les activitats en estat "esborrany" de [àrea], cicle [n]. Per a cada una
resol-la sencera i comprova: respostes correctes, errors de llengua, dificultat adequada al cicle,
retroacció útil, estereotips i si els criteris declarats es treballen de debò.
Dona'm els problemes per gravetat. Corregeix els que siguin clars i pregunta'm els dubtosos.
No marquis cap activitat com a "revisada": ho faré jo.
```

## Fase 6. Comunitat

```text
Prepara l'obertura a altres docents: CONTRIBUTING.md en llenguatge no tècnic, plantilles d'incidència
a GitHub per proposar una activitat i per avisar d'un error, i un botó "Hi ha un error" a cada
activitat. Crea editor.html: un formulari que generi el JSON d'una activitat per a un motor existent,
amb previsualització i descàrrega, sense haver de programar ni tenir compte de GitHub.
```
