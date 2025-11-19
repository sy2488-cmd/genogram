# Troubleshooting Guide

## Common Issues and Solutions

### Issue: Cannot run on localhost

#### 1. Missing Dependencies

**Problem**: Backend or frontend node_modules missing

**Solution**:
```bash
# Install all dependencies
cd /Users/shilinyuan/genogram-app
npm install

# Or install separately
cd backend && npm install
cd ../frontend && npm install
```

#### 2. Port Mismatch

**Problem**: Frontend proxy points to wrong backend port

**Solution**: Fixed! The frontend now proxies to port 5001 (matching backend default)

#### 3. Missing Environment Variables

**Problem**: Backend needs DATABASE_URL and JWT_SECRET

**Solution**: Ensure `backend/.env` exists with:
```env
DATABASE_URL=postgresql://your_username@localhost:5432/genogram_db
JWT_SECRET=your-random-secret-key-here-change-this
PORT=5001
FRONTEND_URL=http://localhost:3000
```

#### 4. Database Not Set Up

**Problem**: PostgreSQL database doesn't exist or migrations haven't run

**Solution**:
```bash
# Run the setup script
./setup-db.sh

# Or manually:
createdb genogram_db
cd backend
npm run migrate
```

#### 5. PostgreSQL Not Running

**Problem**: PostgreSQL service is not started

**Solution**:
```bash
# On macOS with Homebrew
brew services start postgresql@16

# Or start manually
pg_ctl -D /usr/local/var/postgresql@16 start
```

### Running the Application

1. **Start PostgreSQL** (if not already running):
   ```bash
   brew services start postgresql@16
   ```

2. **Verify database exists**:
   ```bash
   psql -l | grep genogram_db
   ```

3. **Run migrations** (if needed):
   ```bash
   cd backend
   npm run migrate
   ```

4. **Start the application**:
   ```bash
   cd /Users/shilinyuan/genogram-app
   npm run dev
   ```

   This should start:
   - Backend on http://localhost:5001
   - Frontend on http://localhost:3000

### Verifying Everything Works

1. **Check backend health**:
   ```bash
   curl http://localhost:5001/health
   ```
   Should return: `{"status":"ok","timestamp":"..."}`

2. **Check frontend**:
   Open http://localhost:3000 in your browser

3. **Check database connection**:
   ```bash
   psql genogram_db -c "SELECT COUNT(*) FROM users;"
   ```

### Common Error Messages

#### "Cannot find module"
- **Solution**: Run `npm install` in the affected directory

#### "ECONNREFUSED" or "Connection refused"
- **Solution**: Check that PostgreSQL is running and DATABASE_URL is correct

#### "Port already in use"
- **Solution**: Kill the process using the port or change PORT in .env

#### "Database does not exist"
- **Solution**: Run `createdb genogram_db` or use the setup-db.sh script

### Still Having Issues?

1. Check that all services are running:
   ```bash
   # Check PostgreSQL
   brew services list | grep postgresql
   
   # Check if ports are in use
   lsof -i :5001  # Backend
   lsof -i :3000  # Frontend
   ```

2. Check logs:
   - Backend logs appear in the terminal where you ran `npm run dev`
   - Look for error messages about database connection or missing modules

3. Verify environment variables:
   ```bash
   cd backend
   cat .env  # Should show DATABASE_URL and JWT_SECRET
   ```

4. Test database connection manually:
   ```bash
   psql genogram_db
   # If this works, your database is accessible
   ```

