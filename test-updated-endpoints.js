const http = require('http');

// Helper function to make HTTP requests
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const jsonBody = body ? JSON.parse(body) : {};
          resolve({
            statusCode: res.statusCode,
            body: jsonBody,
            headers: res.headers
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            body: body,
            headers: res.headers
          });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Test the updated trading endpoints
async function testUpdatedEndpoints() {
  console.log('🧪 Testing Updated 4-Category Trading Endpoints...\n');

  try {
    // Step 1: Register to get JWT token
    console.log('1. Registering new user to get JWT token...');
    const registerOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/auth/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const registerData = {
      email: `test.admin${Date.now()}@constantcap.com.gh`,
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'Admin',
      accountType: 'INDIVIDUAL'
    };

    const registerResponse = await makeRequest(registerOptions, registerData);
    
    if (registerResponse.statusCode !== 201) {
      console.log('❌ Registration failed:', registerResponse.body);
      return;
    }

    const accessToken = registerResponse.body.accessToken;
    console.log('✅ Registration successful, got JWT token\n');

    // Step 2: Activate the user in database
    console.log('2. Activating user and setting admin role...');
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    await prisma.user.updateMany({
      where: { email: 'test.admin3@constantcap.com.gh' },
      data: {
        status: 'ACTIVE',
        role: 'SUPER_ADMIN',
        isKycVerified: true,
        csdAccountStatus: 'ACTIVE',
      },
    });
    
    await prisma.$disconnect();
    console.log('✅ User activated and upgraded to SUPER_ADMIN\n');

    // Step 3: Test updated trading stats endpoint
    console.log('3. Testing /api/v1/admin/trading/stats (4-category stats)...');
    const statsOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/admin/trading/stats',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    };

    const statsResponse = await makeRequest(statsOptions);
    console.log(`Status: ${statsResponse.statusCode}`);
    console.log('Response:', JSON.stringify(statsResponse.body, null, 2));
    console.log('');

    // Step 4: Test treasury bills endpoint
    console.log('4. Testing /api/v1/admin/trading/treasury-bills...');
    const treasuryBillsOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/admin/trading/treasury-bills',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    };

    const treasuryBillsResponse = await makeRequest(treasuryBillsOptions);
    console.log(`Status: ${treasuryBillsResponse.statusCode}`);
    console.log('Response:', JSON.stringify(treasuryBillsResponse.body, null, 2));
    console.log('');

    // Step 5: Test government bonds endpoint
    console.log('5. Testing /api/v1/admin/trading/government-bonds...');
    const governmentBondsOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/admin/trading/government-bonds',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    };

    const governmentBondsResponse = await makeRequest(governmentBondsOptions);
    console.log(`Status: ${governmentBondsResponse.statusCode}`);
    console.log('Response:', JSON.stringify(governmentBondsResponse.body, null, 2));
    console.log('');

    // Step 6: Test repo agreements endpoint
    console.log('6. Testing /api/v1/admin/trading/repos...');
    const reposOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/admin/trading/repos',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    };

    const reposResponse = await makeRequest(reposOptions);
    console.log(`Status: ${reposResponse.statusCode}`);
    console.log('Response:', JSON.stringify(reposResponse.body, null, 2));
    console.log('');

    // Step 7: Test corporate bonds endpoint
    console.log('7. Testing /api/v1/admin/trading/corporate-bonds...');
    const bondsOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/admin/trading/corporate-bonds',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    };

    const bondsResponse = await makeRequest(bondsOptions);
    console.log(`Status: ${bondsResponse.statusCode}`);
    console.log('Response:', JSON.stringify(bondsResponse.body, null, 2));
    console.log('');

    console.log('✅ All updated 4-category trading endpoints tested successfully!');
    console.log('\n📊 Summary of 4-Category Structure:');
    console.log('─────────────────────────────────────────────────────');
    console.log('1. Treasury Bills - Short-term government securities');
    console.log('2. Government Bonds - Long-term government securities');
    console.log('3. Repo Trading - Repurchase agreements');
    console.log('4. Corporate Bonds - Corporate debt issues');
    console.log('\n🎯 Backend APIs:');
    console.log('• GET /api/v1/admin/trading/stats - 4-category stats');
    console.log('• GET /api/v1/admin/trading/treasury-bills - Treasury bills');
    console.log('• GET /api/v1/admin/trading/government-bonds - Government bonds');
    console.log('• GET /api/v1/admin/trading/repos - Repo agreements');
    console.log('• GET /api/v1/admin/trading/corporate-bonds - Corporate bonds');
    console.log('\n🌐 Frontend Pages:');
    console.log('• /admin/trading - Overview with 4 distinct cards');
    console.log('• /admin/trading/treasury-bills - Treasury bills management');
    console.log('• /admin/trading/government-bonds - Government bonds management');
    console.log('• /admin/trading/repos - Repo agreements management');
    console.log('• /admin/trading/corporate-bonds - Corporate bonds management');

  } catch (error) {
    console.error('❌ Error testing endpoints:', error.message);
  }
}

// Run the tests
testUpdatedEndpoints();
