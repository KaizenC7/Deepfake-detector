# RawNetLite Audio Deepfake Detector — Backend

## Quick Start

```bash
pip install -r requirements.txt

# 1. Build metadata.csv from raw wavs
python -c "from src.preprocessor import build_metadata; build_metadata()"

# 2. Preprocess audio → .pt tensors
python src/preprocessor.py

# 3. Train
python src/trainer.py

# 4. Evaluate test set
python scripts/evaluate.py

# 5. Run API
python app.py
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /health | Liveness + model status |
| GET | /model/info | Saved model metadata |
| POST | /preprocess | Convert wavs → .pt tensors |
| POST | /train | Start training (background) |
| GET | /train/status | Poll training progress |
| POST | /retrain | Retrain with new data |
| POST | /predict | Upload audio → real/fake |

## Predict Example (curl)

```bash
curl -X POST http://localhost:8000/predict \
     -F "file=@sample.wav"
```

## Folder Structure

```
rawnetlite_backend/
├── app.py               ← FastAPI application
├── config.py            ← All paths & hyperparams
├── requirements.txt
├── src/
│   ├── model.py         ← RawNetLite architecture
│   ├── dataset.py       ← Dataset + DataLoaders
│   ├── preprocessor.py  ← Audio → .pt pipeline
│   ├── trainer.py       ← Training loop
│   ├── losses.py        ← Focal Loss
│   ├── evaluate.py      ← Metrics (acc, F1, EER)
│   ├── model_io.py      ← Save / load model
│   ├── inference.py     ← Predict from audio bytes
│   └── logger.py        ← Logging setup
├── scripts/
│   ├── evaluate.py      ← Standalone eval script
│   └── colab_runner.py  ← Colab quick-start
├── models/              ← Saved .pt model files
├── data/
│   ├── for_dataset/
│   │   ├── for-original/{real,fake}/*.wav
│   │   └── metadata.csv
│   └── processed/{real,fake}/*.pt
└── logs/                ← Log files
```
