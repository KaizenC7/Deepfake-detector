"""
inference.py — predict_from_bytes with robust audio format handling.

The key fix: MediaRecorder sends audio/webm chunks. The original code wrote
all bytes to a .wav temp file regardless of format, which made librosa fail.
This version detects the real format, writes with the correct extension, and
falls back to ffmpeg conversion if librosa cannot decode the format directly.
"""

import io
import os
import sys
import tempfile

import numpy as np
import torch

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import config
from src.preprocessor import preprocess_audio
from src.model_io     import load_model
from src.logger       import get_logger

logger = get_logger("inference")

_model  = None
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def _get_model():
    global _model
    if _model is None:
        _model, _ = load_model(device=_device)
    return _model


def _detect_format(audio_bytes: bytes, filename: str = "") -> str:
    """
    Return the file extension (.wav / .mp3 / .webm / .ogg / .flac / .m4a)
    by checking magic bytes first, then falling back to the filename extension.
    """
    # Magic byte signatures
    sigs = [
        (b"RIFF",      ".wav"),
        (b"ID3",       ".mp3"),
        (b"\xff\xfb",  ".mp3"),
        (b"\xff\xf3",  ".mp3"),
        (b"\xff\xf2",  ".mp3"),
        (b"fLaC",      ".flac"),
        (b"OggS",      ".ogg"),
        (b"\x1aE\xdf\xa3", ".webm"),   # EBML header — used by WebM and MKV
    ]
    head = audio_bytes[:16]
    for magic, ext in sigs:
        if head.startswith(magic):
            return ext

    # M4A / MP4 container: "ftyp" at offset 4
    if len(audio_bytes) > 8 and audio_bytes[4:8] == b"ftyp":
        return ".m4a"

    # Fall back to filename extension
    if filename:
        ext = os.path.splitext(filename)[-1].lower()
        if ext in {".wav", ".mp3", ".flac", ".ogg", ".webm", ".m4a"}:
            return ext

    # Last resort — assume wav
    logger.warning("Could not detect audio format — assuming .wav")
    return ".wav"


def _convert_to_wav(src_path: str) -> str:
    """
    Convert any audio file to a temporary .wav using ffmpeg.
    Returns path to the new .wav file.
    Raises RuntimeError if ffmpeg is not available.
    """
    import subprocess
    out_path = src_path + "_converted.wav"
    cmd = [
        "ffmpeg", "-y",
        "-i", src_path,
        "-ar", str(config.TARGET_SR),
        "-ac", "1",
        "-f", "wav",
        out_path
    ]
    result = subprocess.run(cmd, capture_output=True)
    if result.returncode != 0:
        raise RuntimeError(
            f"ffmpeg conversion failed: {result.stderr.decode()[:300]}"
        )
    return out_path


def predict_from_bytes(audio_bytes: bytes, filename: str = "") -> dict:
    """
    Run inference on raw audio bytes.

    Handles all formats including .webm chunks from MediaRecorder:
      1. Write bytes to a temp file with the CORRECT extension
      2. Try librosa.load() directly
      3. If librosa fails (e.g. webm), convert to wav via ffmpeg and retry
      4. Run model inference

    Returns: { label, is_fake, confidence, fake_prob, real_prob }
    """
    ext = _detect_format(audio_bytes, filename)
    converted_path = None

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        # First attempt: librosa direct
        tensor = preprocess_audio(tmp_path)

        # If librosa failed (returns None) and we have a non-wav format,
        # try converting via ffmpeg
        if tensor is None and ext not in {".wav", ".flac"}:
            logger.info(f"librosa failed on {ext} — attempting ffmpeg conversion")
            try:
                converted_path = _convert_to_wav(tmp_path)
                tensor = preprocess_audio(converted_path)
            except Exception as conv_err:
                logger.error(f"ffmpeg conversion failed: {conv_err}")
                # Try one more fallback: soundfile via io.BytesIO
                tensor = _try_soundfile_fallback(audio_bytes)

        if tensor is None:
            raise ValueError(
                f"Audio preprocessing failed for format {ext}. "
                "Ensure ffmpeg is installed: pip install ffmpeg-python && apt install ffmpeg"
            )

    finally:
        try:
            os.unlink(tmp_path)
        except Exception:
            pass
        if converted_path:
            try:
                os.unlink(converted_path)
            except Exception:
                pass

    model  = _get_model()
    tensor = tensor.unsqueeze(0).to(_device)   # (1, 1, T)

    with torch.no_grad():
        logit = model(tensor)
        prob  = torch.sigmoid(logit).item()

    label = "fake" if prob >= 0.5 else "real"
    logger.info(f"Prediction: {label}  fake_prob={prob:.4f}  format={ext}")

    return {
        "label":      label,
        "is_fake":    label == "fake",
        "confidence": round(prob if label == "fake" else 1 - prob, 4),
        "fake_prob":  round(prob, 4),
        "real_prob":  round(1 - prob, 4),
    }


def _try_soundfile_fallback(audio_bytes: bytes):
    """
    Last-resort attempt using soundfile + io.BytesIO.
    Works for some ogg/flac streams that librosa struggles with.
    """
    try:
        import soundfile as sf
        import numpy as np
        buf = io.BytesIO(audio_bytes)
        waveform, sr = sf.read(buf, dtype="float32", always_2d=False)
        if waveform.ndim > 1:
            waveform = waveform.mean(axis=1)

        # Write to a temp wav so preprocess_audio can handle it normally
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
            tmp_path = tmp.name
        import soundfile as sf2
        sf2.write(tmp_path, waveform, sr)
        tensor = preprocess_audio(tmp_path)
        os.unlink(tmp_path)
        return tensor
    except Exception as e:
        logger.error(f"soundfile fallback failed: {e}")
        return None


def reload_model():
    """Force reload model from disk (after retraining)."""
    global _model
    _model = None
    _get_model()
    logger.info("Model reloaded.")