#!/bin/bash

echo "🚀 Genogram App - Quick Start"
echo "============================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Step 1: Install dependencies
echo "📦 Step 1: Installing dependencies..."
if [ ! -d "node_modules" ]; then
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    echo "   Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "   Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

echo "✅ Dependencies installed"
echo ""

# Step 2: Check PostgreSQL
echo "🔍 Step 2: Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL not found. Please install PostgreSQL first:"
    echo "   brew install postgresql@16"
    echo "   Then run: ./setup-db.sh"
    exit 1
fi

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "⚠️  PostgreSQL is not running. Attempting to start..."
    if command -v brew &> /dev/null; then
        brew services start postgresql@16 2>/dev/null || brew services start postgresql 2>/dev/null
        sleep 2
    else
        echo "❌ Cannot start PostgreSQL automatically. Please start it manually."
        exit 1
    fi
fi

if pg_isready &> /dev/null; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL is not running. Please start it manually."
    exit 1
fi
echo ""

# Step 3: Check/Create database
echo "📊 Step 3: Setting up database..."
if psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw genogram_db; then
    echo "✅ Database 'genogram_db' exists"
else
    echo "   Creating database 'genogram_db'..."
    createdb genogram_db 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "✅ Database created"
    else
        echo "❌ Failed to create database. Please check PostgreSQL is running and you have permissions."
        exit 1
    fi
fi
echo ""

# Step 4: Check environment files
echo "⚙️  Step 4: Checking environment configuration..."
if [ ! -f "backend/.env" ]; then
    echo "⚠️  backend/.env not found. Creating from example..."
    if [ -f "backend/.env.example" ]; then
        cp backend/.env.example backend/.env
        echo "✅ Created backend/.env - Please edit it with your database credentials"
    else
        echo "   Creating basic backend/.env..."
        cat > backend/.env << EOF
DATABASE_URL=postgresql://localhost:5432/genogram_db
JWT_SECRET=$(openssl rand -hex 32)
PORT=5001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
EOF
        echo "✅ Created backend/.env with generated JWT_SECRET"
    fi
else
    echo "✅ backend/.env exists"
fi

if [ ! -f "frontend/.env" ]; then
    echo "⚠️  frontend/.env not found. Creating..."
    if [ -f "frontend/.env.example" ]; then
        cp frontend/.env.example frontend/.env
    else
        echo "VITE_API_URL=http://localhost:5001" > frontend/.env
    fi
    echo "✅ Created frontend/.env"
else
    echo "✅ frontend/.env exists"
fi
echo ""

# Step 5: Run migrations
echo "🔄 Step 5: Running database migrations..."
cd backend
npm run migrate 2>&1
MIGRATION_STATUS=$?
cd ..

if [ $MIGRATION_STATUS -eq 0 ]; then
    echo "✅ Migrations completed"
else
    echo "⚠️  Migration had issues. Check the output above."
fi
echo ""

# Step 6: Summary
echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "This will start:"
echo "  - Backend: http://localhost:5001"
echo "  - Frontend: http://localhost:3000"
echo ""
echo "If you encounter issues, check TROUBLESHOOTING.md"

