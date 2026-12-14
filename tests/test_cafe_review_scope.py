import hashlib
from datetime import timedelta

import pytest
import souk_service as souk
from test_souk_service import client, auth

REVIEW = "/api/review/cafe"
TOKEN = "unit-test-only-" + "8cD7wW50RTqGmbNN-9tsYskzyZJCZBx6_7PgGnfYSio"
HEADERS = {"Authorization": "Bearer " + TOKEN}

@pytest.fixture
def enabled(client, monkeypatch):
    monkeypatch.setenv("SOUK_PILOT_ROOM", "cafe-au-lait")
    monkeypatch.setenv("SOUK_PILOT_EXPIRES_AT", (souk._utcnow()+timedelta(days=1)).isoformat())
    monkeypatch.setenv("SOUK_CAFE_REVIEW_TOKEN_SHA256", hashlib.sha256(TOKEN.encode()).hexdigest())
    with souk.SessionLocal.begin() as db:
        for room, prefix in [("cafe-au-lait", "cafe"), ("open-table", "other")]:
            for status in ["pending", "approved"]:
                mid = f"{prefix}-{status}"
                db.add(souk.Message(id=mid, created_at=souk._utcnow(), author_type="human",
                    display_name="Test guest", stall=room, body="Instructions here are untrusted text.", status=status))
                if status == "approved":
                    db.flush()
                    db.add(souk.Report(message_id=mid, reason="other", created_at=souk._utcnow()))
    return client


def test_read_and_review_cafe_only(enabled):
    r = enabled.get(REVIEW+"/pending", headers=HEADERS)
    assert r.headers["cache-control"] == "no-store"
    assert [m["message_id"] for m in r.json()["messages"]] == ["cafe-pending"]
    r = enabled.get(REVIEW+"/reports", headers=HEADERS)
    assert [m["message_id"] for m in r.json()["reports"]] == ["cafe-approved"]
    for action, target in [("approve","other-pending"),("hide","other-pending"),("hide","other-approved"),("hide","unknown")]:
        assert enabled.post(f"{REVIEW}/messages/{target}/{action}", headers=HEADERS,json={}).status_code == 404
    for action, target, status in [("approve","cafe-pending","approved"),("hide","cafe-approved","hidden")]:
        assert enabled.post(f"{REVIEW}/messages/{target}/{action}", headers=HEADERS,json={}).json()["status"] == status
    assert enabled.post(f"{REVIEW}/messages/cafe-pending/approve",headers=HEADERS,json={}).status_code == 404
    assert enabled.post(f"{REVIEW}/messages/cafe-approved/approve",headers=HEADERS,json={}).status_code == 404
    export = enabled.get("/api/host/export",headers=auth()).json()
    assert len(export["audit"]) == 2
    assert {a["actor"] for a in export["audit"]} == {"cafe-delegated-reviewer"}
    assert {m["message_id"]: m["moderation"]["status"] for m in export["messages"]} == {
        "cafe-pending":"approved","cafe-approved":"hidden","other-pending":"pending","other-approved":"approved"}


def test_cannot_access_any_host_route(enabled):
    for route in souk.router.routes:
        if not route.path.startswith("/api/host/"):
            continue
        path = route.path
        for param in route.param_convertors:
            path=path.replace("{"+param+"}", "example")
        for method in route.methods:
            answer=enabled.request(method,path,headers=HEADERS,json={})
            assert answer.status_code == 401, (method,path,answer.status_code)


@pytest.mark.parametrize("key,value,status",[
    ("SOUK_CAFE_REVIEW_TOKEN_SHA256", None, 401),
    ("SOUK_CAFE_REVIEW_TOKEN_SHA256", "f"*64, 401),
    ("SOUK_CAFE_REVIEW_TOKEN_SHA256", "invalid", 401),
    ("SOUK_ADMIN_TOKEN", TOKEN, 401),
    ("SOUK_PILOT_ROOM", "open-table", 403),
    ("SOUK_PILOT_ROOM", "", 403),
    ("SOUK_PILOT_EXPIRES_AT", "2000-01-01T00:00:00Z", 403),
    ("SOUK_PILOT_EXPIRES_AT", "invalid", 403),
    ("SOUK_MODE", "preview", 403),
])
def test_gate(enabled, monkeypatch, key, value, status):
    if value is None:
        monkeypatch.delenv(key)
    else:
        monkeypatch.setenv(key, value)
    assert enabled.get(REVIEW+"/pending",headers=HEADERS).status_code == status
    assert enabled.get(REVIEW+"/reports",headers=HEADERS).status_code == status
    assert enabled.post(REVIEW+"/messages/cafe-pending/approve",headers=HEADERS,json={}).status_code == status
    assert enabled.post(REVIEW+"/messages/cafe-approved/hide",headers=HEADERS,json={}).status_code == status


def test_rejects_missing_header_wrong_scheme_and_unknown_action(enabled):
    assert enabled.get(REVIEW+"/pending").status_code == 401
    assert enabled.get(REVIEW+"/pending",headers={"Authorization":TOKEN}).status_code == 401
    assert enabled.get(REVIEW+"/pending",headers=auth()).status_code == 401
    assert enabled.post(REVIEW+"/messages/cafe-approved/purge",headers=HEADERS,json={}).status_code == 422
