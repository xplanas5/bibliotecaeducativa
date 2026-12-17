# Criteris de lectura per a persones amb dislèxia

Adaptats del projecte [Lletra Amiga](https://github.com/xplanas5/lletra-amiga). S'apliquen **a tothom
d'entrada**: no hi ha cap "mode dislèxia" que s'hagi d'activar ni que assenyali ningú.

## Què ve de Lletra Amiga

| Criteri | Valor inicial | Ajustable |
|---|---|---|
| Tipus de lletra | Lexend | Lexend o Atkinson Hyperlegible |
| Mida | 20 px (22 px al cicle 1) | De 16 a 30 |
| Espai entre línies | 1,8 | D'1,3 a 2,2 |
| Espai entre lletres | 0,02 em | De 0 a 0,15 |
| Amplada de línia | 66 caràcters com a màxim | – |
| Color de fons | Cap | Crema, blau, verd, rosa o gris |
| Tema | El del dispositiu | Clar o fosc |
| Velocitat de la veu | 0,9 | De 0,6 a 1,2 |
| Ressaltar l'inici de les paraules | Desactivat | Sí |
| Paraula ressaltada mentre es llegeix en veu alta | Sempre | – |
| Una sola activitat per pantalla, sense límit de temps ni rànquings | Sempre | – |

## Què hi hem afegit

- L'espai entre paraules creix amb el de lletres, perquè els mots no s'enganxin.
- Els ajustos afecten tot el web, no només els textos de lectura.
- Cada resposta té un botó per escoltar-la.
- Les fonts són al mateix web: no es fa cap petició a Google.
- Si no hi ha veu en català, s'avisa. No es llegeix el català amb una veu castellana.

## Normes per escriure contingut

1. Frases curtes: 12 paraules al cicle 1, 20 al cicle 2 i 22 al cicle 3. Ho comprova `scripts/valida.py`.
   Són llindars del projecte, no d'una norma externa.
2. Una idea per frase i una acció per consigna.
3. Text alineat a l'esquerra. Sense cursiva, text justificat ni paraules senceres en majúscules.
4. Cap resposta depèn de l'ortografia, si no és el que s'està treballant.
5. La consigna queda sempre a la vista i es pot escoltar.
6. Icona o dibuix al costat del text sempre que ajudi a entendre'l.

## Què en diu l'evidència

- **Espaiat i mida**: les guies per a dislèxia coincideixen a recomanar més espai entre lletres i línies.
- **Inici de paraules en negreta**: un estudi amb lectors adults no hi va trobar cap millora de velocitat
  ([PubMed 38723450](https://pubmed.ncbi.nlm.nih.gov/38723450/)). Per això és opcional i ve desactivat.
- **Lletra de pal**: les guies de dislèxia desaconsellen el text tot en majúscules. Es manté com a opció
  perquè a primer moltes escoles comencen a llegir així.
- Cap d'aquests ajustos substitueix la intervenció d'un especialista. Cal provar-los amb alumnat amb dislèxia.
