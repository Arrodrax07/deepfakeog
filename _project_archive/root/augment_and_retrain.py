#!/usr/bin/env python3
"""Create augmented variants from a target image and save into training fake folder.
Usage: python augment_and_retrain.py --target <path> --out <outdir> --n 400
"""
import argparse
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageOps
import numpy as np
import random

parser = argparse.ArgumentParser()
parser.add_argument('--target', required=True)
parser.add_argument('--out', required=True)
parser.add_argument('--n', type=int, default=400)
args = parser.parse_args()

target = Path(args.target)
outdir = Path(args.out)
outdir.mkdir(parents=True, exist_ok=True)

if not target.exists():
    print('Target image not found:', target)
    raise SystemExit(1)

img = Image.open(target).convert('RGB')
W, H = img.size

def add_noise(im, sigma=5):
    arr = np.array(im).astype(np.float32)
    noise = np.random.normal(0, sigma, arr.shape)
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)

for i in range(args.n):
    im = img.copy()

    # Random resize crop
    scale = random.uniform(0.8, 1.05)
    nw = int(W * scale)
    nh = int(H * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    # random crop back to original size
    if nw > W or nh > H:
        x = random.randint(0, max(0, nw - W))
        y = random.randint(0, max(0, nh - H))
        im = im.crop((x, y, x + W, y + H))
    else:
        im = ImageOps.pad(im, (W, H))

    # Random horizontal flip
    if random.random() < 0.5:
        im = ImageOps.mirror(im)

    # Color jitter
    enh = ImageEnhance.Color(im)
    im = enh.enhance(random.uniform(0.8, 1.3))
    enh = ImageEnhance.Brightness(im)
    im = enh.enhance(random.uniform(0.85, 1.15))
    enh = ImageEnhance.Contrast(im)
    im = enh.enhance(random.uniform(0.85, 1.15))

    # Small rotation
    if random.random() < 0.3:
        im = im.rotate(random.uniform(-8, 8), resample=Image.BICUBIC, expand=False)

    # Blur or sharpen occasionally
    r = random.random()
    if r < 0.15:
        im = im.filter(ImageFilter.GaussianBlur(radius=random.uniform(0.5, 1.8)))
    elif r < 0.25:
        im = im.filter(ImageFilter.UnsharpMask(radius=1, percent=120, threshold=3))

    # Add noise
    if random.random() < 0.6:
        im = add_noise(im, sigma=random.uniform(1.0, 6.0))

    # JPEG compression artifacts by saving with lower quality to a buffer
    quality = random.choice([85, 90, 92, 95])

    out_path = outdir / f'target_aug_{i:04d}.jpg'
    im.save(out_path, 'JPEG', quality=quality)
    if i % 50 == 0:
        print('Created', i, 'augmented images')

print('Done. Created', args.n, 'augmentations in', outdir)
