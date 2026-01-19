# Database Migration Notes

## Required Migration for Registration Updates

After updating the Prisma schema to support the new registration flow, you need to run a migration:

```bash
# Navigate to the API directory
cd api

# Create and apply the migration
npx prisma migrate dev --name update_account_types_and_user_fields

# Or if in production
npx prisma migrate deploy
```

## Changes Made to Schema

### 1. AccountType Enum Update
- **Removed**: `RETAIL`
- **Added**: `CUSTODIAN`
- **Current values**: `INDIVIDUAL`, `INSTITUTION`, `CORPORATE`, `CUSTODIAN`

### 2. User Model Updates
- Made `firstName` and `lastName` optional (for organizations)
- Added `organizationName` (String?, optional)
- Added `registrationNumber` (String?, optional)
- Added `jobTitle` (String?, optional)
- Added `department` (String?, optional)
- Reorganized fields into logical groups with comments

### 3. Field Organization
```prisma
// Personal Information (for individuals)
firstName, lastName

// Organization Information (for institutions/corporates)
organizationName, registrationNumber, jobTitle, department

// Contact Information
phone, email, address, city, country, postalCode

// Verification Information
dateOfBirth, ghanaCardNumber, tinNumber, bvnNumber
```

## Migration Commands

### Development
```bash
# Generate migration
npx prisma migrate dev --name update_registration_fields

# View migration status
npx prisma migrate status

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Production
```bash
# Deploy pending migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate
```

## Post-Migration Steps

1. **Restart the API server** to load the new Prisma Client
2. **Test registration** for all account types:
   - Individual
   - Institution
   - Corporate
   - Custodian
3. **Verify data** is being saved correctly in the database

## Rollback Plan

If issues occur, you can rollback by:

1. Reverting the schema.prisma file
2. Running: `npx prisma migrate resolve --rolled-back <migration_name>`
3. Creating a new migration with the old schema

## Notes

- The migration is backward compatible for existing `INDIVIDUAL` accounts
- Existing users will have NULL values for new optional fields
- No data loss should occur during migration
- The `RETAIL` account type will need to be manually migrated to another type if any exist
