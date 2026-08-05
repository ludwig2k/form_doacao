from datetime import datetime, timedelta

LOCAIS_UNIDADE = [
    "Palácio Pedro Ludovico Teixeira",
    "Escola de Governo",
    "Anexo Universitário",
    "Escola José Carlos de Almeida",
    "Diretoria Executiva de Saúde e Segurança do Servidor",
    "Vila Yate",
    "Palácio de Prata",
]

HORARIO_INICIO = "08:00"
INTERVALO_MINUTOS = 4
TOTAL_VAGAS = 120


def gerar_horarios() -> list[str]:
    inicio = datetime.strptime(HORARIO_INICIO, "%H:%M")
    return [
        (inicio + timedelta(minutes=INTERVALO_MINUTOS * i)).strftime("%H:%M")
        for i in range(TOTAL_VAGAS)
    ]


HORARIOS_VALIDOS = gerar_horarios()
