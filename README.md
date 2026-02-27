🎬 OMDb Movie Tracker

Full-stack movie tracking application built with React, Express, and MongoDB.

Users can:

Search movies via the OMDb API

Save personal favorites

Write and manage movie reviews

Maintain authenticated sessions securely

📌 Project Status

Deployment in progress.
This project will be deployed via Vercel (frontend) and Render (backend).

✨ Core Features
🔐 Authentication

User Registration

User Login

JWT-based authentication

Password hashing (bcrypt, 10 salt rounds)

Protected routes

Persistent login (stay logged in)

🎥 Movie Search

Search movies using OMDb API

Pagination support

Loading skeleton UI

Error handling

Poster fallback image

⭐ Favorites (Full CRUD)

Add movie to favorites

Remove movie from favorites

View personal favorites list

Multi-user isolation (users cannot access others’ data)

📝 Reviews (Full CRUD)

Create review

View movie reviews

Update own review

Delete own review

Public movie review display

🛡 Security Implementation

Environment variables (.env)

.env.example template (no secrets committed)

Helmet.js security headers

CORS configuration

Rate limiting on authentication routes

JWT expiration

Input validation & sanitization

MongoDB injection protection via Mongoose

🏗 Tech Stack
Frontend

React

React Router

Vite

Context API

Custom Hooks

Backend

Node.js

Express

MongoDB Atlas

Mongoose

JWT

bcryptjs

Helmet

express-rate-limit

📂 Project Structure
final-fullstack-project/
│
├── client/ → React frontend
├── server/ → Express backend
└── README.md
⚙️ Local Development Setup
1️⃣ Clone Repository
git clone <repository-url>
cd final-fullstack-project
2️⃣ Backend Setup
cd server
npm install

Create a .env file inside server/:

PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173

Start backend:

npm run dev
3️⃣ Frontend Setup
cd client
npm install

Create a .env file inside client/:

VITE_OMDB_KEY=your_omdb_api_key
VITE_API_BASE_URL=http://localhost:5000

Start frontend:

npm run dev

Open:

http://localhost:5173
🔑 Required Environment Variables
Server
Variable Purpose
PORT Backend port
MONGODB_URI MongoDB Atlas connection
JWT_SECRET JWT signing key
JWT_EXPIRES_IN Token expiration
CLIENT_ORIGIN Frontend URL
Client
Variable Purpose
VITE_OMDB_KEY OMDb API key
VITE_API_BASE_URL Backend API base URL
📡 API Overview
Authentication

POST /api/auth/register

POST /api/auth/login

GET /api/auth/me

Favorites

GET /api/favorites

POST /api/favorites

DELETE /api/favorites/:id

Reviews

GET /api/reviews/movie/:imdbID

POST /api/reviews

PUT /api/reviews/:id

DELETE /api/reviews/:id

🧪 Demonstration Flow

Register new user

Login

Search movie

Add to favorites

Write a review

View favorites

Logout and login again

🎥 Demo Video

Demo video will be added before final submission.

🚀 Deployment Plan

Frontend: Vercel

Backend: Render

Database: MongoDB Atlas

Deployment links will be updated after hosting configuration.

👤 Author

Bootcamp Final Project
Built by Nita
