#!/bin/bash

# Atmos Web MVP Setup Script
# Automated setup for development and deployment

set -e

echo "🎵 Atmos Web MVP Setup"
echo "===================="

# Check Node.js version
node_version=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$node_version" -lt 18 ]; then
    echo "❌ Node.js 18+ required. Current version: $(node --version)"
    echo "Please update Node.js and try again."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Copy environment file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "🔧 Creating .env.local file..."
    cp .env.example .env.local
    echo "✅ Demo mode configured (DEMO_MODE=true)"
else
    echo "✅ .env.local already exists"
fi

# Run tests to ensure everything works
echo "🧪 Running tests..."
npm test -- --watchAll=false --passWithNoTests

# Check TypeScript compilation
echo "🔍 Checking TypeScript..."
npx tsc --noEmit

# Run linting
echo "🧹 Running linter..."
npm run lint

# Try building the project
echo "🏗️  Building project..."
npm run build

echo ""
echo "🎉 Setup Complete!"
echo ""
echo "Available commands:"
echo "  npm run dev     - Start development server"
echo "  npm run build   - Build for production"
echo "  npm run start   - Start production server"
echo "  npm test        - Run test suite"
echo "  npm run lint    - Run linter"
echo ""
echo "Deployment:"
echo "  npx vercel      - Deploy to Vercel (demo mode)"
echo ""
echo "Demo Mode: DEMO_MODE=true (default)"
echo "  - No API keys required"
echo "  - Mock audio generation"
echo "  - Perfect for testing"
echo ""
echo "Production Mode: Set DEMO_MODE=false"
echo "  - Requires Mubert API credentials"
echo "  - Real AI music generation"
echo "  - See DEPLOYMENT.md for details"
echo ""
echo "🚀 Ready to launch!"
echo "Run 'npm run dev' to start development server."