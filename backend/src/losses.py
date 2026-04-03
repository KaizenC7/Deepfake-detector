import torch
import torch.nn as nn
import torch.nn.functional as F


class FocalLoss(nn.Module):
    """
    Focal Loss for binary classification.
    Lin et al., ICCV 2017 — focuses training on hard/misclassified examples.
    """

    def __init__(self, alpha: float = 0.25, gamma: float = 2.0):
        super().__init__()
        self.alpha = alpha
        self.gamma = gamma

    def forward(self, logits: torch.Tensor, targets: torch.Tensor) -> torch.Tensor:
        bce  = F.binary_cross_entropy_with_logits(logits, targets, reduction="none")
        prob = torch.sigmoid(logits)
        pt   = torch.where(targets == 1, prob, 1 - prob)
        at   = torch.where(targets == 1,
                           torch.full_like(pt, self.alpha),
                           torch.full_like(pt, 1 - self.alpha))
        loss = at * (1 - pt) ** self.gamma * bce
        return loss.mean()
