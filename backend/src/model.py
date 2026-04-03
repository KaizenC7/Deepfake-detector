import torch
import torch.nn as nn


class ResidualBlock(nn.Module):
    """Two Conv1D layers + BN + ReLU + skip connection."""

    def __init__(self, num_filters: int = 64):
        super().__init__()
        self.conv1 = nn.Conv1d(num_filters, num_filters, kernel_size=3, padding=1)
        self.bn1   = nn.BatchNorm1d(num_filters)
        self.relu1 = nn.ReLU()
        self.conv2 = nn.Conv1d(num_filters, num_filters, kernel_size=3, padding=1)
        self.bn2   = nn.BatchNorm1d(num_filters)
        self.relu2 = nn.ReLU()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        residual = x
        out = self.relu1(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        return self.relu2(out + residual)


class RawNetLite(nn.Module):
    """
    Lightweight end-to-end audio deepfake detector.
    Input:  (B, 1, 48000)  — raw mono waveform
    Output: (B, 1)         — logit (fake probability after sigmoid)
    """

    def __init__(self, input_channels: int = 1,
                 num_filters: int = 64,
                 gru_units: int = 128):
        super().__init__()

        # Initial conv
        self.conv1 = nn.Conv1d(input_channels, num_filters, kernel_size=3, padding=1)
        self.bn1   = nn.BatchNorm1d(num_filters)
        self.relu1 = nn.ReLU()

        # Residual blocks
        self.res1 = ResidualBlock(num_filters)
        self.res2 = ResidualBlock(num_filters)
        self.res3 = ResidualBlock(num_filters)

        # Pooling → single time step
        self.avg_pool = nn.AdaptiveAvgPool1d(1)

        # Bidirectional GRU
        self.gru = nn.GRU(
            input_size=num_filters,
            hidden_size=gru_units,
            num_layers=1,
            batch_first=True,
            bidirectional=True,
        )

        # Classification head
        self.fc1     = nn.Linear(gru_units * 2, 128)
        self.fc_relu = nn.ReLU()
        self.fc2     = nn.Linear(128, 1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.relu1(self.bn1(self.conv1(x)))   # (B, F, T)
        x = self.res1(x)
        x = self.res2(x)
        x = self.res3(x)

        x = self.avg_pool(x).squeeze(2).unsqueeze(1)  # (B, 1, F)

        self.gru.flatten_parameters()
        _, hidden = self.gru(x)                        # hidden: (2, B, H)

        x = torch.cat((hidden[0], hidden[1]), dim=1)   # (B, 2H)
        x = self.fc_relu(self.fc1(x))
        return self.fc2(x)                             # (B, 1)
