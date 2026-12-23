# FinTrack – Personal Finance Tracker

A responsive full-stack **MERN** web application for tracking personal income, expenses, transactions, analytics charts, and monthly budgets.

## Features
- **JWT Authentication**: Register, log in, log out, password hashing (`bcryptjs`), protected routes, and session restore
- **Instant Local Demo Mode + MongoDB Atlas Support**: Uses MongoDB + Mongoose when `MONGODB_URI` is configured, and falls back to a persistent local JSON database (`server/data/local-db.json`) with seeded demo data when running offline
- **Transactions CRUD**: Add and delete income/expense transactions with validation and toast notifications
- **Filtering & Search**: Filter transactions by type, category, keyword, and date range (`from` / `to`)
- **Visual Charts (Recharts)**: Interactive pie chart (category-wise expenses) and bar chart (monthly income vs. expenses) with dynamic range and category filters
- **Dashboard Summary & Stats**: Live balance, income, expenses, savings rate, and recent activity table
- **Monthly Budgets**: Category spending limits with real-time progress bars and over-budget alerts
- **CSV Export**: Download all or filtered transactions as `.csv`
- **Responsive UI**: Mobile-first layout using React.js + Tailwind CSS

## Tech Stack
| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons, react-hot-toast |
| Backend | Node.js, Express.js, JWT, bcryptjs, express-validator, Helmet, CORS, Morgan |
| Database | MongoDB + Mongoose (Atlas) with local JSON fallback (`server/config/localStore.js`) |

## Project Structure (File Support)
```text
Personal-Finance-Tracker/
├── README.md
├── client/                        # React + Vite + Tailwind CSS frontend
│   ├── .env.example               # Frontend API URL template
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Routes & auth guards
│       ├── index.css              # Tailwind layers & design tokens
│       ├── context/
│       │   └── AuthContext.jsx    # Auth state & JWT session persistence
│       ├── lib/
│       │   └── api.js             # Axios instance with Bearer token interceptor
│       ├── components/
│       │   ├── Layout.jsx         # Responsive sidebar, header & logout
│       │   ├── ProtectedRoute.jsx # Redirects unauthenticated users to /login
│       │   ├── StatCard.jsx       # Reusable KPI summary card
│       │   └── TransactionForm.jsx# Modal form to add income/expense
│       └── pages/
│           ├── AuthPage.jsx       # Login / Register + Demo login button
│           ├── Dashboard.jsx      # Summary stats, cash-flow chart & recent items
│           ├── Transactions.jsx   # Full CRUD table, search, date/type/category filters, CSV export
│           ├── Analytics.jsx      # Pie chart, bar chart & category breakdown with filters
│           └── Budgets.jsx        # Monthly category limits & progress bars
└── server/                        # Node.js + Express REST API
    ├── .env.example               # Backend environment variables template
    ├── package.json
    ├── server.js                  # Express app, middleware & route mounting
    ├── config/
    │   ├── db.js                  # MongoDB Atlas connection or local JSON fallback
    │   └── localStore.js          # Persistent local store with demo seed data
    ├── middleware/
    │   └── auth.js                # JWT verification middleware
    ├── models/
    │   ├── User.js                # Mongoose User schema
    │   ├── Transaction.js         # Mongoose Transaction schema
    │   └── Budget.js              # Mongoose Budget schema
    ├── controllers/
    │   ├── authController.js      # Register, login, me
    │   ├── transactionController.js # List (with filters), create, delete
    │   └── budgetController.js    # List, upsert, delete
    └── routes/
        ├── authRoutes.js          # /api/auth/*
        ├── transactionRoutes.js   # /api/transactions/*
        └── budgetRoutes.js        # /api/budgets/*
```

## Quick Start (Local Demo Mode — Zero Setup)
1. **Backend (`server/`)**:
   ```bash
   cd server
   npm install
   cp .env.example .env   # On Windows CMD: copy .env.example .env
   # Leave MONGODB_URI blank or set USE_LOCAL_DB=true for instant local JSON storage
   # Set a strong random JWT_SECRET (at least 32 characters)
   npm run dev
   ```
   API runs at `http://localhost:5001`.
   - Seeded demo account: `demo@fintrack.app` / `DemoPass123!`

2. **Frontend (`client/`)**:
   ```bash
   cd client
   npm install
   cp .env.example .env   # On Windows CMD: copy .env.example .env
   npm run dev
   ```
   App opens at `http://localhost:5173`.

## Using MongoDB Atlas
1. Sign in to https://www.mongodb.com/atlas and create a free cluster.
2. Create a database user and add your IP in Network Access.
3. Copy the Node.js driver connection string and update `server/.env`:
   ```env
   USE_LOCAL_DB=false
   MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fintrack?retryWrites=true&w=majority
   JWT_SECRET=your_long_random_secret_at_least_32_characters
   CLIENT_URL=http://localhost:5173
   ```
4. Restart the backend (`npm run dev`).

## API Endpoints
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Health check & active database mode |
| `POST` | `/api/auth/register` | No | Register a new user and return JWT |
| `POST` | `/api/auth/login` | No | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Yes | Return current logged-in user |
| `GET` | `/api/transactions` | Yes | List transactions (supports `type`, `category`, `from`, `to`) |
| `POST` | `/api/transactions` | Yes | Create a transaction |
| `DELETE` | `/api/transactions/:id` | Yes | Delete a transaction by ID |
| `GET` | `/api/budgets` | Yes | List budgets (supports `month=YYYY-MM`) |
| `POST` | `/api/budgets` | Yes | Create or update a category budget |
| `DELETE` | `/api/budgets/:id` | Yes | Delete a budget by ID |

All protected routes expect `Authorization: Bearer <token>`.

## Deployment Guide

### Backend on Render / Railway
1. Push this repo to GitHub (`.env` files and `server/data/` are ignored).
2. Create a new Web Service pointing to the `server` root directory.
3. Set build command to `npm install` and start command to `npm start`.
4. Add environment variables:
   - `MONGODB_URI` (your Atlas connection string)
   - `USE_LOCAL_DB=false`
   - `JWT_SECRET` (strong random 32+ char string)
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL` (your deployed Vercel URL, e.g. `https://fintrack.vercel.app`)

### Frontend on Vercel
1. Import the GitHub repository in Vercel and set the Root Directory to `client`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Add environment variable:
   - `VITE_API_URL=https://your-backend-url.onrender.com/api`
4. Deploy.

## Security Notes
- Educational personal finance tracker; do not enter bank passwords, card numbers, PINs, or OTPs.
- Always generate a strong `JWT_SECRET` and keep `.env` files out of source control.
- For production, enable HTTPS, restrict MongoDB Atlas IP access, and consider adding rate limiting.
