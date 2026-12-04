"""Ajoute les silences du storyboard (⏸) avec ffmpeg, sans toucher à la voix, et décale les temps.

Usage : python pauses.py voix.wav transcription.json voix_pauses.wav
- les silences sont insérés AU MILIEU de la respiration naturelle entre deux mots (jamais dans un mot) ;
- la voix n'est ni accélérée, ni ralentie, ni modifiée : on coupe, on insère du silence, on recolle ;
- transcription.json est réécrit avec les nouveaux temps (l'ancien est gardé en transcription_sans_pauses.json).
"""
import json
import re
import shutil
import subprocess
import sys

voix, trans, sortie = sys.argv[1:4]

# (nom, section, motif dans le texte du script, 'avant'|'apres', durée en secondes)
REGLES = [
    ("Question intro",     "Intro",      r"Ce qui a changé \?",                     "apres", 0.5),  # storyboard : 0,5 s
    ("Question de la nuit", "Partie 1",  r"construit cette année \? »",             "apres", 0.4),
    ("Règle (avant)",      "Partie 3",   r"Chaque jour, une heure, toujours",        "avant", 0.5),
    ("Règle (après)",      "Partie 3",   r"Et cette heure passe avant tout le reste\.", "apres", 0.5),
    ("Question 1",         "Partie 4",   r"montrer ce soir \?",                      "apres", 0.4),
    ("Question 2",         "Partie 4",   r"ma vie change \?",                        "apres", 0.4),
    ("« Un »",             "Conclusion", r"\bUn\.",                                  "apres", 0.4),
    ("« Deux »",           "Conclusion", r"\bDeux\.",                                "apres", 0.4),
    ("« Trois »",          "Conclusion", r"\bTrois\.",                               "apres", 0.4),
]
FIN_DE_PARTIE = 0.6      # après le dernier mot de chaque « Partie N »

data = json.load(open(trans, encoding="utf-8"))
mots = data["mots"]
duree = data["duree"]

sr = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
                         "stream=sample_rate", "-of", "csv=p=0", voix],
                        capture_output=True, text=True, check=True).stdout.strip())
n_total = round(duree * sr)


def clean(s):
    return s.replace("’", "'")


# ── où insérer ? : liste de (indice du mot, 'avant'|'apres', durée, nom) ──
points = []
for nom, sec, motif, pos, d in REGLES:
    idx = [k for k, m in enumerate(mots) if m["section"].startswith(sec)]
    if not idx:
        print(f"  (ignoré, absent de l'audio : {nom})")
        continue
    texte, spans = "", []
    for k in idx:
        texte += (" " if texte else "")
        spans.append((len(texte), len(texte) + len(clean(mots[k]["mot"]))))
        texte += clean(mots[k]["mot"])
    m = re.search(motif, texte)
    if not m:
        print(f"  !! motif introuvable dans « {sec} » : {nom}")
        continue
    premier = next(n for n, (a, b) in enumerate(spans) if b > m.start())
    dernier = next(n for n, (a, b) in enumerate(spans) if b >= m.end())
    points.append((idx[premier] if pos == "avant" else idx[dernier], pos, d, nom))

parties = {}
for k, m in enumerate(mots):
    if m["section"].startswith("Partie"):
        parties[m["section"]] = k
for sec, k in parties.items():
    points.append((k, "apres", FIN_DE_PARTIE, f"Fin de « {sec.split(' – ')[0]} »"))

# ── instant exact de la coupure (milieu du silence entre deux mots) ──
coupes = {}
for k, pos, d, nom in points:
    if pos == "apres":
        fin = mots[k]["fin"]
        nxt = mots[k + 1]["debut"] if k + 1 < len(mots) else fin + 0.1
        t = (fin + nxt) / 2 if nxt > fin else fin
        if nxt < fin + 0.02 and k + 1 < len(mots):
            print(f"  ! attention : presque aucun silence après « {mots[k]['mot']} » ({nom})")
    else:
        deb = mots[k]["debut"]
        prv = mots[k - 1]["fin"] if k > 0 else max(0.0, deb - 0.1)
        t = (prv + deb) / 2 if deb > prv else deb
    t = min(max(t, 0.0), duree)
    s = round(t * sr)                                  # position en échantillons
    if s in coupes and coupes[s][0] >= d:
        continue
    coupes[s] = (d, nom)
ordre = sorted(coupes)

# ── ffmpeg : on découpe, on insère du silence exact (en échantillons), on recolle ──
filtre, entrees, debut = [], [], 0
for n, s in enumerate(ordre):
    filtre.append(f"[0:a]atrim=start_sample={debut}:end_sample={s},asetpts=PTS-STARTPTS[a{n}]")
    ns = round(coupes[s][0] * sr)
    filtre.append(f"anullsrc=r={sr}:cl=mono,atrim=end_sample={ns},asetpts=PTS-STARTPTS[s{n}]")
    entrees += [f"[a{n}]", f"[s{n}]"]
    debut = s
filtre.append(f"[0:a]atrim=start_sample={debut}:end_sample={n_total},asetpts=PTS-STARTPTS[fin]")
entrees.append("[fin]")
filtre.append("".join(entrees) + f"concat=n={len(entrees)}:v=0:a=1[out]")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voix, "-filter_complex", ";".join(filtre),
                "-map", "[out]", "-c:a", "pcm_s16le", sortie], check=True)

# ── nouveaux temps ──
def decalage(t):
    return sum(coupes[s][0] for s in ordre if s / sr <= t + 1e-9)

shutil.copy(trans, "transcription_sans_pauses.json" if "/" not in trans else trans.rsplit("/", 1)[0] + "/transcription_sans_pauses.json")
for m in mots:
    m["debut_original"], m["fin_original"] = m["debut"], m["fin"]
    m["debut"] = round(m["debut"] + decalage(m["debut"]), 3)
    m["fin"] = round(m["fin"] + decalage(m["fin"]), 3)
data["duree_originale"] = duree
data["duree"] = round(duree + sum(coupes[s][0] for s in ordre), 3)
data["pauses"] = [{"nom": coupes[s][1], "duree": coupes[s][0], "instant_original": round(s / sr, 3),
                   "instant_nouveau": round(s / sr + decalage(s / sr - 1e-6), 3)} for s in ordre]
with open(trans, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"{len(ordre)} pauses, +{sum(coupes[s][0] for s in ordre):.2f} s : {duree:.3f} s -> {data['duree']:.3f} s")
for p in data["pauses"]:
    print(f"  {p['duree']:.1f} s  {p['nom']:22s} à {p['instant_original']:8.3f} s (voix d'origine)")
