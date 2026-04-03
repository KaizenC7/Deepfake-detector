# ============================================================
# RawNetLite Backend — Google Colab Quick-Start
# Run each cell in order
# ============================================================

# ── Cell 1: Mount Drive & clone / copy project ──────────────
from google.colab import drive
drive.mount("/content/drive")

import sys, os
PROJECT_DIR = "/content/drive/MyDrive/rawnetlite_backend"
sys.path.insert(0, PROJECT_DIR)
os.chdir(PROJECT_DIR)

# ── Cell 2: Install dependencies ────────────────────────────
# !pip install -r requirements.txt -q

# ── Cell 3: Build metadata.csv ──────────────────────────────
from src.preprocessor import build_metadata
build_metadata()

# ── Cell 4: Preprocess audio ────────────────────────────────
from src.preprocessor import preprocess_dataset
preprocess_dataset()

# ── Cell 5: Train ───────────────────────────────────────────
from src.trainer import train
result = train(epochs=10, use_focal=True)
print(result)

# ── Cell 6: Evaluate ────────────────────────────────────────
# %run scripts/evaluate.py

# ── Cell 7: Start API (background) ──────────────────────────
# import subprocess, threading
# def run_api():
#     subprocess.run(["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"])
# threading.Thread(target=run_api, daemon=True).start()
# print("API running at http://localhost:8000")

# ── Cell 8: Quick predict test ──────────────────────────────
# from src.inference import predict_from_bytes
# with open("sample.wav", "rb") as f:
#     print(predict_from_bytes(f.read()))
