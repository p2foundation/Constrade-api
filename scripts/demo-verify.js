#!/usr/bin/env node

/**
 * Quick Demo Verification Script
 * 
 * This script provides a simple green/red status check for non-technical stakeholders
 * to verify the Constant Treasury platform is ready for demos.
 * 
 * Usage: npm run demo:verify
 */

const axios = require('axios');
const colors = require('colors');

// ANSI color codes for better output
const status = {
  pass: '✅',
  fail: '❌',
  warning: '⚠️ ',
  info: 'ℹ️ '
};

function log(message, color = null) {
  if (color) {
    console.log(colors[color](message));
  } else {
    console.log(message);
  }
}

function success(message) {
  log(`${status.pass} ${message}`, 'green');
}

function error(message) {
  log(`${status.fail} ${message}`, 'red');
}

function warning(message) {
  log(`${status.warning} ${message}`, 'yellow');
}

function info(message) {
  log(`${status.info} ${message}`, 'blue');
}

async function checkApiHealth(baseUrl) {
  try {
    const response = await axios.get(`${baseUrl}/health`, { timeout: 5000 });
    return response.data.status === 'ok';
  } catch (error) {
    return false;
  }
}

async function checkSupabaseHealth(baseUrl) {
  try {
    const response = await axios.get(`${baseUrl}/health/supabase`, { timeout: 10000 });
    return response.data;
  } catch (error) {
    return { overall: { ready: false }, error: error.message };
  }
}

async function checkDemoReady(baseUrl) {
  try {
    const response = await axios.get(`${baseUrl}/health/demo-ready`, { timeout: 15000 });
    return response.data;
  } catch (error) {
    return { overall: false, error: error.message };
  }
}

function printHeader() {
  log('\n' + '='.repeat(60), 'cyan');
  log('🚀 CONSTANT TREASURY - DEMO VERIFICATION', 'cyan');
  log('='.repeat(60), 'cyan');
  log('Checking platform readiness for Ghana regulatory demo...\n', 'cyan');
}

function printSummary(results) {
  log('\n' + '='.repeat(60), 'cyan');
  log('📊 VERIFICATION SUMMARY', 'cyan');
  log('='.repeat(60), 'cyan');
  
  const allChecksPass = results.every(r => r.pass);
  
  if (allChecksPass) {
    log('\n🎉 PLATFORM IS READY FOR DEMO! 🎉\n', 'green');
    log('All critical systems operational:', 'green');
    results.forEach(result => {
      success(result.name);
    });
    
    log('\nNext steps:', 'blue');
    log('1. Start the presentation', 'blue');
    log('2. Login with admin credentials', 'blue');
    log('3. Demonstrate key features', 'blue');
    log('4. Show BoG compliance dashboard', 'blue');
    
  } else {
    log('\n❌ PLATFORM NOT READY - ISSUES FOUND\n', 'red');
    log('Failed checks:', 'red');
    results.filter(r => !r.pass).forEach(result => {
      error(`${result.name}: ${result.error || 'Failed'}`);
    });
    
    log('\nRequired actions:', 'yellow');
    results.filter(r => !r.pass).forEach(result => {
      warning(`Fix ${result.name.toLowerCase()} before demo`);
    });
    
    log('\nTroubleshooting:', 'blue');
    log('1. Check SUPABASE_SETUP_GUIDE.md', 'blue');
    log('2. Run: node scripts/test-supabase.js', 'blue');
    log('3. Contact technical support if needed', 'blue');
  }
  
  log('\n' + '='.repeat(60), 'cyan');
}

