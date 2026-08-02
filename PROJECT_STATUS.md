# Project Status

## Verification completed

- Backend health check passed on `http://localhost:3000/health`
- User registration flow verified via `POST /users/register`
- User fetch verified via `GET /users/:telegramId`
- Wallet fetch verified via `GET /wallet/:telegramId`
- Transactions fetch verified via `GET /wallet/:telegramId/transactions`
- Task listing verified via `GET /tasks`
- Admin login verified via `POST /admin/login`
- Admin stats verified via `GET /admin/stats`
- Mini-app production build verified with `npm --prefix src/mini-app run build`
- Admin dashboard production build verified with `npm --prefix admin run build`
- Telegram bot process startup verified from project root with `npm run dev`

## Notes

- The backend is running on port `3000`.
- The Telegram bot uses `BOT_TOKEN` from the root `.env` and defaults backend API access to `http://localhost:3000`.
- The admin dashboard and mini-app are both build-ready.
- A seeded admin user exists: `release_admin / ReleaseAdmin123!`
