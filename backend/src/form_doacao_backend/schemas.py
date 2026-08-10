from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

from .constants import HORARIOS_VALIDOS, LOCAIS_UNIDADE
from .cpf import is_valid_cpf, only_digits


class AgendamentoCreate(BaseModel):
    nome_completo: str
    cpf: str
    email_institucional: EmailStr
    telefone: str
    unidade_lotacao: str
    local_unidade: str
    ja_doou_sangue: bool
    horario: str

    @field_validator("nome_completo")
    @classmethod
    def validar_nome(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 3 or " " not in value:
            raise ValueError("Informe o nome completo")
        return value

    @field_validator("cpf")
    @classmethod
    def validar_cpf(cls, value: str) -> str:
        if not is_valid_cpf(value):
            raise ValueError("CPF inválido")
        return only_digits(value)

    @field_validator("email_institucional")
    @classmethod
    def validar_email(cls, value: EmailStr) -> EmailStr:
        if not str(value).lower().endswith("@goias.gov.br"):
            raise ValueError("E-mail inválido (não institucional)")
        
        return value

    @field_validator("telefone")
    @classmethod
    def validar_telefone(cls, value: str) -> str:
        digits = only_digits(value)
        if len(digits) < 10 or len(digits) > 11:
            raise ValueError("Telefone inválido")
        return digits

    @field_validator("unidade_lotacao")
    @classmethod
    def validar_unidade_lotacao(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Informe a unidade de lotação")
        return value

    @field_validator("local_unidade")
    @classmethod
    def validar_local_unidade(cls, value: str) -> str:
        if value not in LOCAIS_UNIDADE:
            raise ValueError("Local da unidade inválido")
        return value

    @field_validator("horario")
    @classmethod
    def validar_horario(cls, value: str) -> str:
        if value not in HORARIOS_VALIDOS:
            raise ValueError("Horário inválido")
        return value


class AgendamentoRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome_completo: str
    cpf: str
    email_institucional: str
    telefone: str
    unidade_lotacao: str
    local_unidade: str
    ja_doou_sangue: bool
    horario: str
    created_at: datetime


class AgendamentoCancelar(BaseModel):
    cpf: str
    horario: str

    @field_validator("cpf")
    @classmethod
    def validar_cpf(cls, value: str) -> str:
        return only_digits(value)


class HorarioDisponibilidade(BaseModel):
    horario: str
    disponivel: bool


class AdminLogin(BaseModel):
    username: str
    password: str


class AdminToken(BaseModel):
    access_token: str
    token_type: str = "bearer"


class VagaAdmin(BaseModel):
    horario: str
    ocupado: bool
    agendamento: AgendamentoRead | None = None


class PainelAdmin(BaseModel):
    total_vagas: int
    vagas_ocupadas: int
    vagas_livres: int
    vagas: list[VagaAdmin]
