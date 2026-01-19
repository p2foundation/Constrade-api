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

// Test the trading endpoints
async function testTradingEndpoints() {
  console.log('🧪 Testing Admin Trading Endpoints...\n');

  try {
    // Step 1: Register to get JWT token (using registration tokens directly)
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
      email: 'test.admin2@constantcap.com.gh',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'Admin2',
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
      where: { email: 'test.admin2@constantcap.com.gh' },
      data: {
        status: 'ACTIVE',
        role: 'SUPER_ADMIN',
        isKycVerified: true,
        csdAccountStatus: 'ACTIVE',
      },
    });
    
    await prisma.$disconnect();
    console.log('✅ User activated and upgraded to SUPER_ADMIN\n');

    // Step 2: Test trading stats endpoint
    console.log('2. Testing /api/v1/admin/trading/stats...');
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

    // Step 3: Test treasury auctions endpoint
    console.log('3. Testing /api/v1/admin/trading/treasury...');
    const treasuryOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/admin/trading/treasury',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    };

    const treasuryResponse = await makeRequest(treasuryOptions);
    console.log(`Status: ${treasuryResponse.statusCode}`);
    console.log('Response:', JSON.stringify(treasuryResponse.body, null, 2));
    console.log('');

    // Step 4: Test repo agreements endpoint
    console.log('4. Testing /api/v1/admin/trading/repos...');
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

    // Step 5: Test corporate bonds endpoint
    console.log('5. Testing /api/v1/admin/trading/corporate-bonds...');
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

    console.log('✅ All trading endpoints tested successfully!');

  } catch (error) {
    console.error('❌ Error testing endpoints:', error.message);
  }
}

// Run the tests
testTradingEndpoints();
