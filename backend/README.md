# QUBIX — Backend REST API

Standalone **Node.js + Express.js + MongoDB + Mongoose** backend for the QUBIX Portfolio & Admin Dashboard.

## Structure

```text
backend/
├── src/
│   ├── config/db.js
│   ├── models/Admin.js, Project.js, Inquiry.js
│   ├── middleware/auth.js, errorHandler.js, rateLimiter.js, upload.js
│   ├── validators/authValidator.js, projectValidator.js, inquiryValidator.js
│   ├── controllers/authController.js, projectController.js, inquiryController.js, uploadController.js
│   ├── routes/authRoutes.js, projectRoutes.js, contactRoutes.js, adminRoutes.js
│   ├── utils/fileCleanup.js, imageSignature.js, mailer.js
│   ├── scripts/seedAdmin.js
│   ├── app.js
│   └── server.js
├── uploads/
├── .env.example
└── package.json
```

## Setup

```bash
cd backend
cp .env.example .env   # Fill in MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed:admin     # Creates/updates the initial admin user
npm run dev            # Starts API at http://localhost:5000
```

## Storage Note

Uploaded images are stored locally inside `backend/uploads/` for development and persistent-disk servers. If deploying to a platform with an ephemeral filesystem (such as Render free tier or serverless functions), swap `uploadController.js` / `upload.js` to a persistent cloud image provider (e.g., Cloudinary or S3).

## Security

- Passwords hashed with `bcryptjs` (cost factor 12)
- JWT stored strictly in an HTTP-only cookie (`qubix_token`, never `localStorage`)
- Rate limiting on `/api/auth/login` and `/api/contact`
- Strict CORS origin allowlist via `FRONTEND_URL`
- Image uploads validated by extension, MIME header, size (`5 MB`), and **magic-byte file signature**
- Safe deletion checks MongoDB references across all projects before removing any local image file
- Optional SMTP notifications via Nodemailer (database persistence never depends on SMTP)
