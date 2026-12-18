
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, phone, address, items, total } = req.body || {};

  if (!name || !phone || !address ||
      !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Заполните все поля" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.ADMIN_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: "Server not configured" });
  }

  const text = [
    "🛍 НОВЫЙ ЗАКАЗ VELMONT STORE",
    "",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Адрес: ${address}`,
    "",
    "Товары:",
    ...items.map(item =>
      `${item.name || item.title || "Товар"} × ${item.quantity || 1}`
    ),
    "",
    `Сумма: ${total}`
  ].join("\n");

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      return res.status(502).json({ error: "Telegram delivery failed" });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: "Не удалось отправить заказ" });
  }
};
