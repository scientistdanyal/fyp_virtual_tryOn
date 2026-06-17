import pytest
import io
import os
import tempfile
from unittest.mock import patch
from PIL import Image


def _make_image_bytes() -> bytes:
    img = Image.new("RGB", (100, 100), color=(128, 128, 128))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _mock_run_tryon(*args, **kwargs) -> list[str]:
    return [os.path.join(tempfile.gettempdir(), "fake_result.png")]


@pytest.mark.asyncio
async def test_upload_garment_photo(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        res = await auth_client.post(
            "/tryon/garment-photos",
            files={"image": ("shirt.png", img_bytes, "image/png")},
            data={"category": "tops", "name": "My shirt"},
        )
    assert res.status_code == 201
    data = res.json()
    assert data["user_id"]
    assert data["category"] == "tops"
    assert data["name"] == "My shirt"
    assert data["image_url"]


@pytest.mark.asyncio
async def test_list_garment_photos_scoped_to_user(auth_client, client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        upload = await auth_client.post(
            "/tryon/garment-photos",
            files={"image": ("shirt.png", img_bytes, "image/png")},
            data={"category": "tops"},
        )
    assert upload.status_code == 201

    mine = await auth_client.get("/tryon/garment-photos")
    assert mine.status_code == 200
    assert len(mine.json()) == 1

    other = await client.post("/auth/signup", json={
        "name": "Other User",
        "email": "other-garment@example.com",
        "password": "password123",
    })
    token = other.json()["access_token"]
    client.headers["Authorization"] = f"Bearer {token}"
    theirs = await client.get("/tryon/garment-photos")
    assert theirs.status_code == 200
    assert theirs.json() == []


@pytest.mark.asyncio
async def test_delete_garment_photo_forbidden_for_other_user(auth_client, client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        upload = await auth_client.post(
            "/tryon/garment-photos",
            files={"image": ("shirt.png", img_bytes, "image/png")},
        )
    photo_id = upload.json()["id"]

    other = await client.post("/auth/signup", json={
        "name": "Intruder",
        "email": "intruder-garment@example.com",
        "password": "password123",
    })
    token = other.json()["access_token"]
    client.headers["Authorization"] = f"Bearer {token}"
    res = await client.delete(f"/tryon/garment-photos/{photo_id}")
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_tryon_with_saved_garment_photo(auth_client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.run_tryon", side_effect=_mock_run_tryon), \
         patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        upload = await auth_client.post(
            "/tryon/garment-photos",
            files={"image": ("shirt.png", img_bytes, "image/png")},
            data={"category": "tops"},
        )
        photo_id = upload.json()["id"]

        res = await auth_client.post(
            "/tryon/",
            files={"person_image": ("person.png", img_bytes, "image/png")},
            data={"category": "tops", "garment_photo_id": photo_id},
        )
    assert res.status_code == 201
    assert res.json()["garment_image_url"] == upload.json()["image_url"]


@pytest.mark.asyncio
async def test_garment_image_requires_owner(auth_client, client, tmp_path):
    img_bytes = _make_image_bytes()
    with patch("app.routes.tryon.tryon_service.image_from_bytes", side_effect=lambda b: Image.new("RGB", (100, 100))), \
         patch("app.routes.tryon.settings") as mock_settings:
        mock_settings.upload_dir = str(tmp_path)
        upload = await auth_client.post(
            "/tryon/garment-photos",
            files={"image": ("shirt.png", img_bytes, "image/png")},
        )
    filename = os.path.basename(upload.json()["image_url"])

    other = await client.post("/auth/signup", json={
        "name": "Intruder",
        "email": "intruder-image@example.com",
        "password": "password123",
    })
    token = other.json()["access_token"]
    client.headers["Authorization"] = f"Bearer {token}"
    res = await client.get(f"/tryon/image/{filename}")
    assert res.status_code == 403
