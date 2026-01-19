#!/usr/bin/env node

/**
 * Supabase Migration Script for Constant Treasury Platform
 * 
 * This script handles migrating the database schema to Supabase
 * while preserving all existing data and relationships.
 * 
 * Usage:
 *   node migrate-to-supabase.js
 *   
 * Prerequisites:
 *   1. Supabase project created
 *   2. Environment variables configured in .env.active
 *   3. PostgreSQL extensions enabled in Supabase dashboard
 */

// Load environment variables from .env.active
require('dotenv').config({ path: '.env.active' });

const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes for better output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function step(stepNumber, totalSteps, description) {
  log(`\n[${stepNumber}/${totalSteps}] ${description}`, 'bright');
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function warning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function info(message) {
  log(`ℹ️  ${message}`, 'blue');
}

// Check required environment variables
function checkEnvironment() {
  log('Checking environment variables...', 'cyan');
  
  const required = [
    'DATABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    error('Missing required environment variables:');
    missing.forEach(key => error(`  - ${key}`));
    process.exit(1);
  }
  
  success('Environment variables check passed');
}

// Verify Supabase connection
async function verifySupabaseConnection() {
  log('Verifying Supabase connection...', 'cyan');
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      }
    });
    
    await prisma.$connect();
    await prisma.$queryRaw`SELECT version()`;
    await prisma.$disconnect();
    
    success('Supabase connection verified');
  } catch (err) {
    error(`Failed to connect to Supabase: ${err.message}`);
    process.exit(1);
  }
}

// Check required PostgreSQL extensions
async function checkExtensions() {
  log('Checking PostgreSQL extensions...', 'cyan');
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      }
    });
    
    // Check for uuid-ossp extension
    const uuidResult = await prisma.$queryRaw`
      SELECT 1 FROM pg_extension WHERE extname = 'uuid-ossp'
    `;
    
    if (uuidResult.length === 0) {
      warning('uuid-ossp extension not found');
      info('Please enable uuid-ossp in Supabase dashboard:');
      info('  1. Go to Database > Extensions');
      info('  2. Enable uuid-ossp');
      process.exit(1);
    }
    
    // Check for pgcrypto extension
    const cryptoResult = await prisma.$queryRaw`
      SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto'
    `;
    
    if (cryptoResult.length === 0) {
      warning('pgcrypto extension not found');
      info('Please enable pgcrypto in Supabase dashboard:');
      info('  1. Go to Database > Extensions');
      info('  2. Enable pgcrypto');
      process.exit(1);
    }
    
    await prisma.$disconnect();
    success('Required extensions are available');
  } catch (err) {
    error(`Failed to check extensions: ${err.message}`);
    process.exit(1);
  }
}

// Generate Prisma client
function generatePrismaClient() {
  log('Generating Prisma client...', 'cyan');
  
  try {
    execSync('npx prisma generate', { stdio: 'inherit' });
    success('Prisma client generated');
  } catch (err) {
    error(`Failed to generate Prisma client: ${err.message}`);
    process.exit(1);
  }
}

// Deploy migrations to Supabase
function deployMigrations() {
  log('Deploying migrations to Supabase...', 'cyan');
  
  try {
    // Use the direct connection string for migrations
    const dbUrl = process.env.DATABASE_URL;
    
    execSync(`npx prisma migrate deploy --schema ./prisma/schema.prisma`, {
      stdio: 'inherit',
      env: {
        ...process.env,
        DATABASE_URL: dbUrl
      }
    });
    
    success('Migrations deployed to Supabase');
  } catch (err) {
    error(`Failed to deploy migrations: ${err.message}`);
    process.exit(1);
  }
}

