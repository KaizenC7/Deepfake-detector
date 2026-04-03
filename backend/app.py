"""
RawNetLite Audio Deepfake Detection — FastAPI Backend
=====================================================
Endpoints:
  POST /preprocess        — convert raw wavs to .pt tensors
  POST /train             — train from scratch
  POST /retrain           — retrain with optional new data dir
  GET  /train/status      — poll training progress
  POST /predict           — upload audio file → real/fake label
  GET  /health            — liveness check
  GET  /model/info        — saved model metadata

  GET  /image/health      — image model liveness (stub)
  POST /image/predict     — image deepfake detection (stub)
  GET  /image/model/info  — image model metadata (stub)
"""

import os
import sys
import threading
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config
from src.logger       import get_logger
from src.model_io     import model_exists, load_model
from src.inference    import predict_from_bytes, reload_model
from src.trainer      import train as run_training
from src.preprocessor import preprocess_dataset

logger = get_logger("api")

_training_lock   = threading.Lock()
_training_status = {"running": False, "result": None, "error": None}


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("API startup — pre-loading model if available.")
    if model_exists():
        try:
            reload_model()
            logger.info("Model pre-loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not pre-load model: {e}")
    yield
    logger.info("API shutdown.")


app = FastAPI(
    title="RawNetLite Audio Deepfake Detector",
    version="1.0.0",
    description="End-to-end audio deepfake detection API based on RawNetLite.",
    lifespan=lifespan,
)

# CORS — allow all origins for development.
# Production: replace "*" with your Vercel URL e.g. "https://deepfake-detector.vercel.app"
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TrainRequest(BaseModel):
    processed_dir: Optional[str]   = config.PROCESSED_DIR
    epochs:        Optional[int]   = config.EPOCHS
    batch_size:    Optional[int]   = config.BATCH_SIZE
    lr:            Optional[float] = config.LEARNING_RATE
    use_focal:     Optional[bool]  = True


class PreprocessRequest(BaseModel):
    raw_audio_dir: Optional[str] = config.RAW_AUDIO_DIR
    metadata_csv:  Optional[str] = config.METADATA_CSV
    output_dir:    Optional[str] = config.PROCESSED_DIR


def _background_train(req: TrainRequest):
    global _training_status
    try:
        result = run_training(
            processed_dir=req.processed_dir,
            epochs=req.epochs,
            batch_size=req.batch_size,
            lr=req.lr,
            use_focal=req.use_focal,
        )
        reload_model()
        _training_status["result"] = result
        _training_status["error"]  = None
    except Exception as e:
        logger.error(f"Training failed: {e}")
        _training_status["error"]  = str(e)
        _training_status["result"] = None
    finally:
        _training_status["running"] = False


# ── Audio routes ──────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    import torch
    return {
        "status":       "ok",
        "model_loaded": model_exists(),
        "device":       "cuda" if torch.cuda.is_available() else "cpu",
    }


@app.get("/model/info")
def model_info():
    if not model_exists():
        raise HTTPException(404, "No trained model found.")
    _, meta = load_model()
    return {
        "model_path": os.path.join(config.MODEL_DIR, config.MODEL_FILENAME),
        "metadata":   meta,
    }


@app.post("/preprocess")
def preprocess(req: PreprocessRequest):
    try:
        preprocess_dataset(
            csv_path=req.metadata_csv,
            input_dir=req.raw_audio_dir,
            output_root=req.output_dir,
        )
        return {"status": "ok", "output_dir": req.output_dir}
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/train")
def train_model(req: TrainRequest, background_tasks: BackgroundTasks):
    global _training_status
    if not _training_lock.acquire(blocking=False):
        raise HTTPException(409, "Training already in progress.")
    _training_status = {"running": True, "result": None, "error": None}
    def _run():
        try:
            _background_train(req)
        finally:
            _training_lock.release()
    background_tasks.add_task(_run)
    return {"status": "training_started", "config": req.model_dump()}


@app.get("/train/status")
def train_status():
    return _training_status


@app.post("/retrain")
def retrain(req: TrainRequest, background_tasks: BackgroundTasks):
    return train_model(req, background_tasks)


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Accepts wav/mp3/flac/ogg/m4a/webm.
    .webm is required for live-monitor chunks sent from MediaRecorder.
    """
    if not model_exists():
        raise HTTPException(503, "No trained model available. Train first via /train.")

    allowed = {".wav", ".mp3", ".flac", ".ogg", ".m4a", ".webm"}
    ext = os.path.splitext(file.filename or "")[-1].lower()
    if ext not in allowed:
        raise HTTPException(400, f"Unsupported file type '{ext}'. Allowed: {allowed}")

    audio_bytes = await file.read()
    if len(audio_bytes) == 0:
        raise HTTPException(400, "Empty file.")

    try:
        result = predict_from_bytes(audio_bytes, filename=file.filename or "")
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(500, f"Prediction failed: {e}")

    return JSONResponse({"filename": file.filename, **result})


# ── Image routes ─────────────────────────────────────────────────────────────

from src.image_inference import predict_from_bytes as predict_image_from_bytes
from src.image_inference import reload_model as reload_image_model
from src.image_model_io  import model_exists as image_model_exists


@app.get("/image/health")
def image_health():
    import torch
    return {
        "status":       "ok",
        "model_loaded": image_model_exists(),
        "device":       "cuda" if torch.cuda.is_available() else "cpu",
    }


@app.post("/image/predict")
async def image_predict(file: UploadFile = File(...)):
    if not image_model_exists():
        raise HTTPException(503, "No image model found. Place efficientnet_model.pt in backend/models/")

    allowed_img = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"}
    ext = os.path.splitext(file.filename or "")[-1].lower()
    if ext not in allowed_img:
        raise HTTPException(400, f"Unsupported image type '{ext}'. Allowed: {allowed_img}")

    image_bytes = await file.read()
    if len(image_bytes) == 0:
        raise HTTPException(400, "Empty file.")

    try:
        result = predict_image_from_bytes(image_bytes)
    except Exception as e:
        logger.error(f"Image prediction error: {e}")
        raise HTTPException(500, f"Image prediction failed: {e}")

    return JSONResponse({"filename": file.filename, **result})


@app.get("/image/model/info")
def image_model_info():
    if not image_model_exists():
        raise HTTPException(404, "No image model found.")
    try:
        from src.image_model_io import load_model as load_image_model
        _, meta = load_image_model()
        return {"model_path": os.path.join(config.MODEL_DIR, config.MODEL_FILENAME), "metadata": meta}
    except Exception as e:
        raise HTTPException(500, str(e))


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host=config.API_HOST, port=config.API_PORT, reload=False)