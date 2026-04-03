"""
Evaluate a saved model on the test split and print a full report.
Usage:  python scripts/evaluate.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import torch
from tqdm import tqdm

import config
from src.model_io import load_model
from src.dataset  import get_dataloaders
from src.evaluate import compute_metrics
from src.logger   import get_logger

logger = get_logger("evaluate_script")


def evaluate():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model, meta = load_model(device=device)
    logger.info(f"Evaluating model (metadata: {meta})")

    _, _, test_loader = get_dataloaders()

    all_preds, all_labels, all_scores = [], [], []

    model.eval()
    with torch.no_grad():
        for inputs, targets in tqdm(test_loader, desc="Evaluating"):
            inputs  = inputs.to(device)
            logits  = model(inputs)
            probs   = torch.sigmoid(logits).squeeze(1).cpu().tolist()
            preds   = [int(p >= 0.5) for p in probs]
            labels  = targets.squeeze(1).int().tolist()

            all_scores.extend(probs)
            all_preds.extend(preds)
            all_labels.extend(labels)

    metrics = compute_metrics(all_labels, all_preds, all_scores)
    print("\n── Test Set Metrics ──────────────────────────")
    for k, v in metrics.items():
        print(f"  {k:12s}: {v}")
    print("─────────────────────────────────────────────\n")
    return metrics


if __name__ == "__main__":
    evaluate()
