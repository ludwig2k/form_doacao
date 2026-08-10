import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from .config import settings

def enviar_email(destiny_email):

    sender_email = settings.email_id
    receiver_email = destiny_email
    password = settings.email_password
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = receiver_email
    msg["Subject"] = "Confirmação de agendamento para doação de sangue"

    msg.attach(MIMEText(
        "Agendamento confirmado!\n\n"
        "Consulte os requisitos básicos para a doação de sangue no link:\n"
        "https://www.hemocentro.org.br/principal.asp?edoc=conteudo&secaoid=422&subsecaoid=414&lstrod=0 \n\n"
        "Para mais informações, entre em contato com a GGDP pelo telefone (62) 3201-8715", 
        "plain"))

    try:
        with smtplib.SMTP("mail.goias.gov.br", 587) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(sender_email, password)
            #server.send_message(msg)
            server.sendmail(sender_email, receiver_email, msg.as_string())
        print("Email enviado")

    except Exception as e:
        print(f"Erro ao enviar email: {e}")
        