# TreasuryDirect Ghana API - Setup Guide

## Prerequisites
- Node.js v18+ installed
- PostgreSQL database running
- pnpm package manager

## Quick Start

### 1. Environment Configuration

Copy the `.env.example` file to `.env` and update the values:

```bash
cp .env.example .env
```

**Required Environment Variables:**

```env
# Database - Update with your PostgreSQL credentials
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/tbond?schema=public"

# JWT Secrets - IMPORTANT: Change these in production!
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters-long"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-minimum-32-characters"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Application
NODE_ENV="development"
PORT=3001
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database with sample data
npx prisma db seed
```

### 4. Build and Start

```bash
# Build the application
npm run build

# Start the server
npm run start:dev
```

The API will be available at `http://localhost:3001`

## Testing Authentication

### Register a New User

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+233244123456",
  "accountType": "INDIVIDUAL"
}
```

**Account Types:**
- `INDIVIDUAL` - Individual retail investor
- `INSTITUTION` - Institutional investor (banks, pension funds)
- `RETAIL` - Retail advisory firms
- `CORPORATE` - Corporate treasury teams

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Get User Profile

**Endpoint:** `GET /auth/profile`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:**
```json
{
  "id": "uuid",
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER",
  "accountType": "INDIVIDUAL",
  "status": "PENDING",
  "isKycVerified": false
}
```

## User Roles

The system supports the following user roles:

1. **SUPER_ADMIN** - Full system access
2. **ADMIN** - Administrative functions
3. **USER** - Regular user (default)
4. **INSTITUTION** - Institutional investor
5. **PRIMARY_DEALER** - Primary dealer access
6. **COMPLIANCE_OFFICER** - Compliance and regulatory access
7. **DEVELOPER** - API and system development access
8. **ANALYST** - Data analysis and reporting access

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "firstName": "Test",
    "lastName": "User",
    "accountType": "INDIVIDUAL"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:3001/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Troubleshooting

### JWT Secret Error
If you see "JwtStrategy requires a secret or key":
1. Ensure `.env` file exists in the root directory
2. Verify `JWT_SECRET` is set and at least 32 characters
3. Restart the server after updating `.env`

### Database Connection Error
If you see database connection errors:
1. Verify PostgreSQL is running
2. Check `DATABASE_URL` in `.env`
3. Ensure database `tbond` exists
4. Run migrations: `npx prisma migrate dev`

### Port Already in Use
If port 3001 is in use:
1. Change `PORT` in `.env`
2. Or stop the process using port 3001

## Next Steps

1. **Complete KYC** - Upload identity documents
2. **Add Bank Account** - Link payment methods
3. **Browse Securities** - View available Treasury Bills and Bonds
4. **Place Bids** - Participate in auctions
5. **Manage Portfolio** - Track holdings and performance

## API Documentation

Full API documentation is available at:
- Swagger UI: `http://localhost:3001/api/docs` (when implemented)
- See `API_DOCUMENTATION.md` for detailed endpoint reference

## Support

For issues or questions:
- Email: support@constantcap.com.gh
- Website: https://constantcap.com.gh

---

**TreasuryDirect Ghana** - Powered by Constant Capital Ghana
