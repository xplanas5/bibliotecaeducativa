"""Genera data/curriculum.json a partir de l'export .xlsx del Mapa curricular.

Ús: python scripts/extreu_curriculum.py <fitxer.xlsx>

Només llegeix les pestanyes de curs (1R..6È) i 'Rúbriques base'. No obre cap
pestanya amb dades d'alumnat o docents. La pestanya 'Mapa' no es fa servir:
és incompleta i hereta el desplaçament de columnes que es corregeix aquí.

Les columnes 0-23 coincideixen amb les capçaleres. De la 24 en endavant no:
quan un curs no té Valors, la resta de blocs es desplaça. Per això s'assignen
per ordre de columnes no buides i no pas per capçalera.

Els dos cursos d'un cicle tenen el mateix contingut. Es comprova i es desa un
sol node per cicle. Identificadors: area.cicle.c<competència>.<criteri> i
area.cicle.b<bloc>.<saber>, per exemple mates.1.c2.1.
"""
import json, re, sys
from collections import Counter
from pathlib import Path
import openpyxl

sys.stdout.reconfigure(encoding="utf-8")
CURSOS = ["1R", "2N", "3R", "4T", "5È", "6È"]
AREES = {
    "medi": "Coneixement del medi natural, social i cultural",
    "art": "Educació artística",
    "ef": "Educació física",
    "llengua": "Llengua catalana, castellana i aranès",
    "estrangera": "Llengua estrangera",
    "mates": "Matemàtiques",
    "valors": "Educació en valors cívics i ètics",
    "ciutadana": "Competència ciutadana",
    "digital": "Competència digital",
    "emprenedora": "Competència emprenedora",
    "personal": "Competència personal, social i d'aprendre a aprendre",
}
FIXES = ["medi", "art", "ef", "llengua", "estrangera", "mates"]
TRANSV = [("ciutadana", 2), ("digital", 4), ("emprenedora", 2), ("personal", 2)]


def net(s):
    return re.sub(r"\s+", " ", str(s)).strip() if s is not None else ""


def columnes(files):
    """Retorna {area: [índexs de columna]}."""
    m = {a: list(range(i * 4, i * 4 + 4)) for i, a in enumerate(FIXES)}
    plenes = [j for j in range(24, len(files[0])) if any(net(r[j]) for r in files[1:])]
    blocs = TRANSV if len(plenes) == 10 else [("valors", 4)] + TRANSV
    if len(plenes) != sum(n for _, n in blocs):
        raise SystemExit(f"Estructura inesperada: {len(plenes)} columnes transversals")
    for a, n in blocs:
        m[a], plenes = plenes[:n], plenes[n:]
    return m


def agrupa(files, cp, cf):
    """Pare en una columna, fills a l'altra; el pare val fins al següent."""
    out, orfes = [], 0
    for r in files[1:]:
        p, f = net(r[cp]), net(r[cf])
        if p:
            out.append((p, []))
        if f:
            if out:
                out[-1][1].append(f)
            else:
                orfes += 1
    return out, orfes


def main(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    rub = {}
    for r in wb["Rúbriques base"].iter_rows(min_row=2, values_only=True):
        if r[0]:
            rub[(str(r[0])[0], net(r[3]))] = [net(x) for x in r[4:9]]
    items, avisos = [], []

    def contingut(files):
        return {a: [[net(r[j]) for r in files[1:] if net(r[j])] for j in cols]
                for a, cols in columnes(files).items()}

    for cicle, (curs, parella) in enumerate(zip(CURSOS[::2], CURSOS[1::2]), 1):
        files = list(wb[curs].iter_rows(values_only=True))
        altres = contingut(list(wb[parella].iter_rows(values_only=True)))
        for area, v in contingut(files).items():
            if v != altres.get(area):
                avisos.append(f"{curs} i {parella} difereixen a {area}")
        for area, cols in columnes(files).items():
            comps, o1 = agrupa(files, cols[0], cols[1])
            blocs, o2 = agrupa(files, cols[2], cols[3]) if len(cols) == 4 else ([], 0)
            if o1 or o2:
                avisos.append(f"{curs} {area}: {o1 + o2} elements sense pare")
            node = {"cicle": cicle, "cursos": [int(curs[0]), int(parella[0])], "area": area, "competencies": [], "blocs": []}
            for i, (t, crits) in enumerate(comps, 1):
                cid = f"{area}.{cicle}.c{i}"
                if not crits:
                    avisos.append(f"{cid}: competència sense criteris")
                llista = []
                for k, c in enumerate(crits, 1):
                    d = {"id": f"{cid}.{k}", "text": c}
                    if (curs[0], c) in rub:
                        d["infant"], *niv = rub[(curs[0], c)]
                        d["rubrica"] = niv
                    llista.append(d)
                node["competencies"].append({"id": cid, "text": t, "criteris": llista})
            for i, (t, sabers) in enumerate(blocs, 1):
                bid = f"{area}.{cicle}.b{i}"
                node["blocs"].append({"id": bid, "text": t, "sabers": [
                    {"id": f"{bid}.{k}", "text": s} for k, s in enumerate(sabers, 1)]})
            items.append(node)
    Path("data").mkdir(exist_ok=True)
    Path("data/curriculum.json").write_text(
        json.dumps({"arees": AREES, "nodes": items}, ensure_ascii=False, indent=1), encoding="utf-8")

    tot = Counter()
    print("area         cicle: comp/criteris/blocs/sabers (criteris sense rúbrica)")
    for a in AREES:
        ln = []
        for n in (x for x in items if x["area"] == a):
            cr = [c for k in n["competencies"] for c in k["criteris"]]
            sb = [s for b in n["blocs"] for s in b["sabers"]]
            v = (len(n["competencies"]), len(cr), len(n["blocs"]), len(sb))
            sr = sum("rubrica" not in c for c in cr)
            tot.update(dict(zip(("comp", "crit", "bloc", "saber"), v))); tot["sense"] += sr
            ln.append(f"{n['cicle']}:{'/'.join(map(str, v))}({sr})")
        print(f"{a:12}", "  ".join(ln))
    print("TOTAL", dict(tot))
    print("AVISOS", len(avisos)); print("\n".join(avisos))


if __name__ == "__main__":
    main(sys.argv[1])
