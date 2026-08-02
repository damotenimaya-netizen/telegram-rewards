# Damo Rewards Mini App

## Run the bot

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the bot:
   ```bash
   npm run dev
   ```

3. Open the Mini App at:
   - `http://localhost:3000`

## Project structure

- `src/bot.ts` — simplified Telegram bot with a single Mini App button.
- `src/server.ts` — simple static server for the Mini App.
- `src/mini-app/index.html` — Mini App UI.
- `src/mini-app/styles.css` — Mini App styling.

## Notes

- Use `BOT_TOKEN` in `.env`.
- The bot currently opens the local Mini App URL.
