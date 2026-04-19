def test_signup_validation(client):
    response = client.post(
        "/api/auth/signup",
        json={"name": "A", "email": "bad-email", "password": "123"},
    )
    assert response.status_code == 422
