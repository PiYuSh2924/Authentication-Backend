# Authentication-Backend

Node.js / Express / MongoDB backend with JWT authentication, role-based access (user/admin) and image/video uploads to Cloudinary.

## Setup

```bash
npm install
cp .env.example .env   # fill in the values
npm run dev            # or: npm start
npm test
```

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create a user |
| POST | `/api/auth/login` | – | Returns a 15-minute JWT access token |
| GET | `/api/home/welcome` | Bearer token | Current user info |
| `*` | `/api/admin/*` | Bearer token, admin role | Admin routes |
| `*` | `/api/image/*`, `/api/video/*` | Bearer token | Uploads (Cloudinary) |
