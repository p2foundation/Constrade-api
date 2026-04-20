#!/bin/bash

# Vercel Deployment Script for TreasuryDirect Ghana API

echo "🚀 Starting Vercel deployment..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI is not installed. Installing..."
    npm install -g vercel
fi

# Build the application
echo "📦 Building the application..."
npm run build

# Deploy to Vercel
echo "📤 Deploying to Vercel..."
vercel --prod

echo "✅ Deployment complete!"
echo "📝 Don't forget to set your environment variables in the Vercel dashboard:"
echo "   - DATABASE_URL"
echo "   - JWT_SECRET"
echo "   - JWT_REFRESH_SECRET"
echo "   - SUPABASE_SERVICE_ROLE_KEY"
echo "   - SUPABASE_URL"
echo "   - And other required environment variables"
