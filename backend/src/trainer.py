import os
import torch
import torch.optim as optim
from torch.utils.data import DataLoader
from tqdm import tqdm

import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import config
from src.model    import RawNetLite
from src.losses   import FocalLoss
from src.evaluate import compute_metrics
from src.model_io import save_model
from src.dataset  import get_dataloaders
from src.logger   import get_logger

logger = get_logger("trainer")


def _run_epoch(model, loader, optimizer, criterion, device, train: bool):
    model.train() if train else model.eval()
    total_loss = 0.0
    preds, labels, scores = [], [], []

    ctx = torch.enable_grad() if train else torch.no_grad()
    with ctx:
        for inputs, targets in tqdm(loader, leave=False,
                                    desc="Train" if train else "Val"):
            inputs  = inputs.to(device)
            targets = targets.to(device)
            if targets.ndim == 1:
                targets = targets.unsqueeze(1)

            if train:
                optimizer.zero_grad()

            logits = model(inputs)
            loss   = criterion(logits, targets)

            if train:
                loss.backward()
                optimizer.step()

            total_loss += loss.item() * inputs.size(0)

            prob = torch.sigmoid(logits).squeeze(1).cpu().tolist()
            pred = [int(p >= 0.5) for p in prob]
            lbl  = targets.squeeze(1).cpu().int().tolist()

            scores.extend(prob)
            preds.extend(pred)
            labels.extend(lbl)

    avg_loss = total_loss / len(loader.dataset)
    metrics  = compute_metrics(labels, preds, scores)
    return avg_loss, metrics


def train(
    processed_dir: str = config.PROCESSED_DIR,
    epochs:        int = config.EPOCHS,
    batch_size:    int = config.BATCH_SIZE,
    lr:            float = config.LEARNING_RATE,
    model_path:    str = None,
    use_focal:     bool = True,
) -> dict:
    """Full training run. Returns best validation metrics."""

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    logger.info(f"Device: {device}")

    train_loader, val_loader, _ = get_dataloaders(processed_dir, batch_size)

    model     = RawNetLite(num_filters=config.NUM_FILTERS,
                           gru_units=config.GRU_UNITS).to(device)
    criterion = (FocalLoss(config.FOCAL_ALPHA, config.FOCAL_GAMMA)
                 if use_focal else torch.nn.BCEWithLogitsLoss())
    optimizer = optim.Adam(model.parameters(), lr=lr)

    best_f1   = 0.0
    best_meta = {}

    for epoch in range(1, epochs + 1):
        train_loss, train_m = _run_epoch(model, train_loader, optimizer,
                                         criterion, device, train=True)
        val_loss,   val_m   = _run_epoch(model, val_loader,   optimizer,
                                         criterion, device, train=False)

        logger.info(
            f"Epoch {epoch}/{epochs}  "
            f"train_loss={train_loss:.4f} acc={train_m['accuracy']:.4f}  |  "
            f"val_loss={val_loss:.4f} f1={val_m['f1']:.4f} eer={val_m['eer']:.4f}"
        )

        if val_m["f1"] > best_f1:
            best_f1   = val_m["f1"]
            best_meta = {"epoch": epoch, **val_m}
            path = model_path or os.path.join(config.MODEL_DIR, config.MODEL_FILENAME)
            save_model(model, path, metadata=best_meta)
            logger.info(f"  ↳ Best model saved (f1={best_f1:.4f})")

    logger.info(f"Training complete. Best val F1: {best_f1:.4f}")
    return best_meta


if __name__ == "__main__":
    result = train()
    print(result)
