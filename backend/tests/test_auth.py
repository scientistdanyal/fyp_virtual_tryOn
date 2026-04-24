import pytest


@pytest.mark.asyncio
async def test_signup_success(client):
    res = await client.post("/auth/signup", json={
        "name": "Ayla Reyes",
        "email": "ayla@example.com",
        "password": "secure123",
    })
    assert res.status_code == 201
    data = res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "ayla@example.com"
    assert data["user"]["name"] == "Ayla Reyes"


@pytest.mark.asyncio
async def test_signup_duplicate_email(client):
    payload = {"name": "User", "email": "dup@example.com", "password": "pass123"}
    await client.post("/auth/signup", json=payload)
    res = await client.post("/auth/signup", json=payload)
    assert res.status_code == 409
    assert "already registered" in res.json()["detail"]


@pytest.mark.asyncio
async def test_signup_short_password(client):
    res = await client.post("/auth/signup", json={
        "name": "User",
        "email": "x@example.com",
        "password": "123",
    })
    assert res.status_code == 422


@pytest.mark.asyncio
async def test_signup_invalid_email(client):
    res = await client.post("/auth/signup", json={
        "name": "User",
        "email": "not-an-email",
        "password": "password123",
    })
    assert res.status_code == 422


@pytest.mark.asyncio
async def test_login_success(client):
    await client.post("/auth/signup", json={
        "name": "Login User",
        "email": "login@example.com",
        "password": "mypassword",
    })
    res = await client.post("/auth/login", json={
        "email": "login@example.com",
        "password": "mypassword",
    })
    assert res.status_code == 200
    assert "access_token" in res.json()


@pytest.mark.asyncio
async def test_login_wrong_password(client):
    await client.post("/auth/signup", json={
        "name": "User",
        "email": "wp@example.com",
        "password": "correct",
    })
    res = await client.post("/auth/login", json={
        "email": "wp@example.com",
        "password": "wrong",
    })
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_login_nonexistent_user(client):
    res = await client.post("/auth/login", json={
        "email": "ghost@example.com",
        "password": "anything",
    })
    assert res.status_code == 401
