"""Valida activitats/*.json. Surt amb codi 1 si hi ha cap error."""
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ARREL = Path(__file__).resolve().parent.parent
EXERCICIS = {"tria", "ordena", "classifica", "omple", "motor"}
ESTATS = {"prevista", "esborrany", "provada", "revisada"}
# Frases curtes: ajuden tothom i sobretot les persones amb dislèxia (docs/DISLEXIA.md).
PARAULES_FRASE = {1: 12, 2: 20, 3: 22}
COBERTURES = {"completa", "parcial", "suport"}


def referencies():
    cur = json.loads((ARREL / "data/curriculum.json").read_text(encoding="utf-8"))
    crit = {x["id"] for n in cur["nodes"] for k in n["competencies"] for x in k["criteris"]}
    sab = {x["id"] for n in cur["nodes"] for b in n["blocs"] for x in b["sabers"]}
    return cur["arees"], crit, sab


def textos(x):
    """Tots els textos que llegeix l'alumnat dins d'una part de l'activitat."""
    if isinstance(x, str):
        return [x]
    if isinstance(x, dict):
        return [t for k, v in x.items() if k not in ("tipus", "joc", "variable", "calComparar", "id", "defecte", "compara") for t in textos(v)]
    return [t for v in x for t in textos(v)] if isinstance(x, list) else []


def valida_exercici(x):
    tipus = x.get("tipus")
    if tipus not in EXERCICIS:
        return ["tipus desconegut"]
    e = []
    if tipus == "tria":
        if sum(bool(o.get("be")) for o in x["opcions"]) != 1:
            e.append("cal una sola opció correcta")
        if any(not o.get("retro") for o in x["opcions"]):
            e.append("falta retroacció en alguna opció")
    elif tipus == "classifica" and any(not 0 <= o["calaix"] < len(x["calaixos"]) for o in x["elements"]):
        e.append("calaix inexistent")
    elif tipus == "ordena" and len(set(x["elements"])) != len(x["elements"]):
        e.append("elements repetits")
    elif tipus == "omple" and not isinstance(x.get("resposta"), (int, float)):
        e.append("falta la resposta")
    return e


def valida(a, nom, arees, crit, sab):
    falten = [c for c in ("id", "titol", "resum", "motor", "area", "cicle", "criteris", "sabers", "estat") if c not in a]
    if falten:
        return [f"falta el camp '{c}'" for c in falten]
    e = []
    if a["id"] != nom or not re.fullmatch(r"[a-z0-9-]+", a["id"]):
        e.append("l'id no coincideix amb el nom del fitxer")
    if a["estat"] not in ESTATS:
        e.append(f"estat desconegut: {a['estat']}")
    if a["area"] not in arees:
        e.append(f"àrea desconeguda: {a['area']}")
    if a["cicle"] not in (1, 2, 3):
        e.append("el cicle ha de ser 1, 2 o 3")
    if not 1 <= len(a["criteris"]) <= 4:
        e.append("calen entre 1 i 4 criteris")
    for i, valids in [(i, crit) for i in a["criteris"]] + [(i, sab) for i in a["sabers"]]:
        if i not in valids:
            e.append(f"identificador inexistent: {i}")
        elif i.split(".")[1] != str(a["cicle"]):
            e.append(f"{i} no és del cicle {a['cicle']}")
    if a["estat"] == "prevista":
        return e

    falten = [c for c in ("cobertura", "durada", "explora", "practica", "repte", "reflexiona") if c not in a]
    if falten:
        return e + [f"falta el camp '{c}'" for c in falten]
    if a["cobertura"] not in COBERTURES:
        e.append(f"cobertura desconeguda: {a['cobertura']}")
    if not (ARREL / "motors" / a["motor"] / "motor.js").exists():
        e.append(f"no existeix el motor {a['motor']}")
    for i, x in enumerate(a["practica"], 1):
        e += [f"exercici {i}: {m}" for m in valida_exercici(x)]
    maxim = PARAULES_FRASE.get(a["cicle"], 22)
    for text in textos([a["explora"], a["practica"], a["repte"], a["reflexiona"]]):
        for frase in re.split(r"(?<=[.?!:])\s+", text):
            if len(frase.split()) > maxim:
                e.append(f"frase de més de {maxim} paraules: {frase}")
        if re.search(r"\b[A-ZÀ-Ú]{4,}\b", text):
            e.append(f"paraula en majúscules: {text}")
    return e


def main():
    ref, total = referencies(), 0
    fitxers = sorted((ARREL / "activitats").glob("*.json"))
    for f in fitxers:
        try:
            errors = valida(json.loads(f.read_text(encoding="utf-8")), f.stem, *ref)
        except (json.JSONDecodeError, KeyError, TypeError) as ex:
            errors = [f"fitxer mal format: {ex!r}"]
        total += len(errors)
        for x in errors:
            print(f"ERROR {f.name}: {x}")
    print(f"{len(fitxers)} activitats, {total} errors")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
