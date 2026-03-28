#!/usr/bin/env python3
"""
Incremental training: augment user's new images, merge with existing data, retrain.
The model learns NEW patterns without forgetting existing ones (all data combined).
"""
import os, sys, shutil, random
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from pathlib import Path

TRAIN_REAL = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'train_real')
TRAIN_FAKE = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'train_fake')

def augment_image(img_path, output_dir, prefix, n_augments=8):
    """Generate augmented variants of an image."""
    try:
        img = Image.open(img_path).convert('RGB')
    except Exception as e:
        print(f"  Skip {img_path}: {e}")
        return 0

    base = os.path.splitext(os.path.basename(img_path))[0]
    saved = 0

    # Save original first
    out_path = os.path.join(output_dir, f"{prefix}_{base}_orig.jpg")
    img.save(out_path, 'JPEG', quality=92)
    saved += 1

    augmentations = [
        # Horizontal flip
        lambda im: im.transpose(Image.FLIP_LEFT_RIGHT),
        # Slight rotation
        lambda im: im.rotate(random.choice([-15, -10, -5, 5, 10, 15]), expand=True, fillcolor=(128,128,128)),
        # Brightness up
        lambda im: ImageEnhance.Brightness(im).enhance(random.uniform(1.1, 1.4)),
        # Brightness down
        lambda im: ImageEnhance.Brightness(im).enhance(random.uniform(0.6, 0.85)),
        # Contrast
        lambda im: ImageEnhance.Contrast(im).enhance(random.uniform(1.2, 1.5)),
        # Slight blur (simulates WhatsApp compression)
        lambda im: im.filter(ImageFilter.GaussianBlur(radius=random.uniform(0.5, 1.5))),
        # JPEG compression (low quality — simulates social media sharing)
        lambda im: _jpeg_compress(im, random.randint(40, 70)),
        # Crop center 80%
        lambda im: _center_crop(im, 0.8),
        # Color jitter
        lambda im: ImageEnhance.Color(im).enhance(random.uniform(0.7, 1.3)),
        # Sharpen
        lambda im: im.filter(ImageFilter.SHARPEN),
        # Slight scale down then up (resampling artifacts)
        lambda im: _scale_artifact(im),
        # Flip + brightness combo
        lambda im: ImageEnhance.Brightness(im.transpose(Image.FLIP_LEFT_RIGHT)).enhance(random.uniform(0.8, 1.2)),
    ]

    random.shuffle(augmentations)
    for i, aug_fn in enumerate(augmentations[:n_augments]):
        try:
            aug_img = aug_fn(img)
            out_path = os.path.join(output_dir, f"{prefix}_{base}_aug{i}.jpg")
            aug_img.save(out_path, 'JPEG', quality=random.randint(75, 95))
            saved += 1
        except Exception as e:
            pass

    return saved

def _jpeg_compress(img, quality):
    import io
    buf = io.BytesIO()
    img.save(buf, 'JPEG', quality=quality)
    buf.seek(0)
    return Image.open(buf).convert('RGB')

def _center_crop(img, ratio):
    w, h = img.size
    nw, nh = int(w * ratio), int(h * ratio)
    left = (w - nw) // 2
    top = (h - nh) // 2
    return img.crop((left, top, left + nw, top + nh))

def _scale_artifact(img):
    w, h = img.size
    small = img.resize((w // 2, h // 2), Image.BILINEAR)
    return small.resize((w, h), Image.BILINEAR)

def main():
    user_real = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'user_real')
    user_fake = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'user_fake')

    os.makedirs(TRAIN_REAL, exist_ok=True)
    os.makedirs(TRAIN_FAKE, exist_ok=True)

    # Count existing
    existing_real = len([f for f in os.listdir(TRAIN_REAL) if f.lower().endswith(('.jpg','.jpeg','.png','.webp'))])
    existing_fake = len([f for f in os.listdir(TRAIN_FAKE) if f.lower().endswith(('.jpg','.jpeg','.png','.webp'))])
    print(f"Existing training data: {existing_real} real + {existing_fake} fake")

    # Augment user's real images
    print(f"\n--- Augmenting user's REAL images ---")
    real_imgs = []
    for root, dirs, files in os.walk(user_real):
        for f in files:
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) and not f.startswith('.'):
                real_imgs.append(os.path.join(root, f))

    total_real_added = 0
    for i, img_path in enumerate(real_imgs):
        n = augment_image(img_path, TRAIN_REAL, f"usr{i:03d}", n_augments=8)
        total_real_added += n
        print(f"  [{i+1}/{len(real_imgs)}] {os.path.basename(img_path)} -> {n} variants")

    print(f"Total real images added: {total_real_added}")

    # Augment user's fake images
    print(f"\n--- Augmenting user's FAKE images ---")
    fake_imgs = []
    for root, dirs, files in os.walk(user_fake):
        for f in files:
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) and not f.startswith('.'):
                fake_imgs.append(os.path.join(root, f))

    total_fake_added = 0
    for i, img_path in enumerate(fake_imgs):
        n = augment_image(img_path, TRAIN_FAKE, f"usr{i:03d}", n_augments=8)
        total_fake_added += n
        print(f"  [{i+1}/{len(fake_imgs)}] {os.path.basename(img_path)} -> {n} variants")

    print(f"Total fake images added: {total_fake_added}")

    # Final counts
    final_real = len([f for f in os.listdir(TRAIN_REAL) if f.lower().endswith(('.jpg','.jpeg','.png','.webp'))])
    final_fake = len([f for f in os.listdir(TRAIN_FAKE) if f.lower().endswith(('.jpg','.jpeg','.png','.webp'))])
    print(f"\n=== FINAL TRAINING DATA ===")
    print(f"Real: {existing_real} existing + {total_real_added} new = {final_real} total")
    print(f"Fake: {existing_fake} existing + {total_fake_added} new = {final_fake} total")
    print(f"Grand total: {final_real + final_fake} images")

    # Now retrain
    print(f"\n--- Starting incremental retraining ---")
    sys.path.insert(0, os.path.dirname(__file__))
    from deepfake_final import train

    model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'deepfake_model.pkl')
    md = train(TRAIN_REAL, TRAIN_FAKE, model_path)

    # Also save with normalize_size metadata
    import pickle
    with open(model_path, 'rb') as f:
        data = pickle.load(f)
    data['normalize_size'] = 512
    with open(model_path, 'wb') as f:
        pickle.dump(data, f)

    print(f"\nModel saved with normalize_size=512")
    return md

if __name__ == '__main__':
    main()
