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

// Create test admin user and test endpoints
async function createTestAdminAndTest() {
  console.log('🔧 Creating test admin user...\n');

  try {
    // Step 1: Register a new user
    console.log('1. Registering new user...');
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
      email: 'test.admin@constantcap.com.gh',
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

    console.log('✅ User registered successfully\n');

    // Step 2: Login to get JWT token
    console.log('2. Logging in as new user...');
    const loginOptions = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/v1/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const loginData = {
      email: 'test.admin@constantcap.com.gh',
      password: 'TestPassword123!'
    };

    const loginResponse = await makeRequest(loginOptions, loginData);
    
    if (loginResponse.statusCode !== 200) {
      console.log('❌ Login failed:', loginResponse.body);
      return;
    }

    const accessToken = loginResponse.body.accessToken;
    console.log('✅ Login successful, got JWT token\n');

    console.log('🧪 Testing Admin Trading Endpoints...\n');

    // Step 3: Test trading stats endpoint
    console.log('3. Testing /api/v1/admin/trading/stats...');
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
    if (statsResponse.statusCode === 403) {
      console.log('❌ Access forbidden - user needs admin role');
    } else {
      console.log('Response:', JSON.stringify(statsResponse.body, null, 2));
    }
    console.log('');

    console.log('✅ Test completed! The user needs SUPER_ADMIN role to access trading endpoints.');
    console.log('💡 To fix this, update the user role in the database:');
    console.log('   UPDATE "User" SET role = "SUPER_ADMIN" WHERE email = "test.admin@constantcap.com.gh"');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the test
createTestAdminAndTest();
