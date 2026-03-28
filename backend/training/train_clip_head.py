"""
Train CLIP Linear Head for AI Image Detection
This is the most important model to train — CLIP detects newest AI images
(Midjourney v6, DALL-E 3, Stable Diffusion 3, Flux.1)

Dataset: GenImage (HuggingFace) or your own real/fake image collection
Training time: ~30 min CPU, ~5 min GPU
Run: python training/train_clip_head.py

Data directory structure:
  data/real/   <- real photographs (JPEG/PNG)
  data/fake/   <- AI-generated images (JPEG/PNG)
"""

import torch
import os
import sys
import logging
from torch.utils.data import Dataset, DataLoader
from transformers import CLIPModel, CLIPProcessor
from PIL import Image
import torch.nn as nn

# Add parent to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class FakeImageDataset(Dataset):
    """Dataset of real and AI-generated images for CLIP head training."""

    VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

    def __init__(self, real_dir: str, fake_dir: str, processor: CLIPProcessor):
        self.processor = processor

        real_imgs = self._list_images(real_dir)
        fake_imgs = self._list_images(fake_dir)

        self.samples = [(p, 0) for p in real_imgs] + [(p, 1) for p in fake_imgs]

        logger.info(f"Dataset: {len(real_imgs)} real + {len(fake_imgs)} fake = {len(self.samples)} total")

    def _list_images(self, directory: str) -> list:
        if not os.path.exists(directory):
            logger.warning(f"Directory not found: {directory}")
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
            img = Image.open(path).convert("RGB")
            inp = self.processor(images=img, return_tensors="pt")
            return inp["pixel_values"].squeeze(0), label
        except Exception as e:
            logger.warning(f"Skipping corrupted image {path}: {e}")
            # Return a blank image on error
            blank = Image.new("RGB", (224, 224), (128, 128, 128))
            inp = self.processor(images=blank, return_tensors="pt")
            return inp["pixel_values"].squeeze(0), label


def train_clip_head(
    real_dir: str = "./data/real",
    fake_dir: str = "./data/fake",
    output_path: str = "./models/clip_head.pth",
    epochs: int = 5,
    batch_size: int = 32,
    lr: float = 1e-4,
):
    """
    Train a linear classification head on top of frozen CLIP ViT-L/14.
    Only the 2-class head is trained; CLIP weights are frozen.
    
    Key insight: CLIP was trained on real internet images.
    AI-generated images sit in slightly off-distribution regions.
    A linear probe learns to separate these distributions.
    """
    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info(f"Training on: {device}")

    # Load CLIP (frozen backbone)
    logger.info("Loading CLIP ViT-L/14...")
    clip = CLIPModel.from_pretrained("openai/clip-vit-large-patch14").to(device)
    proc = CLIPProcessor.from_pretrained("openai/clip-vit-large-patch14")

    # 2-class linear head: real (0) vs fake (1)
    head = nn.Linear(768, 2).to(device)

    # Freeze all CLIP parameters — only train the head
    for param in clip.parameters():
        param.requires_grad = False

    clip.eval()

    # Dataset and dataloader
    dataset = FakeImageDataset(real_dir, fake_dir, proc)
    if len(dataset) == 0:
        logger.error(f"No images found in {real_dir} or {fake_dir}")
        logger.info("Download GenImage dataset: https://github.com/GenImage-Dataset/GenImage")
        return

    loader = DataLoader(
        dataset, batch_size=batch_size, shuffle=True,
        num_workers=min(4, os.cpu_count() or 1),
        pin_memory=(device == "cuda")
    )

    optimizer = torch.optim.AdamW(head.parameters(), lr=lr, weight_decay=0.01)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    loss_fn = nn.CrossEntropyLoss()

    best_loss = float("inf")

    for epoch in range(epochs):
        head.train()
        total_loss = 0.0
        correct = 0
        total = 0

        for batch_idx, (pixels, labels) in enumerate(loader):
            pixels = pixels.to(device)
            labels = labels.to(device)

            with torch.no_grad():
                # Use vision_model + visual_projection — same as inference path
                vision_outputs = clip.vision_model(pixel_values=pixels)
                feats = clip.visual_projection(vision_outputs.pooler_output)
                feats = feats / (feats.norm(dim=-1, keepdim=True) + 1e-8)

            logits = head(feats)
            loss = loss_fn(logits, labels)

            optimizer.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(head.parameters(), 1.0)
            optimizer.step()

            total_loss += loss.item()
            preds = logits.argmax(dim=1)
            correct += (preds == labels).sum().item()
            total += len(labels)

            if batch_idx % 20 == 0:
                logger.info(
                    f"Epoch {epoch+1}/{epochs} | Batch {batch_idx}/{len(loader)} | "
                    f"Loss: {loss.item():.4f} | Acc: {100*correct/total:.1f}%"
                )

        epoch_loss = total_loss / len(loader)
        epoch_acc = 100 * correct / total
        scheduler.step()

        logger.info(
            f"✓ Epoch {epoch+1}/{epochs} complete | "
            f"Avg Loss: {epoch_loss:.4f} | Accuracy: {epoch_acc:.1f}%"
        )

        # Save best model
        if epoch_loss < best_loss:
            best_loss = epoch_loss
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            torch.save(head.state_dict(), output_path)
            logger.info(f"✓ Saved best model to {output_path}")

    logger.info(f"\nTraining complete! Best loss: {best_loss:.4f}")
    logger.info(f"Model saved to: {output_path}")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Train CLIP head for deepfake detection")
    parser.add_argument("--real", default="./data/real", help="Directory of real images")
    parser.add_argument("--fake", default="./data/fake", help="Directory of fake/AI images")
    parser.add_argument("--output", default="./models/clip_head.pth", help="Output weights path")
    parser.add_argument("--epochs", type=int, default=5)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--lr", type=float, default=1e-4)
    args = parser.parse_args()

    train_clip_head(
        real_dir=args.real,
        fake_dir=args.fake,
        output_path=args.output,
        epochs=args.epochs,
        batch_size=args.batch_size,
        lr=args.lr,
    )