// Seed initial data if needed
async function seedInitialData() {
  log('Checking if initial data seeding is needed...', 'cyan');
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      }
    });
    
    // Check if admin users exist
    const adminCount = await prisma.user.count({
      where: {
        role: {
          in: ['SUPER_ADMIN', 'ADMIN']
        }
      }
    });
    
    if (adminCount === 0) {
      info('No admin users found. Running seed script...');
      
      // Run the admin seed script
      execSync('npx ts-node prisma/seed-admin-users.ts', {
        stdio: 'inherit',
        env: {
          ...process.env,
          DATABASE_URL: process.env.DATABASE_URL
        }
      });
      
      success('Initial admin data seeded');
    } else {
      success(`Found ${adminCount} admin users. Skipping seed.`);
    }
    
    await prisma.$disconnect();
  } catch (err) {
    warning(`Failed to seed initial data: ${err.message}`);
    info('You can run the seed manually later if needed');
  }
}

// Verify database schema
async function verifySchema() {
  log('Verifying database schema...', 'cyan');
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      }
    });
    
    // Check key tables exist
    const tables = [
      'User', 'Security', 'Auction', 'Bid', 'Holding', 'Transaction',
      'PdSubmission', 'Allotment', 'SettlementInstruction', 'Order', 'Trade'
    ];
    
    for (const table of tables) {
      const result = await prisma.$queryRaw`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = ${table.toLowerCase()}
        )
      `;
      
      if (result[0].exists) {
        success(`Table ${table} exists`);
      } else {
        error(`Table ${table} missing`);
        process.exit(1);
      }
    }
    
    await prisma.$disconnect();
    success('Database schema verification completed');
  } catch (err) {
    error(`Failed to verify schema: ${err.message}`);
    process.exit(1);
  }
}

// Create Supabase configuration file
function createSupabaseConfig() {
  log('Creating Supabase configuration...', 'cyan');
  
  const config = {
    projectId: process.env.SUPABASE_PROJECT_ID || 'your-project-id',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    databaseUrl: process.env.DATABASE_URL,
    poolingUrl: process.env.DATABASE_URL_POOLING
  };
  
  const configPath = path.join(__dirname, 'supabase-config.json');
  
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  success(`Supabase configuration saved to ${configPath}`);
}

// Main migration function
async function migrateToSupabase() {
  log('\n🚀 Constant Treasury - Supabase Migration', 'bright');
  log('=============================================', 'bright');
  
  const totalSteps = 8;
  
  try {
    step(1, totalSteps, 'Environment Setup');
    checkEnvironment();
    
    step(2, totalSteps, 'Connection Verification');
    await verifySupabaseConnection();
    
    step(3, totalSteps, 'Extension Check');
    await checkExtensions();
    
    step(4, totalSteps, 'Prisma Client Generation');
    generatePrismaClient();
    
    step(5, totalSteps, 'Migration Deployment');
    deployMigrations();
    
    step(6, totalSteps, 'Initial Data Seeding');
    await seedInitialData();
    
    step(7, totalSteps, 'Schema Verification');
    await verifySchema();
    
    step(8, totalSteps, 'Configuration Setup');
    createSupabaseConfig();
    
    log('\n🎉 Migration completed successfully!', 'green');
    log('=============================================', 'green');
    
    log('\nNext steps:', 'bright');
    log('1. Update your .env file with the Supabase connection details', 'blue');
    log('2. Set DATABASE_PROVIDER=supabase in your environment', 'blue');
    log('3. Restart your application', 'blue');
    log('4. Test the connection by running: npm run test:db', 'blue');
    
    log('\nSupabase Dashboard URLs:', 'bright');
    const projectId = process.env.SUPABASE_PROJECT_ID || 'your-project-id';
    log(`Dashboard: https://app.supabase.com/project/${projectId}`, 'cyan');
    log(`Database: https://app.supabase.com/project/${projectId}/database`, 'cyan');
    
  } catch (err) {
    error(`Migration failed: ${err.message}`);
    process.exit(1);
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateToSupabase();
}

module.exports = {
  migrateToSupabase,
  checkEnvironment,
  verifySupabaseConnection,
  checkExtensions,
  deployMigrations,
  seedInitialData,
  verifySchema
};
