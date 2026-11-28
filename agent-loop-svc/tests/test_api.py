from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def test_health() -> None:
    app = create_app(Settings(env="test"))
    with TestClient(app) as client:
        response = client.get("/healthz")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_run_with_mock_provider() -> None:
    app = create_app(Settings(env="test", llm_provider="mock"))
    with TestClient(app) as client:
        response = client.post("/v1/runs", json={"prompt": "Hello"})

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "completed"
    assert payload["output"] == "Mock agent: Hello"
    assert payload["steps"] == 1

