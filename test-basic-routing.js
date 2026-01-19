const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api/v1';

async function testBasicRouting() {
  console.log('🧪 Testing Basic Admin Trading Controller Routing...\n');

  try {
    // Test 1: Unguarded ping endpoint
    console.log('🔍 Step 1: Testing unguarded ping endpoint...');
    try {
      const pingResponse = await axios.get(`${API_BASE_URL}/admin/trading-test/ping`);
      console.log('✅ Unguarded endpoint works:');
      console.log('Response:', pingResponse.data);
    } catch (error) {
      console.log('❌ Unguarded endpoint failed:');
      console.log('Status:', error.response?.status);
      console.log('Error:', error.response?.data);
      console.log('This indicates a fundamental routing or module registration issue.\n');
      return;
    }

    // Test 2: Check if backend server recognizes the guarded endpoint
    console.log('\n🔍 Step 2: Testing guarded endpoint (should return 401 if routing works)...');
    try {
      const statsResponse = await axios.get(`${API_BASE_URL}/admin/trading/stats`);
      console.log('✅ Guarded endpoint unexpectedly worked (no authentication required)');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Guarded endpoint returns 401 - routing works, authentication is active');
        console.log('This confirms the issue is with authentication, not routing.\n');
      } else {
        console.log('❌ Guarded endpoint failed with unexpected error:');
        console.log('Status:', error.response?.status);
        console.log('Error:', error.response?.data);
      }
    }

    console.log('\n🎯 Conclusion:');
    console.log('If the unguarded test works and guarded returns 401, then:');
    console.log('✅ Routing is working correctly');
    console.log('✅ Controller is properly registered');
    console.log('❌ Authentication pipeline has issues');
    console.log('\nNext steps: Check AuthModule configuration and JWT strategy registration.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testBasicRouting();
