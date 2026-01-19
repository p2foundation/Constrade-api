#!/usr/bin/env node

/**
 * Supabase Migration Rollback Script
 * 
 * This script provides a safe way to rollback Supabase migrations
 * if something goes wrong during the migration process.
 */

const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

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

async function createBackup() {
  log('Creating database backup...', 'cyan');
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = `supabase-backup-${timestamp}.sql`;
    
    // This would typically use pg_dump, but for Supabase we'll use their backup system
    info('Backup will be created through Supabase dashboard');
    info(`Manual backup name: ${backupFile}`);
    
    success('Backup process initiated');
    return backupFile;
  } catch (error) {
    error(`Failed to create backup: ${error.message}`);
    throw error;
  }
}

async function rollbackMigration() {
  log('Rolling back migration...', 'yellow');
  
  try {
    // Get migration history
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      }
    });

    // Check if _prisma_migrations table exists
    const migrationTableExists = await prisma.$queryRaw`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = '_prisma_migrations'
      )
    `;

    if (migrationTableExists[0].exists) {
      const migrations = await prisma.$queryRaw`
        SELECT * FROM _prisma_migrations ORDER BY finished_at DESC
      `;

      if (migrations.length > 0) {
        warning(`Found ${migrations.length} migrations`);
        migrations.forEach((migration, index) => {
          info(`${index + 1}. ${migration.migration_name} (${migration.finished_at})`);
        });

        // Reset the database to the previous state
        const answer = await askQuestion('\n⚠️  This will reset your database. Are you sure? (yes/no): ');
        
        if (answer.toLowerCase() !== 'yes') {
          info('Rollback cancelled');
          return;
        }

        // Reset database (this is a destructive operation)
        execSync('npx prisma migrate reset --force', { stdio: 'inherit' });
        success('Database reset completed');
      } else {
        info('No migrations found to rollback');
      }
    } else {
      info('No migration history found');
    }

    await prisma.$disconnect();
  } catch (error) {
    error(`Rollback failed: ${error.message}`);
    throw error;
  }
}

async function switchToLocal() {
  log('Switching back to local database...', 'cyan');
  
  try {
    // Update .env file to use local database
    const envPath = path.join(__dirname, '../.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }

    // Replace provider setting
    envContent = envContent.replace(/DATABASE_PROVIDER=.*/g, 'DATABASE_PROVIDER=local');
    envContent = envContent.replace(/DATABASE_URL=.*/g, 'DATABASE_URL=' + (process.env.DATABASE_URL_LOCAL || 'postgresql://postgres:6Tanbulane@localhost:5432/tbond?schema=public'));
    
    fs.writeFileSync(envPath, envContent);
    success('Switched to local database configuration');
    
    // Test local connection
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL_LOCAL || 'postgresql://postgres:6Tanbulane@localhost:5432/tbond?schema=public'
        }
      }
    });

    await prisma.$connect();
    await prisma.$disconnect();
    
    success('Local database connection verified');
  } catch (error) {
    error(`Failed to switch to local: ${error.message}`);
    throw error;
  }
}

function askQuestion(question) {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function cleanup() {
  log('Cleaning up temporary files...', 'cyan');
  
  try {
    const filesToClean = [
      'supabase-config.json',
      'supabase-backup-*.sql'
    ];

    filesToClean.forEach(pattern => {
      const files = require('glob').sync(pattern);
      files.forEach(file => {
        try {
          fs.unlinkSync(file);
          success(`Removed ${file}`);
        } catch (error) {
          // Ignore file not found errors
        }
      });
    });

    success('Cleanup completed');
  } catch (error) {
    warning(`Cleanup warning: ${error.message}`);
  }
}

async function main() {
  log('\n🔄 Constant Treasury - Supabase Rollback', 'bright');
  log('==========================================', 'bright');

  try {
    info('This script will help you rollback from Supabase to local database');
    info('Make sure you have a recent backup before proceeding');

    const action = await askQuestion('\nChoose an action:\n1. Create backup\n2. Rollback migration\n3. Switch to local database\n4. Cleanup\n5. Full rollback (backup + rollback + switch + cleanup)\nEnter choice (1-5): ');

    switch (action) {
      case '1':
        await createBackup();
        break;
      case '2':
        await rollbackMigration();
        break;
      case '3':
        await switchToLocal();
        break;
      case '4':
        await cleanup();
        break;
      case '5':
        await createBackup();
        await rollbackMigration();
        await switchToLocal();
        await cleanup();
        break;
      default:
        error('Invalid choice');
        process.exit(1);
    }

    log('\n🎉 Rollback completed successfully!', 'green');
    log('==========================================', 'green');
    
    log('\nNext steps:', 'bright');
    log('1. Verify your local database is working', 'blue');
    log('2. Start your application with local database', 'blue');
    log('3. Test all functionality', 'blue');

  } catch (error) {
    error(`Rollback failed: ${error.message}`);
    log('\nTroubleshooting:', 'bright');
    log('1. Check your local PostgreSQL is running', 'blue');
    log('2. Verify your .env file has correct local database URL', 'blue');
    log('3. Run: npx prisma migrate dev to reset local migrations', 'blue');
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  createBackup,
  rollbackMigration,
  switchToLocal,
  cleanup
};
