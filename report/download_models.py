"""
Script to download face-api.js models from GitHub into the Next.js public folder.
Run once: python download_models.py
"""
import urllib.request
import os

MODEL_BASE = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights"
OUT_DIR = r"d:\ai job interview sim\frontend\public\models"

# Models needed:
# 1. Tiny Face Detector - fast, lightweight
# 2. Face Landmark 68 - for eye tracking
FILES = [
    "tiny_face_detector_model-weights_manifest.json",
    "tiny_face_detector_model-shard1",
    "face_landmark_68_tiny_model-weights_manifest.json",
    "face_landmark_68_tiny_model-shard1",
]

os.makedirs(OUT_DIR, exist_ok=True)
print(f"Downloading {len(FILES)} model files to {OUT_DIR}...")

for fname in FILES:
    url = f"{MODEL_BASE}/{fname}"
    dest = os.path.join(OUT_DIR, fname)
    if os.path.exists(dest):
        print(f"  [SKIP] {fname} already exists")
        continue
    print(f"  [DL]   {fname} ...")
    try:
        urllib.request.urlretrieve(url, dest)
        print(f"  [OK]   {fname}")
    except Exception as e:
        print(f"  [ERR]  {fname}: {e}")

print("\nDone! Models ready in public/models/")
