import json
import os
import smtplib
import ssl
import urllib.parse
import urllib.request
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent

def load_env(env_path):
    if not env_path.exists():
        return

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value

load_env(BASE_DIR / ".env")

PORT = int(os.environ.get("PORT", "3000"))
SITE_ORIGIN = os.environ.get("SITE_ORIGIN", "https://treeboxfree.online")
EMAIL_TO = os.environ.get("EMAIL_TO", "irinavantukh@mail.ru")


class LeadHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.end_headers()

    def do_GET(self):
        if self.path == "/health":
            self.send_json(200, {"ok": True})
            return
        self.send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self):
        if self.path != "/api/lead":
            self.send_json(404, {"ok": False, "error": "Not found"})
            return

        try:
            payload = self.read_json()
            validation_error = validate_lead(payload)
            if validation_error:
                self.send_json(400, {"ok": False, "error": validation_error})
                return

            message = format_lead_message(payload)
            telegram_result = send_telegram(message)
            email_result = send_email(message)

            if not telegram_result.get("ok") and not email_result.get("ok"):
                self.send_json(502, {
                    "ok": False,
                    "error": "Lead was not delivered",
                    "delivery": {
                        "telegram": telegram_result,
                        "email": email_result,
                    },
                })
                return

            self.send_json(200, {
                "ok": True,
                "delivery": {
                    "telegram": telegram_result,
                    "email": email_result,
                },
            })
        except Exception as error:
            print(f"Lead handler error: {error}")
            self.send_json(500, {"ok": False, "error": "Internal server error"})

    def read_json(self):
        content_length = int(self.headers.get("Content-Length", "0"))
        if content_length > 128 * 1024:
            raise ValueError("Request body is too large")
        raw_body = self.rfile.read(content_length).decode("utf-8")
        return json.loads(raw_body or "{}")

    def send_json(self, status_code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", SITE_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Vary", "Origin")

    def log_message(self, format, *args):
        print("%s - - [%s] %s" % (self.address_string(), self.log_date_time_string(), format % args))




def validate_lead(payload):
    if not isinstance(payload, dict):
        return "Empty payload"
    if not string_value(payload.get("name")):
        return "Name is required"
    if not any(string_value(payload.get(key)) for key in ("phone", "email", "telegram")):
        return "At least one contact method is required"
    if not payload.get("consent"):
        return "Consent is required"
    return ""


def string_value(value):
    return isinstance(value, str) and bool(value.strip())


def clean(value):
    if value is None or value == "":
        return "не указано"
    return str(value).replace("<", "").replace(">", "")


def format_lead_message(payload):
    result = payload.get("quizResult") or payload.get("result") or {}
    content = result.get("content") or {}
    answers = result.get("answers") or {}
    risks = result.get("risks") or {}

    risks_text = ", ".join(f"{key}: {value}" for key, value in risks.items()) or "нет данных"
    answers_lines = []
    for key, value in answers.items():
        if isinstance(value, list):
            formatted = ", ".join(str(item) for item in value)
        else:
            formatted = str(value or "")
        answers_lines.append(f"{key}: {formatted or 'нет ответа'}")

    return "\n".join([
        "Новая заявка с сайта «Финансовая аналитика + ИИ»",
        "",
        f"Имя: {clean(payload.get('name'))}",
        f"Телефон: {clean(payload.get('phone'))}",
        f"Email: {clean(payload.get('email'))}",
        f"Telegram: {clean(payload.get('telegram'))}",
        f"Комментарий: {clean(payload.get('comment'))}",
        "",
        f"Индекс финансовой прозрачности: {result.get('score', 'нет данных')}",
        f"Рекомендованный пакет: {content.get('packageTitle', 'нет данных')}",
        f"Главная зона риска: {content.get('title', 'нет данных')}",
        f"Интерес к ИИ-аналитике: {'да' if result.get('aiRelevant') else 'нет/не определено'}",
        f"Счетчики рисков: {risks_text}",
        "",
        "Ответы квиза:",
        "\n".join(answers_lines) or "нет данных",
        "",
        f"Дата и время: {payload.get('createdAt', 'нет данных')}",
        f"Источник: {payload.get('source', 'treeboxfree.online')}",
    ])


def send_telegram(message):
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "")
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "")
    if not token or not chat_id or token.startswith("put_") or chat_id.startswith("put_"):
        return {"ok": False, "skipped": True, "reason": "Telegram env is not configured"}

    data = urllib.parse.urlencode({
        "chat_id": chat_id,
        "text": message,
        "disable_web_page_preview": "true",
    }).encode("utf-8")
    request = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/sendMessage",
        data=data,
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            if response.status < 200 or response.status >= 300:
                return {"ok": False, "status": response.status}
        return {"ok": True}
    except Exception as error:
        return {"ok": False, "error": str(error)}


def send_email(message):
    smtp_host = os.environ.get("SMTP_HOST", "")
    smtp_user = os.environ.get("SMTP_USER", "")
    smtp_pass = os.environ.get("SMTP_PASS", "")
    smtp_from = os.environ.get("SMTP_FROM", smtp_user)
    if not smtp_host or not smtp_user or not smtp_pass or not smtp_from:
        return {"ok": False, "skipped": True, "reason": "SMTP env is not configured"}

    email = EmailMessage()
    email["From"] = smtp_from
    email["To"] = EMAIL_TO
    email["Subject"] = "Новая заявка с сайта Финансовая аналитика + ИИ"
    email.set_content(message)

    smtp_port = int(os.environ.get("SMTP_PORT", "465"))
    smtp_secure = os.environ.get("SMTP_SECURE", "true").lower() == "true"

    try:
        if smtp_secure:
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=15) as server:
                server.login(smtp_user, smtp_pass)
                server.send_message(email)
        else:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
                server.starttls(context=ssl.create_default_context())
                server.login(smtp_user, smtp_pass)
                server.send_message(email)
        return {"ok": True}
    except Exception as error:
        return {"ok": False, "error": str(error)}


if __name__ == "__main__":
    httpd = HTTPServer(("127.0.0.1", PORT), LeadHandler)
    print(f"Lead backend listening on http://127.0.0.1:{PORT}")
    httpd.serve_forever()
