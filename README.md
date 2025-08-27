# Fastify Auth + Role-Based System

Complete JWT authentication system with role-based access control, email verification, and password reset.

## Features

- JWT access tokens (15min) + refresh tokens (7 days)
- Email verification on registration
- Password reset flow
- Role-based access (Admin/User)
- Rate limiting (100 requests/minute)
- Secure password hashing with bcrypt

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp src/.env.example src/.env
```

3. Update `.env` with your values:
- `JWT_SECRET`: Strong secret key
- `MONGODB_URI`: MongoDB connection string
- `EMAIL_USER/EMAIL_PASS`: Gmail credentials for email sending

4. Start server:
```bash
node src/app.js
```

## API Endpoints

### Auth Routes (`/api/v1/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `POST /refresh` - Refresh access token
- `GET /verify/:token` - Verify email
- `POST /forgot-password` - Request password reset
- `POST /reset-password/:token` - Reset password
- `POST /logout` - Logout (requires auth)

### User Routes (`/api/v1/users`)
- `GET /` - Get all users (admin only)
- `GET /profile` - Get current user profile
- `GET /:id` - Get user by ID (admin only)
- `PUT /:id` - Update user (own profile or admin)
- `DELETE /:id` - Delete user (admin only)

## Usage Examples

### Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Access Protected Route
```bash
curl -X GET http://localhost:5000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```