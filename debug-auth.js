const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api/v1';

async function debugAuth() {
  console.log('🔍 Debugging Authentication Issue...\n');

  try {
    // Step 1: Login and examine the token
    console.log('🔐 Step 1: Testing login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test.admin@constantcap.com.gh',
      password: 'password123',
    });

    console.log('✅ Login successful');
    console.log('Full login response:', JSON.stringify(loginResponse.data, null, 2));
    
    const token = loginResponse.data.access_token || loginResponse.data.token || loginResponse.data.accessToken;
    
    if (!token) {
      console.log('❌ No token found in login response');
      return;
    }
    
    console.log(`Token length: ${token.length}`);
    console.log(`Token starts with: ${token.substring(0, 20)}...`);
    console.log(`Full token: ${token}\n`);

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // Step 2: Test a simple auth endpoint first
    console.log('🔍 Step 2: Testing basic auth endpoint...');
    try {
      const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, { headers });
      console.log('✅ Profile endpoint works');
      console.log(`User: ${profileResponse.data.email}, Role: ${profileResponse.data.role}\n`);
    } catch (error) {
      console.log('❌ Profile endpoint failed:', error.response?.data?.message || error.message);
      console.log('This suggests the token itself is invalid\n');
      return;
    }

    // Step 3: Test existing working admin endpoint
    console.log('🔍 Step 3: Testing existing admin endpoint...');
    try {
      const usersResponse = await axios.get(`${API_BASE_URL}/admin/users`, { headers });
      console.log('✅ Admin users endpoint works\n');
    } catch (error) {
      console.log('❌ Admin users endpoint failed:', error.response?.data?.message || error.message);
      console.log('This suggests admin access is the issue\n');
    }

    // Step 4: Test the problematic trading stats endpoint with detailed error
    console.log('🔍 Step 4: Testing trading stats endpoint...');
    try {
      const statsResponse = await axios.get(`${API_BASE_URL}/admin/trading/stats`, { headers });
      console.log('✅ Trading stats endpoint works!');
      console.log('Stats:', JSON.stringify(statsResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Trading stats failed:');
      console.log('Status:', error.response?.status);
      console.log('Error:', error.response?.data);
      console.log('Full error:', error.message);
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

debugAuth();
