#!/bin/bash

echo "🚀 Genogram App - Database Setup"
echo "================================="
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "❌ Homebrew not found. Please install Homebrew first:"
    echo "   /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    exit 1
fi

echo "✅ Homebrew found"

# Check if PostgreSQL is installed
# Check for Postgres.app first (common on macOS)
if [ -d "/Applications/Postgres.app" ]; then
    export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
    echo "✅ Found Postgres.app"
elif ! command -v psql &> /dev/null; then
    echo "📦 PostgreSQL not found. Please install PostgreSQL:"
    echo "   Option 1: Download Postgres.app from https://postgresapp.com/"
    echo "   Option 2: brew install postgresql@16"
    exit 1
else
    echo "✅ PostgreSQL already installed"
fi

# Start PostgreSQL service (if using Homebrew)
if command -v brew &> /dev/null && brew services list 2>/dev/null | grep -q postgresql; then
    echo "🔌 Starting PostgreSQL service..."
    brew services start postgresql@16 2>/dev/null || brew services start postgresql 2>/dev/null
    sleep 2
elif [ -d "/Applications/Postgres.app" ]; then
    echo "✅ Using Postgres.app (should be running)"
    # Postgres.app runs automatically, just verify it's running
    if ! pg_isready &> /dev/null; then
        echo "⚠️  Postgres.app doesn't seem to be running. Please start it from Applications."
    fi
fi

# Check if database exists
if psql postgres -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw genogram_db; then
    echo "✅ Database 'genogram_db' already exists"
else
    echo "📊 Creating database 'genogram_db'..."
    createdb genogram_db
    echo "✅ Database created"
fi

# Run migrations
echo "🔄 Running database migrations..."
cd backend
npm run migrate

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database setup complete!"
    echo ""
    echo "Next steps:"
    echo "1. Run 'npm run dev' from the project root"
    echo "2. Visit http://localhost:3000"
else
    echo ""
    echo "❌ Migration failed. Please check the error messages above."
    exit 1
fi
