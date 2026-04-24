import pytest

PRODUCT_PAYLOAD = {
    "name": "Classic Tee",
    "brand": "ARKET",
    "category": "tops",
    "price": 45.0,
    "description": "A clean cotton tee.",
    "sizes": ["XS", "S", "M", "L"],
    "colors": [{"name": "White", "hex": "#FFFFFF"}],
    "tags": ["minimalist", "basics"],
}


@pytest.mark.asyncio
async def test_create_product(auth_client):
    res = await auth_client.post("/products/", json=PRODUCT_PAYLOAD)
    assert res.status_code == 201
    data = res.json()
    assert data["name"] == "Classic Tee"
    assert data["brand"] == "ARKET"
    assert "id" in data


@pytest.mark.asyncio
async def test_create_product_unauthenticated(client):
    res = await client.post("/products/", json=PRODUCT_PAYLOAD)
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_list_products_empty(client):
    res = await client.get("/products/")
    assert res.status_code == 200
    assert res.json() == []


@pytest.mark.asyncio
async def test_list_products(auth_client):
    await auth_client.post("/products/", json=PRODUCT_PAYLOAD)
    await auth_client.post("/products/", json={**PRODUCT_PAYLOAD, "name": "Slim Chinos", "category": "bottoms"})
    res = await auth_client.get("/products/")
    assert len(res.json()) == 2


@pytest.mark.asyncio
async def test_list_products_filter_category(auth_client):
    await auth_client.post("/products/", json=PRODUCT_PAYLOAD)
    await auth_client.post("/products/", json={**PRODUCT_PAYLOAD, "name": "Chinos", "category": "bottoms"})
    res = await auth_client.get("/products/?category=tops")
    assert all(p["category"] == "tops" for p in res.json())


@pytest.mark.asyncio
async def test_get_product(auth_client):
    created = (await auth_client.post("/products/", json=PRODUCT_PAYLOAD)).json()
    res = await auth_client.get(f"/products/{created['id']}")
    assert res.status_code == 200
    assert res.json()["id"] == created["id"]


@pytest.mark.asyncio
async def test_get_product_not_found(client):
    res = await client.get("/products/doesnotexist")
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_update_product(auth_client):
    created = (await auth_client.post("/products/", json=PRODUCT_PAYLOAD)).json()
    res = await auth_client.patch(f"/products/{created['id']}", json={"price": 39.99})
    assert res.status_code == 200
    assert res.json()["price"] == 39.99


@pytest.mark.asyncio
async def test_delete_product(auth_client):
    created = (await auth_client.post("/products/", json=PRODUCT_PAYLOAD)).json()
    res = await auth_client.delete(f"/products/{created['id']}")
    assert res.status_code == 204
    res2 = await auth_client.get(f"/products/{created['id']}")
    assert res2.status_code == 404


@pytest.mark.asyncio
async def test_invalid_category(auth_client):
    res = await auth_client.post("/products/", json={**PRODUCT_PAYLOAD, "category": "invalid"})
    assert res.status_code == 422


@pytest.mark.asyncio
async def test_negative_price(auth_client):
    res = await auth_client.post("/products/", json={**PRODUCT_PAYLOAD, "price": -5})
    assert res.status_code == 422
