import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["DATA_DIR"] = "./test-data"
os.environ["UPLOAD_DIR"] = "./test-data/uploads"
os.environ["INDEX_DIR"] = "./test-data/indexes"
os.environ["SECRET_KEY"] = "test-secret"

from app.main import create_app
from app.db.session import Base, engine


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)
    Path("test.db").unlink(missing_ok=True)


@pytest.fixture()
def client():
    app = create_app()
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def auth_headers(client: TestClient):
    response = client.post(
        "/api/auth/signup",
        json={"name": "Test User", "email": "test@example.com", "password": "password123"},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
