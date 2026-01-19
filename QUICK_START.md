# 🚀 Quick Start - TreasuryDirect Ghana API

## ⚡ Get Running in 3 Steps

### Step 1: Copy Environment File
```powershell
Copy-Item .env.example .env
```

### Step 2: Update Your Database Password
Open `.env` and update line 2 with your PostgreSQL password:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/tbond?schema=public"
```

### Step 3: Start the Server
```powershell
npm run start:dev
```

That's it! The API will be running at `http://localhost:3001`

---

## ✅ Test Authentication

### Using PowerShell/Terminal:

**Register a new user:**
```powershell
$body = @{
    email = "test@example.com"
    password = "SecurePass123!"
    firstName = "Test"
    lastName = "User"
    accountType = "INDIVIDUAL"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/auth/register" -Method Post -Body $body -ContentType "application/json"
```

**Login:**
```powershell
$loginBody = @{
    email = "test@example.com"
    password = "SecurePass123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3001/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$response
```

**Get Profile:**
```powershell
$token = $response.accessToken
Invoke-RestMethod -Uri "http://localhost:3001/auth/profile" -Method Get -Headers @{Authorization="Bearer $token"}
```

---

## 📋 Account Types Available

- **INDIVIDUAL** - Individual retail investors
- **INSTITUTION** - Banks, pension funds, insurance companies
- **RETAIL** - Financial advisory firms
- **CORPORATE** - Corporate treasury teams

## 👥 User Roles

- **USER** - Default role for new registrations
- **ADMIN** - Administrative access
- **SUPER_ADMIN** - Full system access
- **DEVELOPER** - API development and testing
- **ANALYST** - Data analysis and reporting
- **COMPLIANCE_OFFICER** - Regulatory compliance
- **PRIMARY_DEALER** - Primary dealer operations

---

## 🔧 Troubleshooting

**Server won't start?**
1. Make sure PostgreSQL is running
2. Verify `.env` file exists and has correct values
3. Run `npx prisma migrate dev` to setup database

**JWT Secret Error?**
- Ensure `.env` file has `JWT_SECRET` set (check `.env.example` for reference)

**Port 3001 in use?**
- Change `PORT` in `.env` file

---

## 📚 Next Steps

1. ✅ Register and login
2. 📄 Complete KYC verification
3. 🏦 Add bank account
4. 💰 Browse securities
5. 📊 Place bids in auctions

See `SETUP_GUIDE.md` for detailed documentation.

---

**TreasuryDirect Ghana** - Ghana's Premier Digital Securities Trading Platform  
Powered by Constant Capital Ghana | constantcap.com.gh
