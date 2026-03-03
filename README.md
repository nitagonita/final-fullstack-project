🎬 Movie Explorer — Production Full Stack Application

A production-ready full stack movie platform built with React, Express, and MongoDB Atlas.

Users can securely create accounts, search movies via OMDb, manage favourites, and write personal reviews with full CRUD functionality.

🌐 Live Application

Frontend (Vercel)
https://final-fullstack-project-sooty.vercel.app

Backend API (Render)
https://final-fullstack-project-api.onrender.com

🧩 Project Overview

This project demonstrates:

Full authentication system with JWT

Secure API design with middleware

Multi-user data isolation

RESTful CRUD architecture

Production deployment with environment-based configuration

Cloud database integration

The application follows a client → API → database architecture and is fully deployed to production environments.

🏗 System Architecture

Frontend (Vercel - React/Vite)
⬇
Backend (Render - Express API)
⬇
MongoDB Atlas (Cloud Database)

Authentication Flow:

User registers or logs in

Server generates JWT (expires in 7 days)

Token stored in localStorage

Token sent via Authorization: Bearer

Middleware verifies token

User attached to req.user

Protected routes executed

🚀 Tech Stack
Frontend

React (Vite)

React Router

Context API (Auth management)

Custom Hooks

OMDb API integration

Backend

Node.js

Express

MongoDB Atlas

Mongoose

JWT

bcrypt

Helmet

express-rate-limit

CORS (environment-based)

DevOps / Deployment

Vercel (Frontend hosting)

Render (Backend hosting)

MongoDB Atlas (Database)

Environment variables separation

🔐 Core Features
Authentication

Secure user registration

Login with hashed passwords

JWT expiration

Protected routes

Persistent login via /api/auth/me

Per-user data isolation

Favorites (Full CRUD)

Add movie to favourites

Remove favourite

Update favourite

Prevent duplicates

Isolated by user ID

Unique index (user + imdbID)

Reviews (Full CRUD)

Create review

Edit review

Delete review

Per-user ownership validation

🔒 Security Decisions

Passwords hashed using bcrypt

JWT expiration enforced

Middleware-based route protection

Unique compound index for favourites

Rate limiting on authentication routes

Helmet security headers enabled

CORS restricted to production frontend

Environment variables secured

⚙️ Environment Variables
Frontend
VITE_OMDB_KEY=your_omdb_key
VITE_API_BASE_URL=https://final-fullstack-project-api.onrender.com
Backend
PORT=5000
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=https://final-fullstack-project-sooty.vercel.app
🧪 API Endpoints
Auth

POST /api/auth/register
POST /api/auth/login
GET /api/auth/me

Favorites (Protected)

GET /api/favorites
POST /api/favorites
PUT /api/favorites/:id
DELETE /api/favorites/:id

Reviews (Protected)

GET /api/reviews
POST /api/reviews
PUT /api/reviews/:id
DELETE /api/reviews/:id

All protected routes require:
Authorization: Bearer <token>

🧠 Technical Challenges & Solutions

1. Multi-user Data Isolation

Problem: Different users were seeing the same favourites.

Solution:

Added user field to Favorite schema

Created compound unique index (user + imdbID)

Applied middleware-based protection

Filtered queries by req.user.\_id

2. JWT Persistence

Problem: Users logged out after page refresh.

Solution:

Implemented /api/auth/me endpoint

Auto-fetch user on app load

Maintained token in localStorage

Built AuthContext provider

3. Deployment CORS Issues

Problem: Frontend could not communicate with backend in production.

Solution:

Used CLIENT_ORIGIN environment variable

Removed hardcoded localhost

Enabled credential-safe CORS configuration

📈 What I Learned

How to structure a production-level full stack project

Proper JWT authentication flow

Secure middleware design

Cloud database deployment

Debugging CORS and production environment issues

Designing RESTful API routes with ownership validation

Handling race conditions and duplicate entries in MongoDB

📌 Future Improvements

Refresh token implementation

Role-based access control

Pagination for favourites

UI/UX enhancements

Testing with Jest

Docker containerization

👩‍💻 Author

Built as a Final Full Stack Bootcamp Project
Nita