async function main() {
  printHeader();
  
  const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
  const results = [];
  
  // Check 1: API Health
  info('Checking API health...');
  const apiHealthy = await checkApiHealth(apiBaseUrl);
  results.push({
    name: 'API Service',
    pass: apiHealthy,
    error: apiHealthy ? null : 'API not responding'
  });
  
  if (apiHealthy) {
    success('API service is running');
  } else {
    error('API service is not responding');
    error('Make sure the API server is running: npm run start:dev');
    printSummary(results);
    process.exit(1);
  }
  
  // Check 2: Supabase Connection
  info('Checking Supabase database connection...');
  const supabaseHealth = await checkSupabaseHealth(apiBaseUrl);
  const supabaseReady = supabaseHealth.overall?.ready || false;
  results.push({
    name: 'Supabase Database',
    pass: supabaseReady,
    error: supabaseReady ? null : supabaseHealth.error || 'Database connection failed'
  });
  
  if (supabaseReady) {
    success('Supabase database connected');
    info(`  Provider: ${supabaseHealth.database?.provider || 'Unknown'}`);
    info(`  Tables: ${supabaseHealth.database?.tables?.count || 0}`);
    info(`  Extensions: ${supabaseHealth.database?.extensions?.success ? 'OK' : 'Missing'}`);
  } else {
    error('Supabase database connection failed');
    if (supabaseHealth.error) {
      warning(`  Error: ${supabaseHealth.error}`);
    }
  }
  
  // Check 3: BoG Compliance
  info('Checking BoG compliance systems...');
  const bogComplianceReady = supabaseHealth.bogCompliance?.operational || false;
  results.push({
    name: 'BoG Compliance',
    pass: bogComplianceReady,
    error: bogComplianceReady ? null : 'Compliance systems not operational'
  });
  
  if (bogComplianceReady) {
    success('BoG compliance systems operational');
    info(`  Audit Logging: ${supabaseHealth.bogCompliance?.auditLoggingEnabled ? 'Enabled' : 'Disabled'}`);
    info(`  Cutoff Monitoring: ${supabaseHealth.cutoffMonitoring?.operational ? 'Active' : 'Inactive'}`);
  } else {
    error('BoG compliance systems not ready');
  }
  
  // Check 4: Demo Data
  info('Checking demo data availability...');
  const demoReady = await checkDemoReady(apiBaseUrl);
  const demoDataReady = demoReady.overall || false;
  results.push({
    name: 'Demo Data',
    pass: demoDataReady,
    error: demoDataReady ? null : 'Demo data not available'
  });
  
  if (demoDataReady) {
    success('Demo data available');
    if (demoReady.data) {
      info(`  Users: ${demoReady.data.userCount}`);
      info(`  Securities: ${demoReady.data.securityCount}`);
      info(`  Auctions: ${demoReady.data.auctionCount}`);
      info(`  Admins: ${demoReady.data.adminCount}`);
    }
  } else {
    error('Demo data not ready');
    if (demoReady.recommendations) {
      demoReady.recommendations.forEach(rec => {
        warning(`  ${rec}`);
      });
    }
  }
  
  // Check 5: Web Application
  info('Checking web application...');
  try {
    const webResponse = await axios.get('http://localhost:3000', { timeout: 5000 });
    const webReady = webResponse.status === 200;
    results.push({
      name: 'Web Application',
      pass: webReady,
      error: webReady ? null : 'Web app not responding'
    });
    
    if (webReady) {
      success('Web application is running');
    } else {
      error('Web application not responding');
      error('Make sure the web server is running: npm run dev');
    }
  } catch (error) {
    results.push({
      name: 'Web Application',
      pass: false,
      error: 'Web app not responding'
    });
    error('Web application not responding');
    error('Make sure the web server is running: npm run dev');
  }
  
  // Print final summary
  printSummary(results);
  
  // Exit with appropriate code
  const allChecksPass = results.every(r => r.pass);
  process.exit(allChecksPass ? 0 : 1);
}

// Handle command line arguments
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  log('Constant Treasury Demo Verification Script', 'cyan');
  log('\nUsage:', 'blue');
  log('  npm run demo:verify', 'blue');
  log('  node scripts/demo-verify.js', 'blue');
  log('\nOptions:', 'blue');
  log('  --help, -h     Show this help message', 'blue');
  log('  --quiet, -q    Minimal output', 'blue');
  log('\nEnvironment Variables:', 'blue');
  log('  API_BASE_URL   API server URL (default: http://localhost:3001)', 'blue');
  log('\nExit Codes:', 'blue');
  log('  0  All checks passed', 'green');
  log('  1  Some checks failed', 'red');
  process.exit(0);
}

if (args.includes('--quiet') || args.includes('-q')) {
  // Override console.log for quiet mode
  const originalLog = console.log;
  console.log = (...args) => {
    if (args[0] && (args[0].includes('✅') || args[0].includes('❌'))) {
      originalLog.apply(console, args);
    }
  };
}

// Run the verification
if (require.main === module) {
  main().catch(error => {
    error(`Verification failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = {
  main,
  checkApiHealth,
  checkSupabaseHealth,
  checkDemoReady
};
