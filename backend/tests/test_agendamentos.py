from fastapi.testclient import TestClient

from form_doacao_backend.constants import HORARIOS_VALIDOS, TOTAL_VAGAS

CPF_VALIDO = "529.982.247-25"
OUTRO_CPF_VALIDO = "111.444.777-35"


def agendamento_payload(**overrides: object) -> dict:
    payload = {
        "nome_completo": "Maria da Silva",
        "cpf": CPF_VALIDO,
        "email_institucional": "maria.silva@go.gov.br",
        "telefone": "62999999999",
        "unidade_lotacao": "Secretaria de Fazenda",
        "local_unidade": "Palácio Pedro Ludovico Teixeira",
        "ja_doou_sangue": False,
        "horario": HORARIOS_VALIDOS[0],
    }
    payload.update(overrides)
    return payload


def test_gera_120_horarios_de_08h00_a_15h56() -> None:
    assert len(HORARIOS_VALIDOS) == TOTAL_VAGAS == 120
    assert HORARIOS_VALIDOS[0] == "08:00"
    assert HORARIOS_VALIDOS[-1] == "15:56"


def test_listar_horarios_todos_disponiveis_inicialmente(client: TestClient) -> None:
    response = client.get("/agendamentos/horarios")
    assert response.status_code == 200
    horarios = response.json()
    assert len(horarios) == 120
    assert all(h["disponivel"] for h in horarios)


def test_criar_agendamento_com_sucesso(client: TestClient) -> None:
    response = client.post("/agendamentos", json=agendamento_payload())
    assert response.status_code == 201
    body = response.json()
    assert body["cpf"] == "52998224725"
    assert body["horario"] == HORARIOS_VALIDOS[0]

    horarios = client.get("/agendamentos/horarios").json()
    ocupado = next(h for h in horarios if h["horario"] == HORARIOS_VALIDOS[0])
    assert ocupado["disponivel"] is False


def test_rejeita_cpf_invalido(client: TestClient) -> None:
    response = client.post("/agendamentos", json=agendamento_payload(cpf="111.111.111-11"))
    assert response.status_code == 422


def test_rejeita_horario_ja_ocupado(client: TestClient) -> None:
    client.post("/agendamentos", json=agendamento_payload(horario=HORARIOS_VALIDOS[1]))
    response = client.post(
        "/agendamentos",
        json=agendamento_payload(cpf=OUTRO_CPF_VALIDO, horario=HORARIOS_VALIDOS[1]),
    )
    assert response.status_code == 409


def test_rejeita_cpf_duplicado_em_horario_diferente(client: TestClient) -> None:
    client.post("/agendamentos", json=agendamento_payload(horario=HORARIOS_VALIDOS[2]))
    response = client.post("/agendamentos", json=agendamento_payload(horario=HORARIOS_VALIDOS[3]))
    assert response.status_code == 409


def test_cancelar_libera_horario(client: TestClient) -> None:
    client.post("/agendamentos", json=agendamento_payload(horario=HORARIOS_VALIDOS[4]))
    cancelar = client.post(
        "/agendamentos/cancelar", json={"cpf": CPF_VALIDO, "horario": HORARIOS_VALIDOS[4]}
    )
    assert cancelar.status_code == 204

    horarios = client.get("/agendamentos/horarios").json()
    liberado = next(h for h in horarios if h["horario"] == HORARIOS_VALIDOS[4])
    assert liberado["disponivel"] is True


def test_cancelar_sem_agendamento_retorna_404(client: TestClient) -> None:
    response = client.post(
        "/agendamentos/cancelar", json={"cpf": CPF_VALIDO, "horario": HORARIOS_VALIDOS[5]}
    )
    assert response.status_code == 404
