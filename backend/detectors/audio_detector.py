"""
Audio Detection Pipeline - 4 Independent Layers
Layer A: Keras CNN mel-spectrogram classifier (pre-trained on ASVspoof + real speech)
Layer B: Mel-spectrogram flat-region detection (rule-based, always works)
Layer C: Noise floor silence analysis (rule-based, always works)
Layer D: Prosody variance analysis (rule-based, always works)
"""

import logging
import os
import numpy as np

logger = logging.getLogger(__name__)

# Add local ffmpeg to PATH (needed by librosa/soundfile for m4a/mp4 decoding)
_FFMPEG_LOCAL = os.path.join(os.path.dirname(__file__), "..", "..", "tools",
                              "ffmpeg-7.1.1-essentials_build", "bin")
if os.path.isdir(_FFMPEG_LOCAL):
    os.environ["PATH"] = _FFMPEG_LOCAL + os.pathsep + os.environ.get("PATH", "")


class AudioDetector:
    def __init__(self):
        self._load_keras_model()
        logger.info("AudioDetector initialized")

    def _load_keras_model(self):
        """Load Keras CNN audio deepfake model (91 mel bands x 150 time steps)."""
        self._warned_no_keras = False
        try:
            import tensorflow as tf
            model_path = os.path.join(
                os.path.dirname(__file__), "..", "models", "audio_model.keras"
            )
            if os.path.exists(model_path):
                self._keras_model = tf.keras.models.load_model(model_path)
                self._keras_available = True
                logger.info("Keras audio CNN model loaded (ASVspoof-trained, 91 mel bands x 150 time steps)")
            else:
                self._keras_available = False
                logger.warning("Keras audio model not found at backend/models/audio_model.keras — using rule-based waveform fallback")
        except Exception as e:
            logger.warning(f"Keras audio model load failed: {e} — using rule-based waveform fallback")
            self._keras_available = False

    def _waveform_score(self, audio_path: str) -> float:
        """Layer A: Keras CNN on mel spectrogram — trained on ASVspoof dataset."""
        if not self._keras_available:
            if not self._warned_no_keras:
                logger.warning("Keras audio model unavailable — waveform score returning 0.5 for all audio")
                self._warned_no_keras = True
            return 0.5
        try:
            import librosa

            audio, _ = librosa.load(audio_path, sr=16000, mono=True)
            if len(audio) < 1600:  # too short
                return 0.5

            mel = librosa.feature.melspectrogram(
                y=audio, sr=16000, n_mels=91,
                hop_length=512, n_fft=1024, power=2.0
            )
            mel = librosa.power_to_db(mel, ref=np.max)

            # Pad or truncate to 150 time steps (match training)
            max_time = 150
            if mel.shape[1] < max_time:
                mel = np.pad(mel, ((0, 0), (0, max_time - mel.shape[1])), mode='constant')
            else:
                mel = mel[:, :max_time]

            x = mel[np.newaxis, ..., np.newaxis]  # (1, 91, 150, 1)
            pred = self._keras_model.predict(x, verbose=0)
            ai_prob = float(pred[0][1])
            return ai_prob

        except Exception as e:
            logger.error(f"Keras audio score error: {e}")
            return 0.5

    def _spectrogram_score(self, audio_path: str) -> float:
        """
        Rule-based: detect unnaturally flat mel-spectrogram regions.
        TTS audio has very uniform spectral content during voiced frames.
        Works without any training.
        """
        try:
            import librosa
            wav, sr = librosa.load(audio_path, sr=16000)
            if len(wav) < sr * 0.5:
                return 0.5

            mel = librosa.feature.melspectrogram(y=wav, sr=sr, n_mels=128)
            mel_db = librosa.power_to_db(mel, ref=np.max)
            col_variance = np.var(mel_db, axis=0)

            # Only analyze voiced frames (within 40dB of peak energy)
            energy = np.mean(mel_db, axis=0)
            voiced_mask = energy > (energy.max() - 40)
            if voiced_mask.sum() < 10:
                return 0.5

            voiced_variance = col_variance[voiced_mask]
            flat_ratio = (voiced_variance < 4.0).mean()

            energy_std = float(np.std(energy[voiced_mask]))
            energy_flatness = max(0.0, 1.0 - (energy_std / 10.0))

            combined = (float(flat_ratio) * 0.7) + (energy_flatness * 0.3)
            return float(min(combined * 2.5, 1.0))

        except Exception as e:
            logger.error(f"Spectrogram score error: {e}")
            return 0.5

    def _prosody_score(self, audio_path: str) -> float:
        """
        Rule-based: check spectral flux and zero-crossing rate variation.
        Real speech has irregular, highly variable dynamics.
        TTS is smoother and more monotone.
        Works without any training.
        """
        try:
            import librosa
            wav, sr = librosa.load(audio_path, sr=16000)
            if len(wav) < sr:
                return 0.5

            zcr = librosa.feature.zero_crossing_rate(wav, frame_length=512, hop_length=256)[0]
            mel = librosa.feature.melspectrogram(y=wav, sr=sr, n_mels=64)
            flux = np.diff(mel, axis=1)
            flux_std = float(np.std(flux))
            zcr_std = float(np.std(zcr))

            flux_score = max(0.0, 1.0 - (flux_std / 8.0))
            zcr_score  = max(0.0, 1.0 - (zcr_std / 0.08))
            return float(min((flux_score * 0.6 + zcr_score * 0.4), 1.0))

        except Exception as e:
            logger.error(f"Prosody score error: {e}")
            return 0.5

    def detect(self, audio_path: str) -> dict:
        from utils.noise_floor import noise_floor_score
        return {
            "modality":    "audio",
            "waveform":    round(self._waveform_score(audio_path),    4),
            "spectrogram": round(self._spectrogram_score(audio_path), 4),
            "noise_floor": round(noise_floor_score(audio_path),       4),
            "prosody":     round(self._prosody_score(audio_path),     4),
        }
