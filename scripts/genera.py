"""Genera data/cataleg.json i docs/COBERTURA.md a partir de les activitats i el currículum."""
import json
from pathlib import Path

ARREL = Path(__file__).resolve().parent.parent
CAMPS = ("id", "titol", "resum", "paraules", "motor", "icona", "area", "cicle", "cobertura", "durada", "estat")

NOMS_CURTS = {
    "medi": "Medi natural i social", "art": "Artística", "ef": "Educació física", "llengua": "Llengua",
    "estrangera": "Llengua estrangera", "mates": "Matemàtiques", "valors": "Valors", "ciutadana": "Ciutadana",
    "digital": "Digital", "emprenedora": "Emprenedora", "personal": "Aprendre a aprendre",
}


def llegeix(p):
    return json.loads(p.read_text(encoding="utf-8"))


def escriu(p, text):
    p.write_text(text + "\n", encoding="utf-8", newline="\n")


cur = llegeix(ARREL / "data/curriculum.json")
crit = {x["id"]: x for n in cur["nodes"] for k in n["competencies"] for x in k["criteris"]}
sab = {x["id"]: x for n in cur["nodes"] for b in n["blocs"] for x in b["sabers"]}

acts = []
for f in sorted((ARREL / "activitats").glob("*.json")):
    a = llegeix(f)
    acts.append({**{c: a[c] for c in CAMPS if c in a},
                 "criteris": [crit[i] for i in a["criteris"]], "sabers": [sab[i] for i in a["sabers"]]})
acts.sort(key=lambda a: (a["estat"] == "prevista", a["cicle"], a["titol"]))
escriu(ARREL / "data/cataleg.json", json.dumps({"arees": NOMS_CURTS, "activitats": acts}, ensure_ascii=False, indent=1))

coberts = {c["id"] for a in acts if a["estat"] != "prevista" for c in a["criteris"]}
taula = ["| Àrea | Cicle 1 | Cicle 2 | Cicle 3 |", "|---|---:|---:|---:|"]
pendents = []
for area, nom in cur["arees"].items():
    cel = []
    for c in (1, 2, 3):
        ids = [x["id"] for n in cur["nodes"] if n["area"] == area and n["cicle"] == c for k in n["competencies"] for x in k["criteris"]]
        cel.append(f"{len(coberts & set(ids))} / {len(ids)}" if ids else "–")
        falten = [i for i in ids if i not in coberts]
        if falten:
            pendents += ["", f"### {nom}, cicle {c}", ""] + [f"- `{i}` {crit[i]['text']}" for i in falten]
    taula.append(f"| {nom} | " + " | ".join(cel) + " |")
escriu(ARREL / "docs/COBERTURA.md", "\n".join([
    "# Cobertura de criteris", "", "Fitxer generat per `scripts/genera.py`. No l'editis a mà.", "", *taula, "",
    f"Total: {len(coberts)} de {len(crit)} criteris.", "", "## Criteris pendents", *pendents]))
print(f"{len(acts)} activitats, {len(coberts)} de {len(crit)} criteris coberts")
