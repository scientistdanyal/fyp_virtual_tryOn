import pytest
import io
import os
import tempfile
from unittest.mock import patch, MagicMock
from PIL import Image


def _make_image_bytes() -> bytes:
    img = Image.new("RGB", (100, 100), color=(128, 128, 128))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _mock_run_tryon(*args, **kwargs) -> list[str]:
    return [os.path.join(tempfile.gettempdir(), "fake_result.png")]


def _mock_run_tryon_writes_file(tmp_path):
    """Result file lives in upload_dir so serve_image can read it."""

    def _inner(*args, **kwargs) -> list[str]:
        path = tmp_path / "result.png"
        Image.new("RGB", (4, 4), color=(200, 100, 50)).save(path)
        return [str(path)]

    return _inner


@pytest.mark.asyncio
async def test_tryon_success(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.run_tryon", side_effect=_mock_run_tryon), \
         patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        res = await auth_client.post(
            "/tryon/",
            files={
                "person_image": ("person.png", img_bytes, "image/png"),
                "garment_image": ("garment.png", img_bytes, "image/png"),
            },
            data={"category": "tops"},
        )
    assert res.status_code == 201
    data = res.json()
    assert data["category"] == "tops"
    assert len(data["result_urls"]) == 1
    assert "id" in data


@pytest.mark.asyncio
async def test_tryon_unauthenticated(client):
    img_bytes = _make_image_bytes()
    res = await client.post(
        "/tryon/",
        files={
            "person_image": ("person.png", img_bytes, "image/png"),
            "garment_image": ("garment.png", img_bytes, "image/png"),
        },
        data={"category": "tops"},
    )
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_tryon_invalid_category(auth_client):
    img_bytes = _make_image_bytes()
    res = await auth_client.post(
        "/tryon/",
        files={
            "person_image": ("person.png", img_bytes, "image/png"),
            "garment_image": ("garment.png", img_bytes, "image/png"),
        },
        data={"category": "shoes"},  # not in ["tops", "bottoms", "one-pieces"]
    )
    assert res.status_code == 422


@pytest.mark.asyncio
async def test_tryon_model_error_returns_500(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.run_tryon", side_effect=RuntimeError("GPU OOM")), \
         patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        res = await auth_client.post(
            "/tryon/",
            files={
                "person_image": ("person.png", img_bytes, "image/png"),
                "garment_image": ("garment.png", img_bytes, "image/png"),
            },
            data={"category": "tops"},
        )
    assert res.status_code == 500


@pytest.mark.asyncio
async def test_tryon_history_empty(auth_client):
    res = await auth_client.get("/tryon/history")
    assert res.status_code == 200
    assert res.json() == []


@pytest.mark.asyncio
async def test_tryon_history_after_run(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.run_tryon", side_effect=_mock_run_tryon), \
         patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        await auth_client.post(
            "/tryon/",
            files={
                "person_image": ("person.png", img_bytes, "image/png"),
                "garment_image": ("garment.png", img_bytes, "image/png"),
            },
            data={"category": "bottoms"},
        )
    res = await auth_client.get("/tryon/history")
    assert res.status_code == 200
    assert len(res.json()) == 1
    assert res.json()[0]["category"] == "bottoms"


@pytest.mark.asyncio
async def test_health(client):
    res = await client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


@pytest.mark.asyncio
async def test_tryon_image_requires_auth(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.run_tryon", side_effect=_mock_run_tryon_writes_file(tmp_path)), \
         patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        await auth_client.post(
            "/tryon/",
            files={
                "person_image": ("person.png", img_bytes, "image/png"),
                "garment_image": ("garment.png", img_bytes, "image/png"),
            },
            data={"category": "tops"},
        )
        auth_client.headers.pop("Authorization", None)
        res = await auth_client.get("/tryon/image/result.png")
        assert res.status_code == 403


@pytest.mark.asyncio
async def test_tryon_image_ok_for_owner(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.run_tryon", side_effect=_mock_run_tryon_writes_file(tmp_path)), \
         patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        await auth_client.post(
            "/tryon/",
            files={
                "person_image": ("person.png", img_bytes, "image/png"),
                "garment_image": ("garment.png", img_bytes, "image/png"),
            },
            data={"category": "tops"},
        )
        res = await auth_client.get("/tryon/image/result.png")
        assert res.status_code == 200
        assert res.content[:8] == b"\x89PNG\r\n\x1a\n"
