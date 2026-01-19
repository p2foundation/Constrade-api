#!/bin/bash

echo "🚀 Activating user account..."
echo ""

# Navigate to script directory
cd "$(dirname "$0")"

echo "📋 Running user activation script..."
npx ts-node activate-user-prisma.ts

echo ""
echo "✅ If successful, the user can now log in."
echo ""
