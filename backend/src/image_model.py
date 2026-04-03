# This is your existing image model.py — copied here as image_model.py
# so it doesn't conflict with the audio model.py (RawNetLite)

import torch
import torch.nn as nn
from torchvision import models


class ImageDetector(nn.Module):
    """
    EfficientNet-B4 fine-tuned for binary real/fake image classification.
    Input:  (B, 3, 224, 224)
    Output: (B, 1) — logit (fake probability after sigmoid)
    """

    def __init__(self, freeze_backbone: bool = False):
        super().__init__()
        self.backbone = models.efficientnet_b4(
            weights=models.EfficientNet_B4_Weights.IMAGENET1K_V1
        )
        if freeze_backbone:
            for param in self.backbone.parameters():
                param.requires_grad = False

        in_features = self.backbone.classifier[1].in_features
        self.backbone.classifier = nn.Sequential(
            nn.Dropout(p=0.4),
            nn.Linear(in_features, 256),
            nn.ReLU(),
            nn.Dropout(p=0.3),
            nn.Linear(256, 1),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)