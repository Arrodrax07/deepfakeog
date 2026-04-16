#!/usr/bin/env python3
"""Incremental retrain wrapper — patches ANSI codes for Windows compatibility."""

import sys, os, warnings
warnings.filterwarnings('ignore')

# Patch before any import
import training.deepfake_final as df
df.R = df.G = df.Y = df.C = df.M = df.RST = df.BOLD = df.DIM = ''

def plain_sec(t):
    print(f"\n--- {t} ---\n")

df.sec = plain_sec

if __name__ == '__main__':
    print('Starting incremental retraining...')
    print('Real dir: data/real (includes WhatsApp-compressed images)')
    print('Fake dir: data/fake')
    print()

    md = df.train('data/real', 'data/fake', 'models/deepfake_model.pkl')

    print()
    print('=== RETRAINING COMPLETE ===')
    print(f'  CV accuracy:        {md["cv_mean"]*100:.1f}% +/- {md["cv_std"]*100:.1f}%')
    print(f'  Training accuracy:  {md["train_acc"]*100:.1f}%')
    print(f'  Total samples:      {md["n_samples"]}  (real={md["n_real"]}, fake={md["n_fake"]})')
    print(f'  Model saved to:    models/deepfake_model.pkl')