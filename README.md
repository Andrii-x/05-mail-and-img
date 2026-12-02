# Mail and Image API

Express API for account registration, login sessions, password reset by email, notes, and user avatar uploads.

## Requirements

- Node.js 18.18 or newer
- MongoDB connection string
- Cloudinary account for avatar uploads
- Brevo SMTP credentials for password-reset email

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set the values described below.
3. Start the API with `npm run dev` or `npm start`.
4. Check `GET /health` to confirm that the server is responding.

The server connects to MongoDB before it starts listening. `MONGO_URL` and `JWT_SECRET` are required. Set `FRONTEND_DOMAIN` to the frontend origin that serves `/reset-password`.

For Brevo, use its SMTP relay hostname, port, login, and generated SMTP key for `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD`. `SMTP_FROM` must be a sender address verified in Brevo. Cloudinary values are available in the Cloudinary console. Never commit `.env` or put credentials in frontend code.

## API

- `POST /auth/register` accepts `{ "email", "password" }`, creates a session, and returns the user.
- `POST /auth/login` accepts `{ "email", "password" }`, replaces existing sessions, and returns the user with session cookies.
- `POST /auth/refresh` rotates the session cookies.
- `POST /auth/logout` revokes the current session and clears session cookies.
- `POST /auth/request-reset-email` accepts `{ "email" }` and sends a reset link when the account exists.
- `POST /auth/reset-password` accepts `{ "token", "password" }`.
- `/notes` provides authenticated list, read, create, update, and delete operations. Notes are private to their owner; list queries support `page`, `perPage`, `tag`, and `search`.
- `PATCH /users/me/avatar` requires `Authorization: Bearer <accessToken>` and a multipart form field named `avatar`. Image uploads are limited to 2 MB.

Unknown routes return 404. Request and server errors are returned as JSON with a `message` property.

## Render deployment

The included `render.yaml` defines the web service and its health check. In Render, create a Blueprint from this repository and provide the environment variables requested by the Blueprint. Set `FRONTEND_DOMAIN` to the deployed frontend origin, and make sure MongoDB, Brevo, and Cloudinary credentials are configured before testing their respective features.