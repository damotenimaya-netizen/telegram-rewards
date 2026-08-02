import { Telegraf } from "telegraf";
import dotenv from "dotenv";

dotenv.config();

const token = process.env.BOT_TOKEN;

if (!token) {
  throw new Error("BOT_TOKEN is missing in .env");
}

const bot = new Telegraf(token);

bot.start((ctx) => {
  ctx.reply(
    `🎉 Welcome ${ctx.from.first_name}!\n\nWelcome to Damo Rewards.\n\nChoose an option below:`,
    {
      reply_markup: {
        keyboard: [
          ["📋 Tasks", "👛 Wallet"],
          ["👥 Referrals", "💸 Withdraw"],
          ["ℹ️ Help"]
        ],
        resize_keyboard: true
      }
    }
  );
});

bot.launch();

console.log("✅ Damo Rewards Bot is running!");
