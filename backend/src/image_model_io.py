import os
import zipfile
import torch
from src.image_model import ImageDetector
import config
from src.logger import get_logger

logger = get_logger("image_model_io")


def save_model(model: ImageDetector,
               path: str = None,
               metadata: dict = None) -> str:
    path = path or os.path.join(config.MODEL_DIR, config.IMAGE_MODEL_FILENAME)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    payload = {"state_dict": model.state_dict()}
    if metadata:
        payload["metadata"] = metadata
    torch.save(payload, path)
    logger.info(f"Image model saved → {path}")
    return path


def load_model(path: str = None,
               device: torch.device = None) -> tuple[ImageDetector, dict]:
    path   = path or os.path.join(config.MODEL_DIR, config.IMAGE_MODEL_FILENAME)
    device = device or torch.device("cpu")

    if not os.path.exists(path):
        raise FileNotFoundError(f"No image model found at {path}")

    try:
        payload = torch.load(path, map_location=device, weights_only=False)
    except (RuntimeError, EOFError, zipfile.BadZipFile) as e:
        raise RuntimeError(f"Image model file corrupted at {path}: {e}")
    except Exception as e:
        raise RuntimeError(f"Failed to load image model: {e}")

    if not isinstance(payload, dict) or "state_dict" not in payload:
        raise ValueError("Invalid image model format: missing 'state_dict' key")

    model = ImageDetector().to(device)
    model.load_state_dict(payload["state_dict"])
    model.eval()

    meta = payload.get("metadata", {})
    logger.info(f"Image model loaded from {path}")
    return model, meta


def model_exists(path: str = None) -> bool:
    path = path or os.path.join(config.MODEL_DIR, config.IMAGE_MODEL_FILENAME)
    return os.path.exists(path)