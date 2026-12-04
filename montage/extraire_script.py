"""Extrait le texte de la voix off du PDF (déjà converti par pdftotext) vers script.md.

Usage : python extraire_script.py script_brut.txt script.md
On garde de « Intro » jusqu'à la « Note de montage » : pas d'infos de vidéo, pas de storyboard.
"""
import re
import sys

src, dst = sys.argv[1], sys.argv[2]
texte = open(src, encoding="utf-8").read().replace("\f", "\n").replace("​", "")
lignes = [l.rstrip() for l in texte.split("\n")]
lignes = [l for l in lignes if not re.match(r"^\s*Page \d+ of \d+\s*$", l)]

debut = next(i for i, l in enumerate(lignes) if l.startswith("Intro ("))
fin = next(i for i, l in enumerate(lignes) if l.startswith("Note de montage"))

titre = re.compile(r"^(Intro \(|Partie \d+ – |Conclusion – )")
sortie, para = [], []


def vider():
    global para
    if para:
        sortie.append(" ".join(para))
        para = []


for l in lignes[debut:fin]:
    s = l.strip()
    if not s or re.fullmatch(r"[\s─—\-_]+", s):
        vider()
        continue
    if not para and titre.match(s):
        sortie.append("## " + s)
        continue
    para.append(s)
vider()

with open(dst, "w", encoding="utf-8") as f:
    f.write("\n\n".join(sortie) + "\n")

mots = sum(len(p.split()) for p in sortie if not p.startswith("## "))
print(f"{len([p for p in sortie if p.startswith('## ')])} sections, {mots} mots -> {dst}")
