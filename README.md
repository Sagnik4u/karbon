# SplitMint 💸

SplitMint is a modern, full-stack expense splitting application that makes it easy to track shared expenses and settle debts with friends.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-MVP-success)

## 🌟 Features

- **Smart Group Management**: Create groups for trips, housemates, or events.
- **Expense Tracking**: Add expenses with detailed splits.
- **Debt Simplification**: Automatically limits the number of transactions needed to settle up.
- **Guest Mode**: Try the features instantly without signing up.
- **Modern UI**: Sleek, responsive design with dark mode support and smooth animations.

## 🏗 Architecture

The project is organized as a monorepo:

- **`/client`**: Frontend application (React, Vite, Tailwind, shadcn/ui).
- **`/server`**: Backend API (Node.js, Express, Prisma, MongoDB).

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or via Atlas)

### 2. Install Dependencies
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Configure Environment
- **Server**: Copy `server/.env.example` to `server/.env` and add your MongoDB URL.
- **Client**: Copy `client/.env.example` to `client/.env`.

### 4. Run Locally
You need to run both client and server terminals:

**Terminal 1 (Server):**
```bash
cd server
npm run dev
```

**Terminal 2 (Client):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` to view the app.

## 🧪 Testing

- **Mock Auth**: If you don't have a database ready, enable `MOCK_AUTH=true` in `server/.env` to login with `john@gmmail.com` / `12345`.
- **Guest Mode**: Click "Continue as Guest" on the login screen.

## 📖 Documentation

- [Client Documentation](./client/README.md)
- [Server Documentation](./server/README.md)
