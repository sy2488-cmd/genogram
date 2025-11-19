# Installing PostgreSQL - Alternative Methods

Since Homebrew permissions need to be fixed, here are alternative ways to install PostgreSQL:

## Option 1: Fix Homebrew Permissions (Recommended)

Run this in your terminal (requires your password):
```bash
sudo chown -R $(whoami) /opt/homebrew
```

Then install PostgreSQL:
```bash
brew install postgresql@16
brew services start postgresql@16
```

## Option 2: Install PostgreSQL via Official Installer

1. Download PostgreSQL from: https://www.postgresql.org/download/macosx/
2. Run the installer
3. The installer will set up PostgreSQL and add it to your PATH
4. Start PostgreSQL from System Preferences or:
   ```bash
   # Find where PostgreSQL was installed (usually /Library/PostgreSQL/16)
   /Library/PostgreSQL/16/bin/pg_ctl -D /Library/PostgreSQL/16/data start
   ```

## Option 3: Use Docker (If you have Docker installed)

```bash
# Run PostgreSQL in a Docker container
docker run --name genogram-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=genogram_db \
  -p 5432:5432 \
  -d postgres:16

# Then update backend/.env:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/genogram_db
```

## Option 4: Use PostgreSQL.app (GUI)

1. Download from: https://postgresapp.com/
2. Install and launch the app
3. Click "Initialize" to create a new server
4. The app will run PostgreSQL on port 5432

## After Installing PostgreSQL

Once PostgreSQL is installed and running:

1. **Create the database:**
   ```bash
   createdb genogram_db
   ```

2. **Run the setup script:**
   ```bash
   cd /Users/shilinyuan/genogram-app
   ./setup-db.sh
   ```

3. **Or use the quick-start script:**
   ```bash
   ./quick-start.sh
   ```

## Verify PostgreSQL is Running

```bash
# Check if PostgreSQL is running
pg_isready

# Or check the process
ps aux | grep postgres
```

## Update DATABASE_URL

Make sure your `backend/.env` file has the correct DATABASE_URL:

```env
# For local PostgreSQL
DATABASE_URL=postgresql://localhost:5432/genogram_db

# For Docker (if using Option 3)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/genogram_db

# If PostgreSQL uses a different user
DATABASE_URL=postgresql://your_username@localhost:5432/genogram_db
```

