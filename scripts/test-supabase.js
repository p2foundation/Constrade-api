/**
 * Supabase Connection Test Script
 * 
 * This script tests the database connection and migration to Supabase
 * before running the demo.
 */

const { databaseManager } = require('../src/common/database/database.config');
const { PrismaClient } = require('@prisma/client');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function warning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function info(message) {
  log(`ℹ️  ${message}`, 'blue');
}

async function testDatabaseConnection() {
  log('\n🧪 Testing Database Connection', 'bright');
  log('================================', 'bright');

  try {
    // Test basic connection
    const connectionResult = await databaseManager.testConnection();
    
    if (connectionResult.success) {
      success('Database connection successful');
      info(connectionResult.message);
    } else {
      error('Database connection failed');
      error(connectionResult.message);
      return false;
    }

    // Run health check
    const healthCheck = await databaseManager.runHealthCheck();
    
    log('\n📊 Health Check Results:', 'cyan');
    log(`Database: ${healthCheck.database.success ? '✅' : '❌'}`, healthCheck.database.success ? 'green' : 'red');
    log(`Extensions: ${healthCheck.extensions.success ? '✅' : '❌'}`, healthCheck.extensions.success ? 'green' : 'red');
    log(`Tables: ${healthCheck.tables.success ? '✅' : '❌'} (${healthCheck.tables.count} tables)`, healthCheck.tables.success ? 'green' : 'red');

    if (healthCheck.extensions.missing.length > 0) {
      warning('Missing extensions:');
      healthCheck.extensions.missing.forEach(ext => warning(`  - ${ext}`));
    }

    // Test key models
    log('\n🔍 Testing Key Models:', 'cyan');
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: databaseManager.getDatabaseUrl()
        }
      }
    });

    const models = ['User', 'Security', 'Auction', 'Bid', 'Holding', 'Transaction'];
    
    for (const model of models) {
      try {
        const count = await prisma[model].count();
        success(`${model}: ${count} records`);
      } catch (err) {
        error(`${model}: Error - ${err.message}`);
      }
    }

    await prisma.$disconnect();

    // Test BoG compliance models
    log('\n🏛️ Testing BoG Compliance Models:', 'cyan');
    const bogModels = ['PdSubmission', 'Allotment', 'SettlementInstruction', 'BogApiLog'];
    
    for (const model of bogModels) {
      try {
        const count = await prisma[model].count();
        success(`${model}: ${count} records`);
      } catch (err) {
        error(`${model}: Error - ${err.message}`);
      }
    }

    await prisma.$disconnect();

    return healthCheck.database.success && healthCheck.extensions.success && healthCheck.tables.success;

  } catch (error) {
    error(`Test failed: ${error.message}`);
    return false;
  }
}

async function testDemoData() {
  log('\n📋 Checking Demo Data:', 'cyan');
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: databaseManager.getDatabaseUrl()
        }
      }
    });

    // Check for demo securities
    const securities = await prisma.security.findMany({
      take: 5,
      select: {
        code: true,
        name: true,
        type: true,
        maturityDate: true
      }
    });

    if (securities.length > 0) {
      success(`Found ${securities.length} securities`);
      securities.forEach(sec => {
        info(`  ${sec.code} - ${sec.name} (${sec.type})`);
      });
    } else {
      warning('No securities found. You may need to seed demo data.');
    }

    // Check for admin users
    const adminUsers = await prisma.user.findMany({
      where: {
        role: {
          in: ['SUPER_ADMIN', 'ADMIN']
        }
      },
      select: {
        email: true,
        role: true,
        status: true
      }
    });

    if (adminUsers.length > 0) {
      success(`Found ${adminUsers.length} admin users`);
      adminUsers.forEach(user => {
        info(`  ${user.email} - ${user.role} (${user.status})`);
      });
    } else {
      warning('No admin users found. Run seed script to create admin users.');
    }

    await prisma.$disconnect();
    return true;

  } catch (error) {
    error(`Demo data check failed: ${error.message}`);
    return false;
  }
}

async function main() {
  log('\n🚀 Constant Treasury - Supabase Test Suite', 'bright');
  log('============================================', 'bright');

  const config = databaseManager.getConfig();
  log(`Database Provider: ${config.provider}`, 'blue');
  log(`Environment: ${process.env.NODE_ENV || 'development'}`, 'blue');

  // Run tests
  const connectionTest = await testDatabaseConnection();
  const demoDataTest = await testDemoData();

  // Summary
  log('\n📊 Test Summary:', 'bright');
  log('================================', 'bright');
  
  if (connectionTest && demoDataTest) {
    success('All tests passed! 🎉');
    log('\nYour Supabase integration is ready for the demo!', 'green');
    log('\nNext steps:', 'bright');
    log('1. Start the API server: npm run start:dev', 'blue');
    log('2. Start the web server: npm run dev', 'blue');
    log('3. Access the platform at http://localhost:3000', 'blue');
    log('4. Login with admin credentials', 'blue');
  } else {
    error('Some tests failed. Please check the errors above.');
    log('\nTroubleshooting:', 'bright');
    log('1. Ensure your .env file has correct Supabase credentials', 'blue');
    log('2. Check that required extensions are enabled in Supabase', 'blue');
    log('3. Run migrations: node scripts/migrate-to-supabase.js', 'blue');
    log('4. Contact support if issues persist', 'blue');
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  testDatabaseConnection,
  testDemoData
};
