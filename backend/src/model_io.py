import os
import zipfile
import torch
from src.model import RawNetLite
import config
from src.logger import get_logger

logger = get_logger("model_io")


def save_model(model: RawNetLite,
               path: str = None,
               metadata: dict = None) -> str:
    """Save model weights (+ optional metadata dict) to disk."""
    path = path or os.path.join(config.MODEL_DIR, config.MODEL_FILENAME)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    payload = {"state_dict": model.state_dict()}
    if metadata:
        payload["metadata"] = metadata
    torch.save(payload, path)
    logger.info(f"Model saved → {path}")
    return path


def load_model(path: str = None,
               device: torch.device = None) -> tuple[RawNetLite, dict]:
    """Load model weights from disk. Returns (model, metadata_dict)."""
    path   = path or os.path.join(config.MODEL_DIR, config.MODEL_FILENAME)
    device = device or torch.device("cpu")

    if not os.path.exists(path):
        raise FileNotFoundError(f"No model found at {path}")

    try:
        # First try standard load
        payload = torch.load(path, map_location=device, weights_only=False)
    except (RuntimeError, EOFError, zipfile.BadZipFile) as e:
        logger.error(f"Failed to load model - file may be corrupted: {e}")
        raise RuntimeError(
            f"Model file corrupted or incomplete at {path}. "
            f"Please retrain the model or ensure it was saved properly. Error: {str(e)}"
        )
    except Exception as e:
        logger.error(f"Unexpected error loading model: {e}")
        raise RuntimeError(f"Failed to load model: {str(e)}")

    try:
        if not isinstance(payload, dict) or "state_dict" not in payload:
            raise ValueError("Invalid model format: missing 'state_dict' key")
        
        model = RawNetLite(num_filters=config.NUM_FILTERS,
                           gru_units=config.GRU_UNITS).to(device)
        model.load_state_dict(payload["state_dict"])
        model.eval()
    except Exception as e:
        logger.error(f"Failed to initialize or load model state: {e}")
        raise RuntimeError(f"Failed to initialize model: {str(e)}")

    meta = payload.get("metadata", {})
    logger.info(f"Model loaded from {path}")
    return model, meta


def model_exists(path: str = None) -> bool:
    path = path or os.path.join(config.MODEL_DIR, config.MODEL_FILENAME)
    return os.path.exists(path)
