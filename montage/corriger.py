"""Corrige la transcription Whisper avec le texte du script (alignement mot à mot).

Usage : python corriger.py brut.json script.md transcription.json
- mot identique          -> on garde le temps de Whisper ("audio")
- mot mal reconnu        -> on met le mot du script, sur le temps de Whisper ("corrige")
- mot du script oublié   -> temps interpolé entre ses voisins ("interpole")
- mot de Whisper inventé -> retiré
Si l'audio ne couvre qu'une partie du script (extrait), seule cette partie est gardée.
"""
import json
import re
import sys
import unicodedata
from difflib import SequenceMatcher

brut_path, script_path, sortie = sys.argv[1:4]


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


# ── 1. mots du script, avec leur section ──
script, section = [], ""
prefixe = ""
for ligne in open(script_path, encoding="utf-8"):
    ligne = ligne.strip()
    if not ligne:
        continue
    if ligne.startswith("## "):
        section = ligne[3:]
        continue
    for tok in ligne.split():
        if not norm(tok):                       # ponctuation seule : « » – ? …
            if tok in ("«", "“", "("):
                prefixe = tok + " "
            elif script:
                script[-1]["mot"] += " " + tok
            continue
        script.append({"mot": prefixe + tok, "section": section})
        prefixe = ""
for w in script:
    w["n"] = norm(w["mot"])

# ── 2. mots reconnus par Whisper ──
brut = json.load(open(brut_path, encoding="utf-8"))
audio = [m for s in brut["segments"] for m in s["mots"] if norm(m["mot"])]
for m in audio:
    m["n"] = norm(m["mot"])

a = [w["n"] for w in script]
b = [m["n"] for m in audio]

# ── 3. fenêtre du script couverte par l'audio (repères = suites d'au moins 4 mots identiques) ──
reperes = [bl for bl in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks() if bl.size >= 4]
if not reperes:
    sys.exit("Aucun passage de la voix ne correspond au script : mauvais fichier ?")
d0 = max(0, min(bl.a for bl in reperes) - 15)
d1 = min(len(a), max(bl.a + bl.size for bl in reperes) + 15)
fen = a[d0:d1]

# ── 4. alignement dans la fenêtre ──
res = {}                       # indice script -> (debut, fin, origine)
corrections, retires = [], []
for tag, i1, i2, j1, j2 in SequenceMatcher(None, fen, b, autojunk=False).get_opcodes():
    i1, i2 = i1 + d0, i2 + d0
    if tag == "equal":
        for k in range(i2 - i1):
            res[i1 + k] = (audio[j1 + k]["debut"], audio[j1 + k]["fin"], "audio")
    elif tag == "replace":
        t0, t1 = audio[j1]["debut"], audio[j2 - 1]["fin"]
        poids = [max(1, len(script[i]["n"])) for i in range(i1, i2)]
        tot, cur = sum(poids), t0
        for i, p in zip(range(i1, i2), poids):
            nxt = cur + (t1 - t0) * p / tot
            res[i] = (round(cur, 3), round(nxt, 3), "corrige")
            cur = nxt
        corrections.append({"whisper": " ".join(m["mot"] for m in audio[j1:j2]),
                            "script": " ".join(script[i]["mot"] for i in range(i1, i2))})
    elif tag == "insert":
        retires.append(" ".join(m["mot"] for m in audio[j1:j2]))

if not res:
    sys.exit("Alignement vide.")
premier, dernier = min(res), max(res)

# ── 5. mots du script oubliés par Whisper, à l'intérieur de la zone couverte : temps interpolé ──
i = premier
while i <= dernier:
    if i in res:
        i += 1
        continue
    j = i
    while j not in res:
        j += 1
    t0, t1 = res[i - 1][1], res[j][0]
    poids = [max(1, len(script[k]["n"])) for k in range(i, j)]
    tot, cur = sum(poids), t0
    for k, p in zip(range(i, j), poids):
        nxt = cur + max(0.03, (t1 - t0)) * p / tot
        res[k] = (round(cur, 3), round(nxt, 3), "interpole")
        cur = nxt
    corrections.append({"whisper": "(oublié)", "script": " ".join(script[k]["mot"] for k in range(i, j))})
    i = j

mots = []
for n, i in enumerate(range(premier, dernier + 1)):
    d, f, o = res[i]
    mots.append({"i": n, "mot": script[i]["mot"], "debut": round(d, 3), "fin": round(f, 3),
                 "section": script[i]["section"], "origine": o})

out = {"duree": brut["duree"], "mots": mots, "corrections": corrections, "mots_whisper_retires": retires}
with open(sortie, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)

ok = sum(1 for m in mots if m["origine"] == "audio")
print(f"{len(mots)} mots ({ok} identiques à Whisper, {len(mots) - ok} corrigés/interpolés), "
      f"zone du script : mots {premier}–{dernier} sur {len(script)}")
for c in corrections:
    print(f"  corrigé : « {c['whisper']} » -> « {c['script']} »")
for r in retires:
    print(f"  retiré (inventé par Whisper) : « {r} »")
