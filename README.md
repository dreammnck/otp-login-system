# OTP Login System (OTP-LOGIN-001)

A passwordless authentication system using 6-digit OTP sent via phone number, with built-in security features.

## 🚀 Features

- **OTP Generation:** Random 6-digit code with 5-minute expiration.
- **Thai Phone Validation:** Ensures the phone number starts with '0' and has 10 digits.
- **Auto-Registration:** Automatically creates a user if the phone number doesn't exist (Upsert logic).
- **Security:**
  - **Retry Limit:** Max 3 incorrect OTP attempts before invalidation.
  - **Request Cooldown:** 60-second cooldown between OTP requests.
  - **Hourly Limit:** Max 5 OTP requests per hour per phone number.
  - **Brute Force Protection:** Rate limiting on Verify API by IP.
- **Technology Stack:** Node.js, Express, Redis (Caching/Rate-limit), PostgreSQL (User storage), JWT (Session Management).

## 🛠️ Installation

1. Clone or download this workspace.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (refer to `.env.example`):
   ```bash
   cp .env.example .env
   ```
4. Start the server:
   ```bash
   npm start
   ```

## 📡 API Endpoints

### 1. Request OTP
- **URL:** `POST /api/auth/request-otp`
- **Body:** `{ "phone_number": "0812345678" }`
- **Logic:** Validates Thai phone number, checks Redis for cooldown and hourly limits, generates OTP, saves to Redis with 5-min TTL, and "sends" it (Mocked).

### 2. Verify OTP
- **URL:** `POST /api/auth/verify-otp`
- **Body:** `{ "phone_number": "0812345678", "otp": "123456" }`
- **Logic:** Protected by rate-limiter, checks OTP in Redis, handles retry attempts (max 3), upserts user to PostgreSQL, and issues a JWT if successful.

## 📁 Directory Structure
- `routes/`: Express routers.
- `controllers/`: Request handling logic.
- `services/`: Business logic (OTP and User services).
- `middlewares/`: Express middlewares (Rate limiting).
- `utils/`: Utility functions (Validators).

---
Developed by Developer (Dev-01) | Project: OTP-LOGIN-001
