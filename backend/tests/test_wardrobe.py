import pytest

ITEM_PAYLOAD = {
    "name": "White Oxford Shirt",
    "brand": "COS",
    "category": "tops",
    "color": "White",
    "size": "M",
    "tags": ["formal", "minimalist"],
}


@pytest.mark.asyncio
async def test_get_empty_wardrobe(auth_client):
    res = await auth_client.get("/wardrobe/")
    assert res.status_code == 200
    data = res.json()
    assert data["items"] == []
    assert data["total"] == 0


@pytest.mark.asyncio
async def test_add_item(auth_client):
    res = await auth_client.post("/wardrobe/items", json=ITEM_PAYLOAD)
    assert res.status_code == 201
    data = res.json()
    assert data["name"] == "White Oxford Shirt"
    assert "id" in data
    assert "added_at" in data


@pytest.mark.asyncio
async def test_wardrobe_total_updates(auth_client):
    await auth_client.post("/wardrobe/items", json=ITEM_PAYLOAD)
    await auth_client.post("/wardrobe/items", json={**ITEM_PAYLOAD, "name": "Blue Jeans"})
    res = await auth_client.get("/wardrobe/")
    assert res.json()["total"] == 2


@pytest.mark.asyncio
async def test_update_item(auth_client):
    item = (await auth_client.post("/wardrobe/items", json=ITEM_PAYLOAD)).json()
    res = await auth_client.patch(f"/wardrobe/items/{item['id']}", json={"color": "Black", "size": "L"})
    assert res.status_code == 200
    assert res.json()["color"] == "Black"
    assert res.json()["size"] == "L"


@pytest.mark.asyncio
async def test_update_item_not_found(auth_client):
    res = await auth_client.patch("/wardrobe/items/nonexistent", json={"color": "Blue"})
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_remove_item(auth_client):
    item = (await auth_client.post("/wardrobe/items", json=ITEM_PAYLOAD)).json()
    res = await auth_client.delete(f"/wardrobe/items/{item['id']}")
    assert res.status_code == 204
    wardrobe = (await auth_client.get("/wardrobe/")).json()
    assert wardrobe["total"] == 0


@pytest.mark.asyncio
async def test_wardrobe_unauthenticated(client):
    res = await client.get("/wardrobe/")
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_add_item_missing_name(auth_client):
    res = await auth_client.post("/wardrobe/items", json={"brand": "COS"})
    assert res.status_code == 422
