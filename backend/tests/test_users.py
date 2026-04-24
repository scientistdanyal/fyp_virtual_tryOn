import pytest


@pytest.mark.asyncio
async def test_get_me(auth_client):
    res = await auth_client.get("/users/me")
    assert res.status_code == 200
    data = res.json()
    assert data["email"] == "test@example.com"
    assert data["name"] == "Test User"
    assert "id" in data


@pytest.mark.asyncio
async def test_get_me_unauthenticated(client):
    res = await client.get("/users/me")
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_update_me_name(auth_client):
    res = await auth_client.patch("/users/me", json={"name": "Updated Name"})
    assert res.status_code == 200
    assert res.json()["name"] == "Updated Name"


@pytest.mark.asyncio
async def test_update_me_style_tags(auth_client):
    res = await auth_client.patch("/users/me", json={"style_tags": ["Minimalist", "Streetwear"]})
    assert res.status_code == 200
    assert res.json()["style_tags"] == ["Minimalist", "Streetwear"]


@pytest.mark.asyncio
async def test_update_me_measurements(auth_client):
    res = await auth_client.patch("/users/me", json={
        "measurements": {"height_cm": 170, "size": "M", "waist_cm": 68}
    })
    assert res.status_code == 200
    m = res.json()["measurements"]
    assert m["height_cm"] == 170
    assert m["size"] == "M"


@pytest.mark.asyncio
async def test_update_me_empty_body(auth_client):
    res = await auth_client.patch("/users/me", json={})
    assert res.status_code == 400


@pytest.mark.asyncio
async def test_delete_me(auth_client):
    res = await auth_client.delete("/users/me")
    assert res.status_code == 204
    # subsequent /me should fail
    res2 = await auth_client.get("/users/me")
    assert res2.status_code == 401
