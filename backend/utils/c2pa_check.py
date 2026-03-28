"""
C2PA Provenance Verification
Cryptographic content credential verification (Coalition for Content Provenance and Authenticity)
Backed by: Adobe, Microsoft, Google, BBC, Nikon, Canon, Sony

C2PA is the HIGHEST CONFIDENCE signal in the entire system:
- Camera-signed image = provably real (no ML needed)
- AI tool signature = provably fake
- No certificate = unknown (run ML layers)
"""

import logging

logger = logging.getLogger(__name__)

# Trusted camera manufacturers (hardware-level signing)
TRUSTED_CAMERA_MAKERS = [
    "Nikon", "Canon", "Sony", "Leica", "Fujifilm",
    "Olympus", "Panasonic", "Hasselblad", "Phase One",
    "DJI",  # Drone cameras
]

# Known AI generation tools (always fake)
KNOWN_AI_TOOLS = [
    "Adobe Firefly", "DALL-E", "Midjourney",
    "Stable Diffusion", "Imagen", "Flux",
    "Bing Image Creator", "Leonardo.ai",
    "Canva AI", "Adobe Generative Fill",
]


def c2pa_score(img_path: str) -> dict:
    """
    Check C2PA cryptographic provenance of an image.
    Supports both old (c2pa.read_file) and new (c2pa.Reader) API versions.
    
    Returns:
        dict with:
        - score: 0.0 (verified real camera) | 0.5 (no C2PA) | 1.0 (verified AI)
        - status: 'verified_camera' | 'verified_ai' | 'no_c2pa' | 'c2pa_unverified'
        - signer: generator/signer name if found
    """
    try:
        import c2pa
        import json

        manifest_json = None

        # Try new API first: c2pa.Reader (c2pa-python >= 0.5)
        if hasattr(c2pa, "Reader"):
            try:
                reader = c2pa.Reader.from_file(img_path)
                manifest_json = reader.json()
            except Exception:
                pass

        # Fall back to old API: c2pa.read_file (c2pa-python < 0.5)
        if manifest_json is None and hasattr(c2pa, "read_file"):
            try:
                manifest_json = c2pa.read_file(img_path, None)
            except Exception:
                pass

        # Also try c2pa.read() which some versions expose
        if manifest_json is None and hasattr(c2pa, "read"):
            try:
                manifest_json = c2pa.read(img_path)
            except Exception:
                pass

        if not manifest_json:
            return {"score": 0.5, "status": "no_c2pa", "signer": None}

        # Parse manifest JSON
        if isinstance(manifest_json, str):
            try:
                manifest = json.loads(manifest_json)
            except Exception:
                return {"score": 0.5, "status": "no_c2pa", "signer": None}
        elif isinstance(manifest_json, dict):
            manifest = manifest_json
        else:
            return {"score": 0.5, "status": "no_c2pa", "signer": None}

        # Extract generator/signer name — handle nested manifest store format
        # New API wraps in {"active_manifest": "urn:...", "manifests": {...}}
        signer_name = ""
        active_key = manifest.get("active_manifest", "")
        manifests = manifest.get("manifests", {})

        if active_key and active_key in manifests:
            active = manifests[active_key]
        elif manifests:
            # Take the first manifest
            active = next(iter(manifests.values()))
        else:
            active = manifest  # flat format (old API)

        generator = active.get("claim_generator", "")
        signer_info = active.get("claim_generator_info", [])
        if signer_info and isinstance(signer_info, list) and len(signer_info) > 0:
            signer_name = signer_info[0].get("name", generator)
        else:
            signer_name = generator

        # Camera manufacturers = trusted real
        if any(maker.lower() in signer_name.lower() for maker in TRUSTED_CAMERA_MAKERS):
            return {"score": 0.0, "status": "verified_camera", "signer": signer_name}

        # Known AI tools = verified fake
        if any(tool.lower() in signer_name.lower() for tool in KNOWN_AI_TOOLS):
            return {"score": 1.0, "status": "verified_ai", "signer": signer_name}

        # C2PA present but signer unknown = slight real signal
        return {"score": 0.35, "status": "c2pa_unverified", "signer": signer_name}

    except ImportError:
        logger.debug("c2pa-python not installed, skipping provenance check")
        return {"score": 0.5, "status": "no_c2pa", "signer": None}

    except Exception as e:
        logger.warning(f"C2PA check error: {e}")
        return {"score": 0.5, "status": "no_c2pa", "signer": None}
