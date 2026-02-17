# SplitMint Server

This is the backend API for SplitMint, a full-stack expense splitting application.

## Prerequisites

- Node.js (v18+)
- MongoDB Database (Local or Atlas)

## Installation

1. Clone the repository and navigate to the `server` directory.
   ```bash
   cd server
   ```
2. Install dependencies.
   ```bash
   npm install
   ```

## Environment Variables

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

- `DATABASE_URL`: Your MongoDB connection string (e.g., `mongodb+srv://...`).
- `JWT_SECRET`: A secure random string for JWT signing.
- `PORT`: The port the server will run on (default: 8080).
- `CLIENT_URL`: The URL of your frontend application (for CORS).
- `MOCK_AUTH`: Set to `true` to enable testing without a database connection.

## Database Setup

1. Generate Prisma Client.
   ```bash
   npx prisma generate
   ```
   *Note: usage of `prisma migrate` is not needed for MongoDB.*

2. (Optional) Seed the database with initial data.
   ```bash
   npx ts-node prisma/seed.ts
   ```

## Running the Server

### Development Mode

```bash
npm run dev
```

The server will start on `http://localhost:8080` (or your configured port).
*Note: Make sure your client is pointing to this port.*

### Mock Authentication (Dev Only)

If you don't have a MongoDB connection yet, you can use **Mock Auth**:
1. Set `MOCK_AUTH=true` in `.env`.
2. Login with:
   - **Email:** `john@gmmail.com`
   - **Password:** `12345`

### Production Build

```bash
npm run build
npm start
```

## API Overview

- **Auth**: `/api/auth/register`, `/api/auth/login`
- **Groups**: `/api/groups` (CRUD for expense groups)
- **Expenses**: `/api/expenses` (Add/Delete expenses)
- **Balances**: `/api/balances/:groupId` (Get settlement calculations)

## Technologies

- Node.js & Express
- TypeScript
- Prisma ORM (MongoDB)
- MongoDB
- Zod (Validation)
- JWT (Authentication)
