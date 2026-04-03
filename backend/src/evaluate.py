import numpy as np
from sklearn.metrics import (accuracy_score, precision_score,
                             recall_score, f1_score, roc_curve)


def compute_eer(labels: list[int], scores: list[float]) -> float:
    """Equal Error Rate — threshold-independent summary metric."""
    fpr, tpr, _ = roc_curve(labels, scores, pos_label=1)
    fnr = 1 - tpr
    idx = np.nanargmin(np.abs(fnr - fpr))
    return float((fpr[idx] + fnr[idx]) / 2)


def compute_metrics(labels: list[int],
                    preds: list[int],
                    scores: list[float]) -> dict:
    """Return accuracy, precision, recall, F1, and EER."""
    return {
        "accuracy":  round(accuracy_score(labels, preds),  4),
        "precision": round(precision_score(labels, preds, zero_division=0), 4),
        "recall":    round(recall_score(labels, preds, zero_division=0),    4),
        "f1":        round(f1_score(labels, preds, zero_division=0),        4),
        "eer":       round(compute_eer(labels, scores), 4),
    }
