# Quick Start Guide

## What You Have

I've built a complete **backend** for your genogram application:

### ✅ Complete Backend
- PostgreSQL database schema with all tables
- Express.js REST API with TypeScript
- User authentication (JWT, password reset)
- Genogram CRUD operations
- Folder management
- Feedback system
- Full type definitions

### ✅ Frontend Foundation
- React + TypeScript + Vite setup
- Type definitions (same as backend)
- Global CSS with design system
- Project structure ready

## What's Left to Build

The **React frontend** needs to be implemented. See `FRONTEND_GUIDE.md` for detailed instructions.

## Getting Started

### 1. Install Dependencies

```bash
cd genogram-app
npm install
```

This installs all dependencies for both backend and frontend.

### 2. Set Up Database

Create a PostgreSQL database:

```bash
createdb genogram_db
```

### 3. Configure Environment

Copy the example env files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` with your database credentials:

```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/genogram_db
JWT_SECRET=your-random-secret-key-here
```

### 4. Run Migrations

```bash
npm run migrate
```

This creates all database tables.

### 5. Start Development

```bash
npm run dev
```

This starts both servers:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

## Testing the Backend

Test backend endpoints with curl or Postman:

```bash
# Health check
curl http://localhost:5000/health

# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Project Structure

```
genogram-app/
├── backend/             ✅ COMPLETE
│   ├── src/
│   │   ├── db/         # Database connection & schema
│   │   ├── routes/     # API endpoints
│   │   ├── middleware/ # Auth middleware
│   │   ├── types/      # TypeScript types
│   │   └── utils/      # Helper functions
│   └── package.json
├── frontend/            🚧 TO BUILD
│   ├── src/
│   │   ├── components/ # React components (TO BUILD)
│   │   ├── pages/      # Page components (TO BUILD)
│   │   ├── lib/        # API client (TO BUILD)
│   │   ├── store/      # State management (TO BUILD)
│   │   ├── types/      # Type definitions ✅
│   │   ├── App.tsx     # Main app (TO BUILD)
│   │   ├── main.tsx    # Entry point ✅
│   │   └── index.css   # Global styles ✅
│   └── package.json
└── README.md            # Full documentation
```

## API Endpoints

All endpoints are under `/api`:

### Authentication
- `POST /auth/signup` - Create account
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user (requires token)

### Genograms
- `GET /genograms` - List user's genograms
- `GET /genograms/:id` - Get genogram details
- `POST /genograms` - Create genogram
- `PUT /genograms/:id` - Update genogram
- `DELETE /genograms/:id` - Delete genogram
- `POST /genograms/:id/duplicate` - Duplicate genogram

### Folders
- `GET /folders` - List folders
- `POST /folders` - Create folder
- `PUT /folders/:id` - Update folder
- `DELETE /folders/:id` - Delete folder

### Feedback
- `POST /feedback` - Submit feedback

## Next Steps

1. **Read** `FRONTEND_GUIDE.md` for detailed implementation instructions
2. **Start with** the API client and auth store
3. **Build** login/signup pages
4. **Create** the dashboard
5. **Implement** the questionnaire wizard
6. **Build** the genogram renderer (most complex part)
7. **Add** export functionality

## Key Files to Reference

- **Type definitions**: `backend/src/types/genogram.types.ts` (same in frontend)
- **Database schema**: `backend/src/db/schema.sql`
- **API routes**: `backend/src/routes/*.ts`
- **Frontend guide**: `FRONTEND_GUIDE.md`
- **Full documentation**: `README.md`

## Resources

- React docs: https://react.dev/
- TypeScript: https://www.typescriptlang.org/
- Zustand: https://github.com/pmndrs/zustand
- React Router: https://reactrouter.com/
- React Hook Form: https://react-hook-form.com/

## Need Help?

1. Check `FRONTEND_GUIDE.md` for implementation details
2. Review the backend code to understand the API
3. The type definitions are your source of truth
4. Test backend endpoints first to understand data flow

## Development Tips

- Backend is fully functional - focus on frontend
- Test API endpoints with tools like Postman or curl
- Start simple: login → dashboard → create genogram
- The genogram renderer is the hardest part - save it for later
- Use CSS Modules for styling (variables defined in `index.css`)

Good luck! 🚀
