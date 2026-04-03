import io
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import torch
from PIL import Image
from torchvision import transforms

import config
from src.image_model_io import load_model, model_exists
from src.logger         import get_logger

logger = get_logger("image_inference")

_image_model  = None
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Same normalization used during EfficientNet-B4 training
EVAL_TRANSFORMS = transforms.Compose([
    transforms.Resize((config.IMAGE_SIZE, config.IMAGE_SIZE), Image.LANCZOS),
    transforms.ToTensor(),
    transforms.Normalize(mean=config.MEAN, std=config.STD),
])


def _get_model():
    global _image_model
    if _image_model is None:
        _image_model, _ = load_model(device=_device)
    return _image_model


def predict_from_bytes(image_bytes: bytes) -> dict:
    """
    Run inference on raw image bytes (jpg/png/webp/etc.).
    Returns: { label, is_fake, confidence, fake_prob, real_prob }
    """
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        raise ValueError(f"Could not open image: {e}")

    tensor = EVAL_TRANSFORMS(img).unsqueeze(0).to(_device)  # (1, 3, 224, 224)

    model = _get_model()
    with torch.no_grad():
        logit = model(tensor)          # (1, 1)
        prob  = torch.sigmoid(logit).item()

    label = "fake" if prob >= 0.5 else "real"
    logger.info(f"Image prediction: {label}  fake_prob={prob:.4f}")

    return {
        "label":      label,
        "is_fake":    label == "fake",
        "confidence": round(prob if label == "fake" else 1 - prob, 4),
        "fake_prob":  round(prob, 4),
        "real_prob":  round(1 - prob, 4),
    }


def reload_model():
    global _image_model
    _image_model = None
    _get_model()
    logger.info("Image model reloaded.")