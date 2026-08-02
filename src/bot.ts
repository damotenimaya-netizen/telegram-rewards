import { Telegraf } from "telegraf";
import dotenv from "dotenv";

dotenv.config();

const token = process.env.BOT_TOKEN;
const apiUrl = process.env.BACKEND_URL ?? "http://localhost:3000";
const webAppUrl = process.env.WEB_APP_URL ?? apiUrl;

if (!token) {
  throw new Error("BOT_TOKEN is missing in .env");
}

const bot = new Telegraf(token);

bot.start(async (ctx) => {
  const payload = {
    telegramId: ctx.from.id,
    username: ctx.from.username,
    firstName: ctx.from.first_name,
    lastName: ctx.from.last_name,
  };

  try {
    const response = await fetch(`${apiUrl}/users/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Registration failed:", errorText);
      await ctx.reply("⚠️ Could not register you right now. Please try again later.");
      return;
    }

    const { user } = await response.json();
    await ctx.reply(`🎉 Welcome ${user.firstName}! Your account is ready.`);
  } catch (error) {
    console.error("Bot registration error:", error);
    await ctx.reply("⚠️ Could not connect to the backend. Please try again later.");
  }

  await ctx.reply(
    `Tap below to open the Mini App.`,
    {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "🚀 Open Damo Rewards",
              web_app: {
                url: webAppUrl,
              }
            }
          ]
        ]
      }
    }
  );
});

bot.launch();

console.log("✅ Damo Rewards Bot is running!");
