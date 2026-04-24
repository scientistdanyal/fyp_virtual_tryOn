import os
import io
import uuid
from PIL import Image
from app.config import settings

# Pipeline is loaded lazily so the server starts fast even without GPU.
_pipeline = None


def _get_pipeline():
    global _pipeline
    if _pipeline is None:
        import sys
        sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../../fashn-vton-1.5/src"))
        from fashn_vton import TryOnPipeline
        _pipeline = TryOnPipeline(weights_dir=settings.weights_dir)
    return _pipeline


def run_tryon(
    person_image: Image.Image,
    garment_image: Image.Image,
    category: str,
    garment_photo_type: str = "flat-lay",
    num_samples: int = 1,
    num_timesteps: int = 30,
    guidance_scale: float = 1.5,
    seed: int = 42,
) -> list[str]:
    """Run inference and save results to upload_dir. Returns list of saved file paths."""
    pipeline = _get_pipeline()
    output = pipeline(
        person_image=person_image,
        garment_image=garment_image,
        category=category,
        garment_photo_type=garment_photo_type,
        num_samples=num_samples,
        num_timesteps=num_timesteps,
        guidance_scale=guidance_scale,
        seed=seed,
    )
    os.makedirs(settings.upload_dir, exist_ok=True)
    paths = []
    for img in output.images:
        filename = f"{uuid.uuid4().hex}.png"
        path = os.path.join(settings.upload_dir, filename)
        img.save(path)
        paths.append(path)
    return paths


def image_from_bytes(data: bytes) -> Image.Image:
    return Image.open(io.BytesIO(data)).convert("RGB")
