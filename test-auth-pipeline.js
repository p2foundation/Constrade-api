const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api/v1';

async function testAuthPipeline() {
  console.log('🧪 Testing Complete Authentication Pipeline...\n');

  try {
    // Step 1: Get fresh JWT token and decode it
    console.log('🔐 Step 1: Getting fresh JWT token...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test.admin@constantcap.com.gh',
      password: 'password123',
    });

    const freshToken = loginResponse.data.accessToken;
    console.log('✅ Fresh token obtained');
    console.log(`Token length: ${freshToken.length}`);
    
    // Decode the fresh token to verify it has role
    const jwt = require('jsonwebtoken');
    const decoded = jwt.decode(freshToken);
    console.log('✅ Token payload:', { sub: decoded.sub, email: decoded.email, role: decoded.role });
    
    if (!decoded.role) {
      console.log('❌ Token still missing role field - auth service changes not applied');
      return;
    }

    const headers = {
      'Authorization': `Bearer ${freshToken}`,
      'Content-Type': 'application/json',
    };

    // Step 2: Test the unguarded endpoint to verify routing works
    console.log('\n🔍 Step 2: Testing unguarded endpoint...');
    try {
      const pingResponse = await axios.get(`${API_BASE_URL}/admin/trading-test/ping`);
      console.log('✅ Unguarded endpoint works:', pingResponse.data.message);
    } catch (error) {
      console.log('❌ Unguarded endpoint failed - routing issue');
      return;
    }

    // Step 3: Test with just JwtAuthGuard (no RolesGuard)
    console.log('\n🔍 Step 3: Testing with minimal JWT guard...');
    try {
      // Create a simple test endpoint with only JwtAuthGuard
      const testResponse = await axios.get(`${API_BASE_URL}/admin/trading-stats`, { headers });
      console.log('✅ JWT-only endpoint works');
    } catch (error) {
      console.log('❌ JWT-only endpoint failed:', error.response?.status, error.response?.data?.message);
    }

    // Step 4: Test the full guarded endpoint
    console.log('\n🔍 Step 4: Testing full authentication (JWT + Roles)...');
    try {
      const statsResponse = await axios.get(`${API_BASE_URL}/admin/trading/stats`, { headers });
      console.log('✅ Full authentication works!');
      console.log('Stats response keys:', Object.keys(statsResponse.data));
    } catch (error) {
      console.log('❌ Full authentication failed:', error.response?.status, error.response?.data?.message);
      
      // Check if we're getting any debug output in backend logs
      console.log('\n🔍 If no debug logs appear in backend terminal, the authentication pipeline is not running at all.');
      console.log('This indicates a fundamental configuration issue beyond guards.');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testAuthPipeline();
