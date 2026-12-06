from fastapi.testclient import TestClient
from server import app

def test_revival_and_assets_keep_read_only_policy():
    with TestClient(app) as client:
        page = client.get("/revival/")
        assert page.status_code == 200
        assert "Find a room" in page.text
        assert "Public posting stays closed" in page.text
        assert "form-action 'none'" in page.headers["content-security-policy"]
        assert client.get("/revival/souk-revival.css").status_code == 200
        assert client.get("/revival/souk-revival.js").status_code == 200
        assert client.get("/health").json()["writing"] == "off"
        assert client.get("/v1/posts").json()["readOnly"] is True
        assert client.post("/v1/posts", json={}).status_code == 403


def test_beta_reporting_is_not_available_in_preview():
    with TestClient(app) as client:
        assert client.post("/api/messages/sample/report", json={"reason":"spam"}).status_code == 403


def test_host_shell_does_not_expose_moderator_data_or_key():
    with TestClient(app) as client:
        page=client.get("/host")
        assert page.status_code == 200
        assert page.headers["cache-control"] == "no-store"
        assert "type=\"password\"" in page.text
        assert client.get("/host.js").status_code == 200
        assert client.get("/api/host/pending").status_code == 401
        assert client.get("/api/host/reports").status_code == 401
