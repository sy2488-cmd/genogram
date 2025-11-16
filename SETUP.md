# Genogram App - Quick Start Guide

## Overview

The Genogram App allows users to create family trees (genograms) with or without signing in. Anonymous users can create genograms stored locally, while signed-in users can save and manage multiple genograms on the server.

## Features

- ✅ **No Sign-in Required**: Create genograms immediately without registration
- ✅ **Optional Authentication**: Sign in to save genograms permanently
- ✅ **Questionnaire Wizard**: Step-by-step family tree creation
- ✅ **Export Options**: PNG, PDF, and SVG export
- ✅ **Local Storage**: Anonymous genograms saved in browser

## Quick Setup (Automated)

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database (Automated Script)

```bash
./setup-db.sh
```

This script will:
- Install PostgreSQL via Homebrew (if not installed)
- Create the `genogram_db` database
- Run all migrations

### 3. Start the Application

```bash
npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Manual Setup

If you prefer manual setup or the automated script doesn't work:

### 1. Install PostgreSQL

```bash
# Install PostgreSQL
brew install postgresql@16

# Start PostgreSQL
brew services start postgresql@16
```

### 2. Create Database

```bash
createdb genogram_db
```

### 3. Run Migrations

```bash
cd backend
npm run migrate
cd ..
```

### 4. Start the Application

```bash
npm run dev
```

## Using the App

### For Anonymous Users

1. Visit http://localhost:3000
2. Fill out the questionnaire wizard
3. Create your genogram
4. Export as PNG/PDF/SVG
5. Your genogram is saved in your browser's local storage

### For Registered Users

1. Click "Sign In" in the top right corner
2. Create an account or log in
3. Create genograms that are saved to your account
4. Access your genograms from the Dashboard at http://localhost:3000/dashboard

## Sign-up Issue Fix

If sign-up isn't working, it's likely because:

1. **PostgreSQL is not installed**
   - Run `./setup-db.sh` to install and configure
   
2. **Database not created**
   - Run `createdb genogram_db`
   
3. **Migrations not run**
   - Run `cd backend && npm run migrate`

4. **PostgreSQL is not running**
   - Run `brew services start postgresql@16`

5. **Wrong database credentials**
   - Check `backend/.env` and update `DATABASE_URL` if needed

## Environment Variables

The backend uses these default settings (in `backend/.env`):

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:password@localhost:5432/genogram_db
JWT_SECRET=genogram-secret-key-please-change-in-production
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

Update these if your PostgreSQL setup is different.

## Project Structure

```
genogram-app/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx          # Main questionnaire (NEW!)
│   │   │   ├── LoginPage.tsx         # Authentication
│   │   │   ├── DashboardPage.tsx     # User dashboard
│   │   │   └── ViewGenogramPage.tsx  # View/export genograms
│   │   ├── store/
│   │   │   └── authStore.ts          # Auth state (NEW!)
│   │   └── components/
├── backend/           # Express + PostgreSQL backend
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── db/        # Database setup
│   │   └── middleware/
└── setup-db.sh        # Automated setup script (NEW!)
```

## Troubleshooting

### Port 5000 Already in Use

```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Can't Connect to Database

```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Restart PostgreSQL
brew services restart postgresql@16
```

### Frontend Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json
rm -rf backend/node_modules backend/package-lock.json
npm install
```

## Development Commands

```bash
# Start both frontend and backend
npm run dev

# Start only frontend
npm run dev:frontend

# Start only backend
npm run dev:backend

# Run database migrations
cd backend && npm run migrate

# Build for production
npm run build
```

## Next Steps

- Customize the genogram visualization in `GenogramRenderer` component
- Add more questionnaire steps
- Implement email verification
- Add password reset functionality
- Deploy to production

## Support

For issues or questions, check:
- `DATABASE_SETUP.md` for detailed database setup
- Backend logs in the terminal
- Browser console for frontend errors
