import os
import torch
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split

import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import config


class AudioDataset(Dataset):
    """Loads preprocessed .pt tensors from disk."""

    def __init__(self, file_list: list[tuple[str, int]]):
        self.file_list = file_list

    def __len__(self) -> int:
        return len(self.file_list)

    def __getitem__(self, idx: int) -> tuple[torch.Tensor, torch.Tensor]:
        path, label = self.file_list[idx]
        try:
            tensor = torch.load(path, weights_only=True)   # (1, T)
        except Exception:
            tensor = torch.zeros((1, config.TARGET_SAMPLES))
        return tensor, torch.tensor([label], dtype=torch.float32)


def get_dataloaders(
    processed_dir: str = config.PROCESSED_DIR,
    batch_size: int = config.BATCH_SIZE,
    val_split: float = config.VAL_SPLIT,
    test_split: float = config.TEST_SPLIT,
) -> tuple[DataLoader, DataLoader, DataLoader]:
    """Build stratified 80/10/10 train/val/test DataLoaders."""

    real_dir = os.path.join(processed_dir, "real")
    fake_dir = os.path.join(processed_dir, "fake")

    if not os.path.isdir(real_dir) or not os.path.isdir(fake_dir):
        raise ValueError("Processed directories not found. Run preprocessor first.")

    real_files = [(os.path.join(real_dir, f), 0)
                  for f in os.listdir(real_dir) if f.endswith(".pt")]
    fake_files = [(os.path.join(fake_dir, f), 1)
                  for f in os.listdir(fake_dir) if f.endswith(".pt")]

    all_files = real_files + fake_files
    if not all_files:
        raise ValueError("No .pt files found. Run preprocessor first.")

    labels = [lbl for _, lbl in all_files]

    train_files, temp_files = train_test_split(
        all_files, test_size=val_split + test_split,
        stratify=labels, random_state=42,
    )
    temp_labels = [lbl for _, lbl in temp_files]
    val_files, test_files = train_test_split(
        temp_files,
        test_size=test_split / (val_split + test_split),
        stratify=temp_labels, random_state=42,
    )

    def _loader(files, shuffle):
        return DataLoader(
            AudioDataset(files),
            batch_size=batch_size,
            shuffle=shuffle,
            num_workers=2,
            pin_memory=True,
        )

    return _loader(train_files, True), _loader(val_files, False), _loader(test_files, False)
