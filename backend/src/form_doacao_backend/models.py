from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


class Agendamento(Base):
    __tablename__ = "agendamentos"

    id: Mapped[int] = mapped_column(primary_key=True)
    nome_completo: Mapped[str] = mapped_column(String(255))
    cpf: Mapped[str] = mapped_column(String(11), unique=True, index=True)
    email_institucional: Mapped[str] = mapped_column(String(255))
    telefone: Mapped[str] = mapped_column(String(20))
    unidade_lotacao: Mapped[str] = mapped_column(String(255))
    local_unidade: Mapped[str] = mapped_column(String(255))
    ja_doou_sangue: Mapped[bool] = mapped_column(Boolean)
    horario: Mapped[str] = mapped_column(String(5), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
