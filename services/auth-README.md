# Node.js Auth Microservice (Google OAuth 2.0, Role Management)

This is a minimal Node.js/Express microservice for authentication and role management. In production, connect to a real database and Google OAuth.

## Features
- Google OAuth 2.0 (mocked endpoint)
- Role-based access (owner, subowner)
- JWT token issuance

## Usage
- Install dependencies: `npm install`
- Start: `npm start`

## Endpoints
- `POST /auth/google` - Mock Google OAuth login
- `GET /me` - Get current user info (requires JWT)

---
This is a starting point. Expand as needed for production use.
