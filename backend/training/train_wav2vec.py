"""
Fine-tune Wav2Vec2 on ASVspoof 2021 for audio deepfake detection
Best for detecting: TTS synthesis, voice cloning, neural vocoders

Dataset: ASVspoof 2021 LA track
Download: https://www.asvspoof.org/index2021.html

Run: python training/train_wav2vec.py --real ./data/real_audio --fake ./data/fake_audio
"""

import torch
import os
import sys
import logging
import numpy as np
from torch.utils.data import Dataset, DataLoader
from transformers import Wav2Vec2ForSequenceClassification, Wav2Vec2Processor

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

VALID_AUDIO_EXTS = {".wav", ".mp3", ".flac", ".ogg", ".m4a"}


class AudioFakeDataset(Dataset):
    def __init__(self, real_dir: str, fake_dir: str, processor: Wav2Vec2Processor, max_secs: int = 10):
        self.processor = processor
        self.max_samples = 16000 * max_secs

        real = self._list_audio(real_dir)
        fake = self._list_audio(fake_dir)
        self.samples = [(p, 0) for p in real] + [(p, 1) for p in fake]
        logger.info(f"Dataset: {len(real)} real + {len(fake)} fake audio files")

    def _list_audio(self, directory: str) -> list:
        if not os.path.exists(directory):
            return []
        return [
            os.path.join(directory, f)
            for f in os.listdir(directory)
            if os.path.splitext(f)[1].lower() in VALID_AUDIO_EXTS
        ]

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, i):
        path, label = self.samples[i]
        try:
            import librosa
            wav, sr = librosa.load(path, sr=16000, mono=True)
            wav = wav[:self.max_samples]
            inp = self.processor(wav, sampling_rate=16000, return_tensors="pt", padding=True)
            return inp["input_values"].squeeze(0), label
        except Exception:
            blank = np.zeros(16000 * 2, dtype=np.float32)
            inp = self.processor(blank, sampling_rate=16000, return_tensors="pt", padding=True)
            return inp["input_values"].squeeze(0), label


def collate_fn(batch):
    """Pad variable-length audio to same length in batch."""
    inputs, labels = zip(*batch)
    max_len = max(x.shape[0] for x in inputs)
    padded = torch.stack([
        torch.nn.functional.pad(x, (0, max_len - x.shape[0]))
        for x in inputs
    ])
    return padded, torch.tensor(labels)


def train_wav2vec(
    real_dir: str = "./data/real",
    fake_dir: str = "./data/fake",
    output_path: str = "./models/wav2vec2_antispoof.pth",
    epochs: int = 5,
    batch_size: int = 8,
    lr: float = 5e-5,
):
    """Fine-tune Wav2Vec2 for audio anti-spoofing."""
    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info(f"Training on: {device}")

    model = Wav2Vec2ForSequenceClassification.from_pretrained(
        "facebook/wav2vec2-base", num_labels=2
    ).to(device)
    proc = Wav2Vec2Processor.from_pretrained("facebook/wav2vec2-base")

    dataset = AudioFakeDataset(real_dir, fake_dir, proc)
    if len(dataset) == 0:
        logger.error("No audio files found!")
        return

    loader = DataLoader(dataset, batch_size=batch_size, shuffle=True, collate_fn=collate_fn)
    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.01)
    loss_fn = torch.nn.CrossEntropyLoss()
    best_loss = float("inf")

    for epoch in range(epochs):
        model.train()
        total_loss = 0.0
        correct = 0
        total = 0

        for input_values, labels in loader:
            input_values = input_values.to(device)
            labels = labels.to(device)

            outputs = model(input_values=input_values, labels=labels)
            loss = outputs.loss

            optimizer.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()

            total_loss += loss.item()
            preds = outputs.logits.argmax(1)
            correct += (preds == labels).sum().item()
            total += len(labels)

        epoch_loss = total_loss / len(loader)
        accuracy = 100 * correct / total
        logger.info(f"Epoch {epoch+1}/{epochs} | Loss: {epoch_loss:.4f} | Acc: {accuracy:.1f}%")

        if epoch_loss < best_loss:
            best_loss = epoch_loss
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            torch.save(model.state_dict(), output_path)
            logger.info(f"Saved best model to {output_path}")

    logger.info("Audio model training complete!")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--real", default="./data/real")
    parser.add_argument("--fake", default="./data/fake")
    parser.add_argument("--output", default="./models/wav2vec2_antispoof.pth")
    parser.add_argument("--epochs", type=int, default=5)
    args = parser.parse_args()
    train_wav2vec(args.real, args.fake, args.output, args.epochs)
