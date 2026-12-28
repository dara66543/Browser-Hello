
require("dotenv").config();

const express = require("express");
const { Telegraf } = require("telegraf");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.BOT_TOKEN || !process.env.CHAT_ID) {
  console.error("BOT_TOKEN أو CHAT_ID غير موجود");
  process.exit(1);
}

const bot = new Telegraf(process.env.BOT_TOKEN);

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/test-log", async (req, res) => {
  try {
    const events = req.body?.events;

    if (
      !Array.isArray(events) ||
      events.length > 30 ||
      !events.every(
        item => typeof item === "string" && item.length <= 250
      )
    ) {
      return res.status(400).json({ ok: false });
    }

    await bot.telegram.sendMessage(
      process.env.CHAT_ID,
      "نتائج اختبار أذونات المتصفح:\n\n" + events.join("\n")
    );

    res.json({ ok: true });
  } catch (error) {
    console.error("Telegram error:", error.message);
    res.status(502).json({ ok: false });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
