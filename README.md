# Biblioteca Educativa

Activitats interactives de simulació i pràctica per a les competències de primària a Catalunya.
Gratuïtes, sense publicitat i sense recollir dades de l'alumnat. **Versió de prova.**

## Veure-ho a l'ordinador

```
python -m http.server 8000
```

I obre <http://localhost:8000>.

## Afegir o canviar una activitat

Edita `activitats/<id>.json` i executa:

```
python scripts/valida.py
python scripts/genera.py
```

- `docs/PLA.md`: pla del projecte
- `docs/PROMPTS.md`: prompts per avançar per fases
- `docs/DISLEXIA.md`: criteris de lectura
- `docs/COBERTURA.md`: criteris coberts i pendents

## Llicències

Codi: MIT (`LICENSE`). Contingut de les activitats, textos i il·lustracions:
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ca).
Tipografies Lexend i Atkinson Hyperlegible: SIL OFL 1.1 (`nucli/fonts/`).
