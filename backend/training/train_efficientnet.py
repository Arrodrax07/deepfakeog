"""
Fine-tune EfficientNet-B4 on DFDC + FaceForensics++ datasets
Best for detecting: FaceSwap, DeepFaceLab, Face2Face, StyleGAN, ProGAN

Datasets:
- DFDC: kaggle.com/c/deepfake-detection-challenge (119,154 videos)
- FaceForensics++: github.com/ondyari/FaceForensics (request form)

Run: python training/train_efficientnet.py --real ./data/real --fake ./data/fake
"""

import torch
import os
import sys
import logging
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DeepfakeDataset(Dataset):
    VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

    def __init__(self, real_dir: str, fake_dir: str, augment: bool = True):
        if augment:
            self.transform = transforms.Compose([
                transforms.Resize((256, 256)),
                transforms.RandomCrop(224),
                transforms.RandomHorizontalFlip(),
                transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.1),
                transforms.ToTensor(),
                transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
            ])
        else:
            self.transform = transforms.Compose([
                transforms.Resize((224, 224)),
                transforms.ToTensor(),
                transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
            ])

        real_imgs = self._list_images(real_dir)
        fake_imgs = self._list_images(fake_dir)
        self.samples = [(p, 0) for p in real_imgs] + [(p, 1) for p in fake_imgs]
        logger.info(f"Dataset: {len(real_imgs)} real + {len(fake_imgs)} fake")

    def _list_images(self, directory: str) -> list:
        if not os.path.exists(directory):
            return []
        return [
            os.path.join(directory, f)
            for f in os.listdir(directory)
            if os.path.splitext(f)[1].lower() in self.VALID_EXTS
        ]

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, i):
        path, label = self.samples[i]
        try:
            img = self.transform(Image.open(path).convert("RGB"))
            return img, label
        except Exception:
            blank = torch.zeros(3, 224, 224)
            return blank, label


def train_efficientnet(
    real_dir: str = "./data/real",
    fake_dir: str = "./data/fake",
    output_path: str = "./models/efficientnet_dfdc.pth",
    epochs: int = 10,
    batch_size: int = 16,
    lr: float = 1e-4,
):
    """Fine-tune EfficientNet-B4 for deepfake spatial artifact detection."""
    import timm

    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info(f"Training on: {device}")

    # Load pretrained EfficientNet-B4
    model = timm.create_model("efficientnet_b4", pretrained=True, num_classes=2)
    model = model.to(device)

    dataset = DeepfakeDataset(real_dir, fake_dir, augment=True)
    if len(dataset) == 0:
        logger.error("No training data found!")
        return

    loader = DataLoader(dataset, batch_size=batch_size, shuffle=True, num_workers=4)

    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    loss_fn = torch.nn.CrossEntropyLoss()

    best_loss = float("inf")

    for epoch in range(epochs):
        model.train()
        total_loss = 0.0
        correct = 0
        total = 0

        for pixels, labels in loader:
            pixels, labels = pixels.to(device), labels.to(device)

            logits = model(pixels)
            loss = loss_fn(logits, labels)

            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

            total_loss += loss.item()
            correct += (logits.argmax(1) == labels).sum().item()
            total += len(labels)

        epoch_loss = total_loss / len(loader)
        accuracy = 100 * correct / total
        scheduler.step()

        logger.info(f"Epoch {epoch+1}/{epochs} | Loss: {epoch_loss:.4f} | Acc: {accuracy:.1f}%")

        if epoch_loss < best_loss:
            best_loss = epoch_loss
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            torch.save(model.state_dict(), output_path)
            logger.info(f"Saved best model to {output_path}")

    logger.info("Training complete!")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--real", default="./data/real")
    parser.add_argument("--fake", default="./data/fake")
    parser.add_argument("--output", default="./models/efficientnet_dfdc.pth")
    parser.add_argument("--epochs", type=int, default=10)
    args = parser.parse_args()
    train_efficientnet(args.real, args.fake, args.output, args.epochs)
