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
if ! command -v psql &> /dev/null; then
    echo "📦 Installing PostgreSQL..."
    brew install postgresql@16
    echo "✅ PostgreSQL installed"
else
    echo "✅ PostgreSQL already installed"
fi

# Start PostgreSQL service
echo "🔌 Starting PostgreSQL service..."
brew services start postgresql@16

# Wait a moment for PostgreSQL to start
sleep 2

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
