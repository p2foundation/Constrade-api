# TreasuryDirect Ghana API - Deployment Guide

This guide covers deploying the TreasuryDirect Ghana API to AWS Elastic Beanstalk and Vercel.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [AWS Deployment](#aws-deployment)
- [Vercel Deployment](#vercel-deployment)
- [Docker Deployment](#docker-deployment)
- [Post-Deployment Checklist](#post-deployment-checklist)

## Prerequisites

### For AWS Deployment:
1. AWS account with appropriate permissions
2. AWS CLI installed and configured
3. Elastic Beanstalk CLI installed
4. Docker installed (for local testing)

### For Vercel Deployment:
1. Vercel account
2. Vercel CLI installed
3. GitHub/GitLab/Bitbucket integration (optional but recommended)

### Common Requirements:
1. Node.js 18+ installed
2. pnpm package manager
3. Supabase project configured
4. All environment variables ready

## Environment Variables

Copy `.env.production` to `.env` and update the following critical variables:

### Security (MUST CHANGE):
```bash
JWT_SECRET="your-super-secure-jwt-secret-minimum-32-characters"
JWT_REFRESH_SECRET="your-super-secure-refresh-secret-minimum-32-characters"
```

### Database:
```bash
DATABASE_URL="your-supabase-database-url"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"
SUPABASE_URL="your-supabase-project-url"
```

### Application:
```bash
NODE_ENV="production"
FRONTEND_URL="https://your-frontend-domain.com"
PORT=3001
```

### External Services:
```bash
SMTP_HOST="your-email-provider"
SMTP_USER="your-email"
SMTP_PASS="your-email-password"
REDIS_URL="your-redis-url"
```

## AWS Deployment

### Option 1: Using the Deployment Script

1. Make the script executable:
   ```bash
   chmod +x deploy-aws.sh
   ```

2. Run the deployment:
   ```bash
   ./deploy-aws.sh
   ```

### Option 2: Manual Deployment

1. Initialize Elastic Beanstalk:
   ```bash
   eb init treasurydirect-ghana-api --platform "Docker running on 64bit Amazon Linux 2"
   ```

2. Create environment:
   ```bash
   eb create production --instance-type t3.micro
   ```

3. Deploy:
   ```bash
   eb deploy production
   ```

### AWS Configuration Details

- **Platform**: Docker running on 64bit Amazon Linux 2
- **Instance Type**: t3.micro (can be scaled up)
- **Environment**: Production
- **Port**: 3001 (mapped to 80/443)

### Setting Environment Variables in AWS

1. Go to Elastic Beanstalk console
2. Select your application → Configuration → Software
3. Add environment variables in the "Environment properties" section

## Vercel Deployment

### Option 1: Using the Deployment Script

1. Make the script executable:
   ```bash
   chmod +x deploy-vercel.sh
   ```

2. Run the deployment:
   ```bash
   ./deploy-vercel.sh
   ```

### Option 2: Manual Deployment

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Build the application:
   ```bash
   npm run build
   ```

3. Deploy:
   ```bash
   vercel --prod
   ```

### Setting Environment Variables in Vercel

1. Go to Vercel dashboard → Project → Settings → Environment Variables
2. Add all required environment variables
3. Redeploy after adding variables

## Docker Deployment

### Local Testing

1. Build the Docker image:
   ```bash
   docker build -t treasurydirect-api .
   ```

2. Run with docker-compose:
   ```bash
   docker-compose up -d
   ```

### Production Docker Deployment

1. Build the production image:
   ```bash
   docker build -t treasurydirect-api:latest --target production .
   ```

2. Run with environment variables:
   ```bash
   docker run -d \
     -p 3001:3001 \
     -e DATABASE_URL="$DATABASE_URL" \
     -e JWT_SECRET="$JWT_SECRET" \
     -e NODE_ENV="production" \
     treasurydirect-api:latest
   ```

## Post-Deployment Checklist

### Security
- [ ] JWT secrets are changed from defaults
- [ ] Supabase RLS is enabled in production
- [ ] HTTPS is enabled
- [ ] CORS is properly configured
- [ ] Environment variables are not exposed

### Database
- [ ] Database migrations have run
- [ ] Prisma client is generated
- [ ] Database connection is working
- [ ] Backup strategy is in place

### Monitoring
- [ ] Health check endpoint is accessible (`/api/health`)
- [ ] Error monitoring is configured
- [ ] Logs are being collected
- [ ] Performance monitoring is set up

### Testing
- [ ] All API endpoints are tested
- [ ] Authentication flow works
- [ ] Database operations work
- [ ] External service integrations work

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL format
   - Verify Supabase credentials
   - Ensure IP is whitelisted in Supabase

2. **JWT Errors**
   - Verify JWT_SECRET is set
   - Check token expiration settings
   - Ensure secrets match between services

3. **Build Failures**
   - Check Node.js version (requires 18+)
   - Verify all dependencies are installed
   - Check Prisma schema validity

4. **Runtime Errors**
   - Check logs in AWS CloudWatch or Vercel
   - Verify all environment variables are set
   - Check resource allocation (memory/CPU)

### Getting Help

- Check application logs
- Review error messages
- Ensure all prerequisites are met
- Verify environment variables

## Scaling Considerations

### AWS Elastic Beanstalk
- Enable auto-scaling based on CPU/memory
- Use load balancer for high availability
- Consider RDS for database
- Set up CloudFront for CDN

### Vercel
- Automatic scaling included
- Consider Edge Functions for global distribution
- Use Vercel KV for Redis-compatible caching
- Monitor function duration limits

## Security Best Practices

1. **Secrets Management**
   - Use AWS Secrets Manager or Vercel Environment Variables
   - Never commit secrets to Git
   - Rotate secrets regularly

2. **Network Security**
   - Enable HTTPS only
   - Use WAF for additional protection
   - Implement rate limiting

3. **Database Security**
   - Enable Row Level Security in Supabase
   - Use read replicas for read-heavy workloads
   - Regular backups

4. **Application Security**
   - Keep dependencies updated
   - Implement proper error handling
   - Use helmet.js for security headers
