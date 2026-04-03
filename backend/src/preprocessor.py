import os
import numpy as np
import pandas as pd
import torch
import librosa
from tqdm import tqdm

import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import config
from src.logger import get_logger

logger = get_logger("preprocessor")


def preprocess_audio(file_path: str,
                     target_sr: int = config.TARGET_SR,
                     target_samples: int = config.TARGET_SAMPLES) -> torch.Tensor | None:
    """Load, resample, normalize and fix-length a wav file → (1, T) tensor."""
    try:
        # Verify file exists and is readable
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Audio file not found: {file_path}")
        
        file_size = os.path.getsize(file_path)
        if file_size == 0:
            raise ValueError("Audio file is empty")
        
        if file_size < 100:  # Suspiciously small (likely corrupted)
            logger.warning(f"Audio file suspiciously small ({file_size} bytes): {file_path}")
        
        waveform, sr = librosa.load(file_path, sr=None, mono=False)

        if waveform.ndim > 1:
            waveform = librosa.to_mono(waveform)

        if sr != target_sr:
            waveform = librosa.resample(waveform, orig_sr=sr, target_sr=target_sr)

        # Peak normalize
        max_val = np.abs(waveform).max()
        if max_val > 0:
            waveform = waveform / max_val

        tensor = torch.tensor(waveform, dtype=torch.float32)

        # Trim or zero-pad
        n = tensor.shape[0]
        if n > target_samples:
            tensor = tensor[:target_samples]
        elif n < target_samples:
            tensor = torch.nn.functional.pad(tensor, (0, target_samples - n))

        return tensor.unsqueeze(0)   # (1, T)

    except Exception as e:
        logger.error(f"Error processing {file_path}: {type(e).__name__}: {e}")
        return None


def build_metadata(raw_dir: str = config.RAW_AUDIO_DIR,
                   output_csv: str = config.METADATA_CSV) -> pd.DataFrame:
    """Scan raw_dir/{real,fake}/*.wav → metadata.csv"""
    records = []
    for label in ["real", "fake"]:
        folder = os.path.join(raw_dir, label)
        if not os.path.isdir(folder):
            logger.warning(f"Folder not found: {folder}")
            continue
        for fname in os.listdir(folder):
            if fname.lower().endswith(".wav"):
                records.append({"file_name": os.path.join(label, fname), "label": label})

    df = pd.DataFrame(records)
    os.makedirs(os.path.dirname(output_csv), exist_ok=True)
    df.to_csv(output_csv, index=False)
    logger.info(f"metadata.csv saved → {output_csv}  ({len(df)} rows)")
    return df


def preprocess_dataset(csv_path: str = config.METADATA_CSV,
                       input_dir: str = config.RAW_AUDIO_DIR,
                       output_root: str = config.PROCESSED_DIR) -> None:
    """Convert all wav files listed in metadata.csv to .pt tensors."""
    if not os.path.exists(csv_path):
        logger.info("metadata.csv missing — building it first.")
        build_metadata()

    metadata = pd.read_csv(csv_path)

    real_dir = os.path.join(output_root, "real")
    fake_dir = os.path.join(output_root, "fake")
    os.makedirs(real_dir, exist_ok=True)
    os.makedirs(fake_dir, exist_ok=True)

    ok, skipped = 0, 0
    for _, row in tqdm(metadata.iterrows(), total=len(metadata), desc="Preprocessing"):
        file_name = row["file_name"]
        label     = row["label"].lower()
        src_path  = os.path.join(input_dir, file_name)

        if not os.path.exists(src_path):
            logger.warning(f"Missing: {src_path}")
            skipped += 1
            continue

        tensor = preprocess_audio(src_path)
        if tensor is None:
            skipped += 1
            continue

        base     = os.path.splitext(os.path.basename(file_name))[0]
        out_dir  = real_dir if label == "real" else fake_dir
        out_path = os.path.join(out_dir, f"{base}.pt")
        torch.save(tensor, out_path)
        ok += 1

    logger.info(f"Preprocessing done. Saved: {ok}  Skipped: {skipped}")


if __name__ == "__main__":
    preprocess_dataset()
