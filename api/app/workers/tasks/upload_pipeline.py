"""
Trust Layer — Image Verification Celery Task.

Pipeline:
  1. Download image from cloud storage URL
  2. Compute SHA-256 cryptographic hash (tamper detection)
  3. Compute perceptual hash (duplicate / near-duplicate detection)
  4. Call Google Cloud Vision API → SafeSearch + Web Detection
  5. Update listing_images row with results
"""

from __future__ import annotations

import hashlib
import io
import logging
from datetime import datetime, timezone

import requests
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.workers.celery_app import celery

logger = logging.getLogger(__name__)

# Dedicated sync engine for Celery workers (not the async app engine)
_engine = create_engine(settings.database_url, pool_pre_ping=True)
_SessionFactory = sessionmaker(bind=_engine)


def _compute_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _compute_perceptual_hash(data: bytes) -> str:
    """
    Compute a perceptual hash (average hash) of the image.
    Falls back to SHA-256 prefix if Pillow / imagehash unavailable.
    """
    try:
        import imagehash
        from PIL import Image

        img = Image.open(io.BytesIO(data))
        return str(imagehash.average_hash(img, hash_size=16))
    except ImportError:
        logger.warning("imagehash/Pillow not installed — falling back to SHA-256 prefix")
        return _compute_sha256(data)[:16]


def _call_google_vision(image_bytes: bytes) -> dict:
    """
    Call Google Cloud Vision API for SafeSearch and Web Detection.

    Returns a dict with forgery_score, safety_score, and raw details.
    If the API key is not configured, returns neutral scores.
    """
    api_key = settings.google_vision_api_key
    if not api_key:
        logger.warning("GOOGLE_VISION_API_KEY not set — skipping Vision analysis")
        return {
            "forgery_score": 0.0,
            "safety_score": 1.0,
            "details": {"skipped": True, "reason": "API key not configured"},
        }

    import base64

    encoded = base64.b64encode(image_bytes).decode("utf-8")

    payload = {
        "requests": [
            {
                "image": {"content": encoded},
                "features": [
                    {"type": "SAFE_SEARCH_DETECTION"},
                    {"type": "WEB_DETECTION", "maxResults": 5},
                ],
            }
        ]
    }

    url = f"https://vision.googleapis.com/v1/images:annotate?key={api_key}"
    resp = requests.post(url, json=payload, timeout=30)
    resp.raise_for_status()
    result = resp.json()

    response_data = result.get("responses", [{}])[0]

    # ── SafeSearch scoring ───────────────────────────────────────────
    safe_search = response_data.get("safeSearchAnnotation", {})
    likelihood_map = {
        "UNKNOWN": 0.0,
        "VERY_UNLIKELY": 0.0,
        "UNLIKELY": 0.2,
        "POSSIBLE": 0.5,
        "LIKELY": 0.8,
        "VERY_LIKELY": 1.0,
    }
    # Safety score: 1.0 = perfectly safe, 0.0 = dangerous
    safety_scores = [
        likelihood_map.get(safe_search.get(cat, "UNKNOWN"), 0.0)
        for cat in ("adult", "violence", "racy")
    ]
    safety_score = 1.0 - (max(safety_scores) if safety_scores else 0.0)

    # ── Web Detection → forgery heuristic ────────────────────────────
    web = response_data.get("webDetection", {})
    full_matches = len(web.get("fullMatchingImages", []))
    partial_matches = len(web.get("partialMatchingImages", []))
    # If the image is widely found online, it may be a stock / stolen photo
    forgery_score = min(1.0, (full_matches * 0.3 + partial_matches * 0.1))

    return {
        "forgery_score": round(forgery_score, 3),
        "safety_score": round(safety_score, 3),
        "details": {
            "safe_search": safe_search,
            "web_full_matches": full_matches,
            "web_partial_matches": partial_matches,
        },
    }


@celery.task(
    bind=True,
    name="trust_layer.verify_image",
    max_retries=3,
    default_retry_delay=60,
    acks_late=True,
)
def verify_listing_image(self, image_id: str, image_url: str) -> dict:
    """
    Main Celery task entry point.

    Args:
        image_id:  UUID string of the ListingImage row.
        image_url: Public URL to download the image from.

    Returns:
        dict with verification results.
    """
    from app.models.listing_image import ListingImage

    logger.info("Starting verification for image %s", image_id)

    session: Session = _SessionFactory()
    try:
        # Mark as processing
        image = session.query(ListingImage).filter_by(id=image_id).first()
        if not image:
            logger.error("ListingImage %s not found", image_id)
            return {"error": "Image not found"}

        image.verification_status = "processing"
        session.commit()

        # ── Step 1: Download ─────────────────────────────────────────
        try:
            resp = requests.get(image_url, timeout=30)
            resp.raise_for_status()
            image_bytes = resp.content
        except requests.RequestException as exc:
            logger.error("Failed to download image %s: %s", image_id, exc)
            image.verification_status = "failed"
            image.verification_details = {"error": f"Download failed: {exc}"}
            session.commit()
            raise self.retry(exc=exc)

        # ── Step 2: Compute hashes ───────────────────────────────────
        sha256 = _compute_sha256(image_bytes)
        phash = _compute_perceptual_hash(image_bytes)

        # ── Step 3: Google Vision analysis ───────────────────────────
        try:
            vision_result = _call_google_vision(image_bytes)
        except Exception as exc:
            logger.error("Vision API error for %s: %s", image_id, exc)
            vision_result = {
                "forgery_score": 0.0,
                "safety_score": 0.5,
                "details": {"error": str(exc)},
            }

        # ── Step 4: Determine verdict ────────────────────────────────
        forgery = vision_result["forgery_score"]
        safety = vision_result["safety_score"]

        if safety < 0.3 or forgery > 0.7:
            verdict = "failed"
        elif safety < 0.6 or forgery > 0.4:
            verdict = "flagged"
        else:
            verdict = "passed"

        # ── Step 5: Persist results ──────────────────────────────────
        image.sha256_hash = sha256
        image.perceptual_hash = phash
        image.forgery_score = forgery
        image.safety_score = safety
        image.verification_status = verdict
        image.verification_details = vision_result["details"]
        image.verified_at = datetime.now(timezone.utc)
        session.commit()

        logger.info("Image %s verification complete: %s", image_id, verdict)
        return {
            "image_id": image_id,
            "status": verdict,
            "sha256": sha256,
            "phash": phash,
            "forgery_score": forgery,
            "safety_score": safety,
        }
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
