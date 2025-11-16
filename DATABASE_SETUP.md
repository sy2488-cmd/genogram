# Database Setup Guide

## PostgreSQL Installation

### Option 1: Install PostgreSQL via Homebrew (Recommended for macOS)

```bash
# Install PostgreSQL
brew install postgresql@16

# Start PostgreSQL service
brew services start postgresql@16

# Or start manually (one time)
postgres -D /opt/homebrew/var/postgresql@16
```

### Option 2: Install Postgres.app (GUI Application)

1. Download from https://postgresapp.com/
2. Drag to Applications folder
3. Open Postgres.app
4. Click "Initialize" to create a new server

### Option 3: Use Docker

```bash
docker run --name genogram-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=genogram_db \
  -p 5432:5432 \
  -d postgres:16
```

## Create Database and Run Migrations

Once PostgreSQL is installed and running:

```bash
# Option 1: Using createdb command (if psql is in PATH)
createdb genogram_db

# Option 2: Using psql
psql postgres
CREATE DATABASE genogram_db;
\q

# Option 3: If using Docker
docker exec -it genogram-postgres psql -U postgres -c "CREATE DATABASE genogram_db;"
```

## Run Database Migrations

```bash
cd backend
npm run migrate
```

## Verify Database Setup

```bash
# Connect to database
psql genogram_db

# List tables
\dt

# You should see: users, genograms, family_members, relationships, folders, feedback, password_reset_tokens

# Exit
\q
```

## Update Database Connection

If your database credentials are different, update `backend/.env`:

```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/genogram_db
```

## Troubleshooting

### "command not found: psql" or "command not found: createdb"

Add PostgreSQL to your PATH:

```bash
# For Homebrew installation
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### Connection refused

Make sure PostgreSQL is running:

```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Start if not running
brew services start postgresql@16
```

### Alternative: Skip Database Setup (Use SQLite instead)

If you prefer not to install PostgreSQL, you can modify the backend to use SQLite for development. Let me know if you'd like this option.
