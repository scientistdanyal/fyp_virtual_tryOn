import os
import io
import sys
import uuid
import logging
from PIL import Image
from app.config import settings

log = logging.getLogger("uvicorn.error")

# Ensure fitmirror-engine package is importable from anywhere this module loads.
_engine_src = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../../fitmirror-engine/src")
)
if _engine_src not in sys.path:
    sys.path.insert(0, _engine_src)

# Single shared pipeline instance — loaded once, reused for every request.
_pipeline = None


def _get_pipeline():
    global _pipeline
    if _pipeline is None:
        from fitmirror_engine import TryOnPipeline
        _pipeline = TryOnPipeline(weights_dir=settings.weights_dir)
    return _pipeline


def preload_pipeline() -> None:
    """
    Called once at server startup (inside lifespan, off the event loop thread).

    Steps:
      1. Instantiate TryOnPipeline — loads all model weights into memory.
      2. Call pipeline.warmup() — runs one dummy inference step through every
         sub-model (DWPose ONNX, SegFormer, TryOnModel diffusion step) so that
         PyTorch kernels are compiled, ONNX sessions are fully initialised, and
         CUDA allocators are pre-warmed.  The very first real request will then
         run at full speed with no cold-start overhead.
    """
    if os.environ.get("TESTING") == "1":
        return

    log.info("Fitmirror Engine — loading models…")
    pipeline = _get_pipeline()
    log.info("Fitmirror Engine — models loaded. Running warm-up pass…")
    pipeline.warmup()
    log.info("Fitmirror Engine — ready. All kernels cached.")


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
    """Run virtual try-on inference and persist results to upload_dir.

    Returns a list of absolute file paths for the generated images.
    The pipeline is guaranteed to be warm when this function is called in
    production (preload_pipeline() runs at startup), so there is no
    first-request latency hit.
    """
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


def get_runtime_device() -> str:
    """Return active pipeline device type (e.g. 'cpu', 'cuda')."""
    pipeline = _get_pipeline()
    return getattr(pipeline.device, "type", "cpu")


def image_from_bytes(data: bytes) -> Image.Image:
    return Image.open(io.BytesIO(data)).convert("RGB")
