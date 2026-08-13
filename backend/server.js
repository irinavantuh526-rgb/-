const http = require("http");
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, ".env");
loadEnv(envPath);

const PORT = Number(process.env.PORT || 3000);
const SITE_ORIGIN = process.env.SITE_ORIGIN || "https://treeboxfree.online";
const EMAIL_TO = process.env.EMAIL_TO || "irinavantukh@mail.ru";

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    sendCors(res, 204);
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/lead") {
    sendJson(res, 404, { ok: false, error: "Not found" });
    return;
  }

  try {
    const payload = await readJson(req);
    const validationError = validateLead(payload);
    if (validationError) {
      sendJson(res, 400, { ok: false, error: validationError });
      return;
    }

    const message = formatLeadMessage(payload);
    const delivery = {
      telegram: await sendTelegram(message),
      email: await sendEmail(message)
    };

    if (!delivery.telegram.ok && !delivery.email.ok) {
      sendJson(res, 502, {
        ok: false,
        error: "Lead was not delivered",
        delivery
      });
      return;
    }

    sendJson(res, 200, { ok: true, delivery });
  } catch (error) {
    console.error("Lead handler error:", error);
    sendJson(res, 500, { ok: false, error: "Internal server error" });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Lead backend listening on http://127.0.0.1:${PORT}`);
});

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;
    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function sendCors(res, statusCode) {
  res.writeHead(statusCode, {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  });
  res.end();
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Vary": "Origin"
  });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 128 * 1024) {
        reject(new Error("Request body is too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch (error) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function validateLead(payload) {
  if (!payload || typeof payload !== "object") return "Empty payload";
  if (!stringValue(payload.name)) return "Name is required";
  if (!stringValue(payload.phone) && !stringValue(payload.email) && !stringValue(payload.telegram)) {
    return "At least one contact method is required";
  }
  if (!payload.consent) return "Consent is required";
  return "";
}

function stringValue(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function formatLeadMessage(payload) {
  const result = payload.quizResult || payload.result || {};
  const content = result.content || {};
  const answers = result.answers || {};
  const riskEntries = result.risks
    ? Object.entries(result.risks).map(([key, value]) => `${key}: ${value}`).join(", ")
    : "нет данных";

  const answersText = Object.entries(answers)
    .map(([key, value]) => {
      const formatted = Array.isArray(value) ? value.join(", ") : value;
      return `${key}: ${formatted || "нет ответа"}`;
    })
    .join("\n");

  return [
    "Новая заявка с сайта «Финансовая аналитика + ИИ»",
    "",
    `Имя: ${safe(payload.name)}`,
    `Телефон: ${safe(payload.phone)}`,
    `Email: ${safe(payload.email)}`,
    `Telegram: ${safe(payload.telegram)}`,
    `Комментарий: ${safe(payload.comment)}`,
    "",
    `Индекс финансовой прозрачности: ${result.score ?? "нет данных"}`,
    `Рекомендованный пакет: ${content.packageTitle || "нет данных"}`,
    `Главная зона риска: ${content.title || "нет данных"}`,
    `Интерес к ИИ-аналитике: ${result.aiRelevant ? "да" : "нет/не определено"}`,
    `Счетчики рисков: ${riskEntries}`,
    "",
    "Ответы квиза:",
    answersText || "нет данных",
    "",
    `Дата и время: ${payload.createdAt || new Date().toISOString()}`,
    `Источник: ${payload.source || "treeboxfree.online"}`
  ].join("\n");
}

function safe(value) {
  if (value === null || value === undefined || value === "") return "не указано";
  return String(value).replace(/[<>]/g, "");
}

async function sendTelegram(message) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId || token.includes("put_") || chatId.includes("put_")) {
    return { ok: false, skipped: true, reason: "Telegram env is not configured" };
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      disable_web_page_preview: true
    })
  });

  if (!response.ok) {
    const text = await response.text();
    return { ok: false, status: response.status, error: text };
  }

  return { ok: true };
}

async function sendEmail(message) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM || smtpUser;

  if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom) {
    return { ok: false, skipped: true, reason: "SMTP env is not configured" };
  }

  let nodemailer;
  try {
    nodemailer = require("nodemailer");
  } catch (error) {
    return { ok: false, error: "nodemailer is not installed" };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });

  await transporter.sendMail({
    from: smtpFrom,
    to: EMAIL_TO,
    subject: "Новая заявка с сайта Финансовая аналитика + ИИ",
    text: message
  });

  return { ok: true };
}
