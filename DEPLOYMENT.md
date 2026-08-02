# Deployment Guide

## Services

1. `backend` (NestJS)
2. `src/mini-app` (Next.js Mini App)
3. `admin` (Vite React admin dashboard)
4. `src/bot.ts` (Telegram bot)

## Required environment variables

### Backend
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret
- `TELEGRAM_BOT_TOKEN` - Bot token from Telegram BotFather
- `CORS_ALLOWED_ORIGINS` - Comma-separated allowed origins, e.g. `http://localhost:3000,http://localhost:5173`

### Telegram bot
- `BOT_TOKEN` - Bot token for the runtime bot process
- `BACKEND_URL` (optional) - Backend API URL, defaults to `http://localhost:3000`

## Local startup order

1. Start the backend in `backend/`:
   - `npm install`
   - `npm run start:dev`

2. Confirm backend is live on `http://localhost:3000`
   - `GET http://localhost:3000/health`

3. Start the mini-app frontend in `src/mini-app/`:
   - `npm install`
   - `npm run dev`

4. Start the admin dashboard in `admin/`:
   - `npm install`
   - `npm run dev`

5. Start the Telegram bot from the project root:
   - `npm install`
   - `npm run dev`

## Production notes

- The backend requires environment variables at runtime and will fail startup if any are missing.
- The admin dashboard currently uses a hard-coded API base of `http://localhost:3000`.
- The mini-app uses `NEXT_PUBLIC_API_BASE` if provided; otherwise it falls back to `http://localhost:3000`.
- For production, ensure all origins and protocols are configured correctly in `CORS_ALLOWED_ORIGINS` and the bot web app payload.

## Admin access

A seeded admin user exists for release verification:
- username: `release_admin`
- password: `ReleaseAdmin123!`

> Do not use the seed password in production. Replace it with a secure password and rotate secrets before deployment.
