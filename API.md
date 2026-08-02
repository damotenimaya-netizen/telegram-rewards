# API Reference

## Health
- `GET /health`
- Response: `{ status: 'ok', database: 'connected' }`

## Users
- `POST /users/register`
  - Body: `{ telegramId: number, username: string, firstName: string, lastName?: string, referredBy?: string }`
  - Response: `{ user: { id, telegramId, username, firstName, lastName, referralCode, referredBy, createdAt, wallet } }`

- `POST /users/auth/telegram`
  - Body: `{ initData: string }`
  - Response: token / auth payload from Telegram init-data verification

- `GET /users`
  - Query params: `telegramId`, `username`
  - Requires `Authorization: Bearer <token>`
  - Response: array of serialized users

- `GET /users/:telegramId`
  - Response: serialized user

## Tasks
- `GET /tasks`
  - Response: array of tasks

- `GET /tasks/:id`
  - Response: task object

- `POST /tasks/:id/complete`
  - Body: `{ telegramId: string }`
  - Response: completion result

- `GET /tasks/user/:telegramId`
  - Response: user task completion history

## Wallet
- `GET /wallet/:telegramId`
  - Response: `{ coins, pending, withdrawn }`

- `GET /wallet/:telegramId/transactions`
  - Response: `{ transactions: [...] }`

## Withdrawals
- `POST /withdrawals/request`
  - Body: `{ telegramId: string, amount: number, method: string, address: string }`
  - Response: withdrawal request object

- `PATCH /withdrawals/:id/review`
  - Requires `Authorization: Bearer <token>`
  - Body: `{ status: 'APPROVED' | 'REJECTED', notes?: string }`
  - Response: updated withdrawal object

## Admin
- `POST /admin/login`
  - Body: `{ username: string, password: string }`
  - Response: `{ access_token: string }`

- `GET /admin/stats`
  - Requires `Authorization: Bearer <token>`
  - Response: admin dashboard stats summary

## Settings
- `GET /settings`
  - Requires `Authorization: Bearer <token>`
  - Response: list of settings

- `GET /settings/:key`
  - Requires `Authorization: Bearer <token>`
  - Response: setting object

- `PATCH /settings/:key`
  - Requires `Authorization: Bearer <token>`
  - Body: `{ value: string, description?: string }`
  - Response: updated setting object
