from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..constants import HORARIOS_VALIDOS, TOTAL_VAGAS
from ..db import get_db
from ..security import create_admin_token, require_admin, verify_admin_credentials

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/login", response_model=schemas.AdminToken)
def login(dados: schemas.AdminLogin) -> schemas.AdminToken:
    if not verify_admin_credentials(dados.username, dados.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuário ou senha inválidos")
    return schemas.AdminToken(access_token=create_admin_token())


@router.get("/painel", response_model=schemas.PainelAdmin)
def painel(
    db: Session = Depends(get_db), _admin: str = Depends(require_admin)
) -> schemas.PainelAdmin:
    agendamentos = {a.horario: a for a in db.query(models.Agendamento).all()}

    vagas = [
        schemas.VagaAdmin(
            horario=horario,
            ocupado=horario in agendamentos,
            agendamento=agendamentos.get(horario),
        )
        for horario in HORARIOS_VALIDOS
    ]

    return schemas.PainelAdmin(
        total_vagas=TOTAL_VAGAS,
        vagas_ocupadas=len(agendamentos),
        vagas_livres=TOTAL_VAGAS - len(agendamentos),
        vagas=vagas,
    )
