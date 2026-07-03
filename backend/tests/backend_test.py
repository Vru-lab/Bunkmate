"""Backend tests for Bunkmate signup password rules, .edu verification, and login flow."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://roommate-matcher-1.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def _rand_email(domain="test.com"):
    return f"test_{uuid.uuid4().hex[:10]}@{domain}"


# --- Password validation ---
class TestPasswordRules:
    def test_short_password_rejected(self, session):
        r = session.post(f"{API}/auth/signup", json={
            "name": "T", "email": _rand_email(), "password": "Ab1@", "university": "MIT"
        })
        assert r.status_code == 400
        assert "at least 6" in r.json().get("detail", "").lower()

    def test_no_letter_rejected(self, session):
        r = session.post(f"{API}/auth/signup", json={
            "name": "T", "email": _rand_email(), "password": "123456@", "university": "MIT"
        })
        assert r.status_code == 400
        assert "letter" in r.json().get("detail", "").lower()

    def test_no_number_rejected(self, session):
        r = session.post(f"{API}/auth/signup", json={
            "name": "T", "email": _rand_email(), "password": "Abcdef@", "university": "MIT"
        })
        assert r.status_code == 400
        assert "number" in r.json().get("detail", "").lower()

    def test_no_special_rejected(self, session):
        r = session.post(f"{API}/auth/signup", json={
            "name": "T", "email": _rand_email(), "password": "Abcdef1", "university": "MIT"
        })
        assert r.status_code == 400
        assert "special" in r.json().get("detail", "").lower()


# --- Signup with verification statuses ---
class TestSignupVerification:
    def test_non_edu_email_unverified(self, session):
        email = _rand_email("test.com")
        r = session.post(f"{API}/auth/signup", json={
            "name": "Non Edu User", "email": email, "password": "Ab1@ok", "university": "MIT"
        })
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data
        u = data["user"]
        assert u["email"] == email
        assert u["verification_status"] == "unverified"
        assert u["is_student_verified"] is False

    def test_edu_email_verified(self, session):
        email = _rand_email("school.edu")
        r = session.post(f"{API}/auth/signup", json={
            "name": "Edu User", "email": email, "password": "Ab1@ok", "university": "MIT"
        })
        assert r.status_code == 200, r.text
        u = r.json()["user"]
        assert u["verification_status"] == "verified"
        assert u["is_student_verified"] is True

    def test_duplicate_signup_rejected(self, session):
        email = _rand_email("test.com")
        p = {"name": "Dup", "email": email, "password": "Ab1@ok", "university": "MIT"}
        r1 = session.post(f"{API}/auth/signup", json=p)
        assert r1.status_code == 200
        r2 = session.post(f"{API}/auth/signup", json=p)
        assert r2.status_code == 400
        assert "already exists" in r2.json().get("detail", "").lower()


# --- Login (demo account) ---
class TestLogin:
    def test_demo_login_success(self, session):
        r = session.post(f"{API}/auth/login", json={
            "email": "demo@northeastern.edu", "password": "Demo2026!"
        })
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data
        assert data["user"]["email"] == "demo@northeastern.edu"

    def test_admin_login_success(self, session):
        r = session.post(f"{API}/auth/login", json={
            "email": "admin@roamly.com", "password": "Roamly2026!"
        })
        assert r.status_code == 200, r.text
        assert r.json()["user"].get("is_admin") is True

    def test_bad_password_rejected(self, session):
        r = session.post(f"{API}/auth/login", json={
            "email": "demo@northeastern.edu", "password": "wrongpass!1"
        })
        assert r.status_code == 401


# --- Verification request flow (unverified user upgrading to pending) ---
class TestVerificationRequest:
    def test_request_verification_updates_status(self, session):
        email = _rand_email("test.com")
        r = session.post(f"{API}/auth/signup", json={
            "name": "Req Ver", "email": email, "password": "Ab1@ok", "university": "MIT"
        })
        assert r.status_code == 200
        token = r.json()["token"]

        rv = session.post(f"{API}/auth/request-verification", headers={"Authorization": f"Bearer {token}"})
        assert rv.status_code == 200

        me = session.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me.status_code == 200
        assert me.json()["verification_status"] == "pending"


# --- Listings endpoint sanity ---
class TestBrowse:
    def test_listings_public(self, session):
        r = session.get(f"{API}/listings")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
