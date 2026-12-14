import os
import resend

RESEND_API_KEY = os.getenv("RESEND_API_KEY")
RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL", "Pal Jale <onboarding@resend.dev>")
if not RESEND_API_KEY:
    raise RuntimeError(
        "RESEND_API_KEY no está configurada. Crea una cuenta gratis en https://resend.com, "
        "genera una API key en Dashboard > API Keys, y agrégala en las variables de entorno del servicio."
    )

resend.api_key = RESEND_API_KEY


def send_password_reset_email(to_email: str, reset_link: str) -> None:
    resend.Emails.send({
        "from": RESEND_FROM_EMAIL,
        "to": [to_email],
        "subject": "Restablece tu contraseña — Pal Jale",
        "html": f"""
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1c1917;">
              <h2 style="color:#C2410C; margin-bottom: 4px;">Pal Jale</h2>
              <p>Recibimos una solicitud para restablecer tu contraseña.</p>
              <p style="margin: 24px 0;">
                <a href="{reset_link}" style="background:#C2410C; color:#fff; padding:12px 24px; border-radius:8px; text-decoration:none; display:inline-block; font-weight:bold;">
                  Restablecer contraseña
                </a>
              </p>
              <p style="color:#6f6a61; font-size: 13px;">Si tú no solicitaste esto, puedes ignorar este correo. El enlace expira en 1 hora.</p>
            </div>
        """,
    })
