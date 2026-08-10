from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..constants import HORARIOS_VALIDOS
from ..db import get_db
from ..email import enviar_email

router = APIRouter(prefix="/agendamentos", tags=["agendamentos"])


@router.get("/horarios", response_model=list[schemas.HorarioDisponibilidade])
def listar_horarios(db: Session = Depends(get_db)) -> list[schemas.HorarioDisponibilidade]:
    ocupados = {row[0] for row in db.query(models.Agendamento.horario).all()}
    return [
        schemas.HorarioDisponibilidade(horario=horario, disponivel=horario not in ocupados)
        for horario in HORARIOS_VALIDOS
    ]


@router.post("", response_model=schemas.AgendamentoRead, status_code=status.HTTP_201_CREATED)
def criar_agendamento(
    dados: schemas.AgendamentoCreate, db: Session = Depends(get_db)
) -> models.Agendamento:
    if db.query(models.Agendamento).filter_by(cpf=dados.cpf).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este CPF já possui um agendamento. Cancele o agendamento existente antes de criar outro.",
        )

    if db.query(models.Agendamento).filter_by(horario=dados.horario).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este horário acabou de ser preenchido por outra pessoa. Escolha outro horário.",
        )

    agendamento = models.Agendamento(**dados.model_dump())
    db.add(agendamento)
    db.commit()
    db.refresh(agendamento)
    enviar_email(dados.email_institucional)
    return agendamento


@router.post("/cancelar", status_code=status.HTTP_204_NO_CONTENT)
def cancelar_agendamento(dados: schemas.AgendamentoCancelar, db: Session = Depends(get_db)) -> None:
    agendamento = (
        db.query(models.Agendamento)
        .filter_by(cpf=dados.cpf, horario=dados.horario)
        .first()
    )
    if agendamento is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Nenhum agendamento encontrado com esse CPF e horário",
        )
    db.delete(agendamento)
    db.commit()
