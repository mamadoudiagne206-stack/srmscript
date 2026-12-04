"""Transcrit une voix off avec faster-whisper (modèle small, français), mot par mot.

Usage : python transcrire.py voix.wav brut.json
"""
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

entree, sortie = sys.argv[1], sys.argv[2]

# ffmpeg lit le fichier et le convertit en mono 16 kHz (le format attendu par Whisper)
brut = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", entree, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
    check=True, capture_output=True,
).stdout
audio = np.frombuffer(brut, dtype=np.float32)

# int8 = calcul léger, suffisant sur un processeur sans carte graphique
modele = WhisperModel("small", device="cpu", compute_type="int8")
segments, info = modele.transcribe(
    audio,
    language="fr",
    word_timestamps=True,   # début et fin de chaque mot
    vad_filter=False,       # on garde tout l'audio, silences compris
    beam_size=5,
)

resultat = {"duree": round(info.duration, 3), "segments": []}
for seg in segments:
    resultat["segments"].append({
        "debut": round(seg.start, 3),
        "fin": round(seg.end, 3),
        "texte": seg.text.strip(),
        "mots": [
            {"mot": m.word.strip(), "debut": round(m.start, 3), "fin": round(m.end, 3)}
            for m in seg.words
        ],
    })

with open(sortie, "w", encoding="utf-8") as f:
    json.dump(resultat, f, ensure_ascii=False, indent=2)

print(f"{len(resultat['segments'])} segments, durée {resultat['duree']} s")
for s in resultat["segments"]:
    print(f"[{s['debut']:7.2f} → {s['fin']:7.2f}] {s['texte']}")
