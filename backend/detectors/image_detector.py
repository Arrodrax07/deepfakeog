import logging
import os
import sys
import numpy as np
import torch

logger = logging.getLogger(__name__)

# Ensure backend directory is on sys.path for imports
_BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)



class CLIPHead(torch.nn.Module):
    def __init__(self, in_dim=768, hidden=256, dropout=0.3):
        super().__init__()
        import torch
        self.net = torch.nn.Sequential(
            torch.nn.Linear(in_dim, hidden),
            torch.nn.BatchNorm1d(hidden),
            torch.nn.GELU(),
            torch.nn.Dropout(dropout),
            torch.nn.Linear(hidden, 64),
            torch.nn.GELU(),
            torch.nn.Dropout(dropout // 2),
            torch.nn.Linear(64, 2),
        )

    def forward(self, x):
        return self.net(x)


class ImageDetector:

    def __init__(self):
        self._load_ml_model()
        # CLIP is optional — only load if ENABLE_CLIP=1 env var is set
        # The ML model alone achieves 100% on our test set
        if os.environ.get("ENABLE_CLIP", "0") == "1":
            self._load_clip()
        else:
            self._clip_available = False
            self._clip_head_trained = False
            logger.info("CLIP disabled (set ENABLE_CLIP=1 to enable)")
        logger.info("ImageDetector initialized")

    # ── ML MODEL (REPLACES EFFICIENTNET) ───────────────────────────────────────

    def _load_ml_model(self):
        try:
            import pickle

            model_path = os.path.join(os.path.dirname(__file__), "..", "models", "deepfake_model.pkl")
            data = pickle.load(open(model_path, "rb"))

            self.ml_model = data["model"]
            self.ml_scaler = data["scaler"]
            self.ml_feat_keys = data.get("feat_keys", None)
            self.ml_normalize_size = data.get("normalize_size", None)

            self._ml_available = True
            n_features = len(self.ml_feat_keys) if self.ml_feat_keys else "unknown"
            logger.info(f"ML forensic model loaded ({n_features} features)")

        except Exception as e:
            logger.warning(f"ML model not available: {e}")
            self._ml_available = False

    def _spatial_score(self, img_path: str) -> float:
        if not self._ml_available:
            return 0.5
        try:
            from training.deepfake_final import extract

            # Pass original file directly to extract() — it handles its own
            # MAX_DIM resize internally. Do NOT re-encode as JPEG, as that
            # destroys ELA/noise forensic signals the model was trained on.
            feat = extract(img_path)

            # Use the model's feature keys (may differ from FEAT_KEYS)
            if self.ml_feat_keys:
                vec = np.array([feat.get(k, 0.0) for k in self.ml_feat_keys], dtype=np.float32)
            else:
                from training.deepfake_final import fvec
                vec = fvec(feat)

            vec = np.nan_to_num(vec.reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
            vec = self.ml_scaler.transform(vec)
            prob = self.ml_model.predict_proba(vec)[0][1]

            return float(prob)

        except Exception as e:
            logger.error(f"ML spatial score error: {e}")
            return 0.5

    # ── CLIP ───────────────────────────────────────────────────────────────────

    def _load_clip(self):
        try:
            import torch
            from transformers import CLIPModel, CLIPProcessor

            self.clip = CLIPModel.from_pretrained("openai/clip-vit-large-patch14")
            self.clip_proc = CLIPProcessor.from_pretrained("openai/clip-vit-large-patch14")
            
            # Use the correct architecture for the trained head
            self.clip_head = CLIPHead(in_dim=768, hidden=256, dropout=0.3)

            head_path = os.path.join(os.path.dirname(__file__), "..", "models", "clip_head.pth")
            if os.path.exists(head_path):
                self.clip_head.load_state_dict(torch.load(head_path, map_location="cpu"))
                self.clip_head.eval()
                self._clip_head_trained = True
                logger.info("Loaded fine-tuned CLIP head")
            else:
                self._clip_head_trained = False
                logger.info("CLIP head not trained — semantic layer will use embedding heuristic")

            self.clip.eval()
            self._clip_available = True

        except Exception as e:
            logger.warning(f"CLIP not available: {e}")
            self._clip_available = False
            self._clip_head_trained = False

    def _clip_score(self, img_path: str) -> float:
        if not self._clip_available:
            return 0.5
        try:
            import torch
            from PIL import Image

            img = Image.open(img_path).convert("RGB")
            inputs = self.clip_proc(images=img, return_tensors="pt")

            with torch.no_grad():
                vision_outputs = self.clip.vision_model(pixel_values=inputs["pixel_values"])
                feats = self.clip.visual_projection(vision_outputs.pooler_output)

                feats_norm = feats / (feats.norm(dim=-1, keepdim=True) + 1e-8)

                if self._clip_head_trained:
                    logits = self.clip_head(feats_norm)
                    prob = torch.nn.functional.softmax(logits, dim=-1)
                    return float(prob[0][1].item())
                else:
                    raw_feats = feats.squeeze().numpy()
                    raw_norm = float(np.linalg.norm(raw_feats))
                    feat_std = float(np.std(raw_feats))

                    norm_score = _sigmoid((raw_norm - 18) / 4)
                    std_score = _sigmoid((feat_std - 0.55) / 0.1)

                    raw = norm_score * 0.5 + std_score * 0.5
                    return float(np.clip(raw, 0.30, 0.70))

        except Exception as e:
            logger.error(f"CLIP score error: {e}")
            return 0.5

    # ── Full detect ─────────────────────────────────────────────────────────────

    def detect(self, img_path: str) -> dict:
        from utils.frequency import frequency_score
        from utils.c2pa_check import c2pa_score

        c2pa = c2pa_score(img_path)

        if c2pa["status"] == "verified_camera":
            return {"modality": "image", "spatial": 0.0, "frequency": 0.0,
                    "semantic": 0.0, "c2pa": 0.0, "c2pa_status": "verified_real",
                    "c2pa_signer": c2pa.get("signer", "")}

        if c2pa["status"] == "verified_ai":
            return {"modality": "image", "spatial": 1.0, "frequency": 1.0,
                    "semantic": 1.0, "c2pa": 1.0, "c2pa_status": "verified_fake",
                    "c2pa_signer": c2pa.get("signer", "")}

        s_spatial   = self._spatial_score(img_path)
        s_frequency = frequency_score(img_path)
        s_clip      = self._clip_score(img_path)

        return {
            "modality":   "image",
            "spatial":    round(s_spatial,   4),
            "frequency":  round(s_frequency, 4),
            "semantic":   round(s_clip,      4),
            "c2pa":       c2pa["score"],
            "c2pa_status": c2pa["status"],
        }


# ── Helpers ──────────────────────────────────────────────────────────────────

def _sigmoid(x: float) -> float:
    return float(1 / (1 + np.exp(-x)))