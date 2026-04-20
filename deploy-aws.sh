#!/bin/bash

# AWS Deployment Script for TreasuryDirect Ghana API

echo "🚀 Starting AWS deployment..."

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check if EB CLI is installed
if ! command -v eb &> /dev/null; then
    echo "❌ EB CLI is not installed. Installing..."
    pip install awsebcli --upgrade --user
fi

# Build the application
echo "📦 Building the application..."
npm run build

# Initialize EB if not already done
if [ ! -d ".elasticbeanstalk" ]; then
    echo "🔧 Initializing Elastic Beanstalk..."
    eb init treasurydirect-ghana-api --platform "Docker running on 64bit Amazon Linux 2" --region "eu-west-1"
fi

# Create environment if it doesn't exist
if ! eb status production &> /dev/null; then
    echo "🌍 Creating production environment..."
    eb create production --instance-type t3.micro --min-instances 1 --max-instances 3
else
    echo "🔄 Updating existing environment..."
fi

# Deploy the application
echo "📤 Deploying to AWS..."
eb deploy production

echo "✅ Deployment complete! Your API is running at:"
eb status production | grep "URL" | awk '{print $2}'
