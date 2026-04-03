import os

# ── Paths ──────────────────────────────────────────────────────────────────
BASE_DIR        = os.path.dirname(os.path.abspath(__file__))
DATA_DIR        = os.path.join(BASE_DIR, "data")
RAW_AUDIO_DIR   = os.path.join(DATA_DIR, "for_dataset", "for-original")
METADATA_CSV    = os.path.join(DATA_DIR, "for_dataset", "metadata.csv")
PROCESSED_DIR   = os.path.join(DATA_DIR, "processed")
MODEL_DIR       = os.path.join(BASE_DIR, "models")
LOG_DIR         = os.path.join(BASE_DIR, "logs")

# ── Audio ──────────────────────────────────────────────────────────────────
TARGET_SR       = 16000       # 16 kHz
TARGET_SAMPLES  = 48000       # 3 seconds

# ── Training ───────────────────────────────────────────────────────────────
EPOCHS          = 10
BATCH_SIZE      = 16
LEARNING_RATE   = 1e-4
VAL_SPLIT       = 0.1
TEST_SPLIT      = 0.1

# ── Model ──────────────────────────────────────────────────────────────────
NUM_FILTERS     = 64
GRU_UNITS       = 128

# ── Focal Loss ─────────────────────────────────────────────────────────────
FOCAL_ALPHA     = 0.25
FOCAL_GAMMA     = 2.0

# ── API ────────────────────────────────────────────────────────────────────
API_HOST        = "0.0.0.0"
API_PORT        = 8000
MODEL_FILENAME  = "rawnetlite_model.pt"

# ── Image model ────────────────────────────────────────────────────────────
IMAGE_SIZE          = 224
MEAN                = [0.485, 0.456, 0.406]
STD                 = [0.229, 0.224, 0.225]
IMAGE_MODEL_FILENAME = "efficientnet_model.pt"
