from fastapi.testclient import TestClient

from form_doacao_backend.config import settings


def test_login_com_credenciais_invalidas(client: TestClient) -> None:
    response = client.post("/admin/login", json={"username": "admin", "password": "errada"})
    assert response.status_code == 401


def test_login_com_sucesso_e_acesso_ao_painel(client: TestClient) -> None:
    login = client.post(
        "/admin/login",
        json={"username": settings.admin_username, "password": settings.admin_password},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    painel = client.get("/admin/painel", headers={"Authorization": f"Bearer {token}"})
    assert painel.status_code == 200
    body = painel.json()
    assert body["total_vagas"] == 120
    assert len(body["vagas"]) == 120


def test_painel_sem_token_retorna_401(client: TestClient) -> None:
    response = client.get("/admin/painel")
    assert response.status_code == 401
