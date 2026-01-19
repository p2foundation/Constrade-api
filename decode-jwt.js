const axios = require('axios');
const jwt = require('jsonwebtoken');

const API_BASE_URL = 'http://localhost:3001/api/v1';

async function decodeFreshJwt() {
  console.log('🔍 Getting Fresh JWT Token and Decoding...\n');

  try {
    // Get fresh token from login
    console.log('🔐 Getting fresh token...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test.admin@constantcap.com.gh',
      password: 'password123',
    });

    const freshToken = loginResponse.data.accessToken;
    console.log('✅ Fresh token obtained');
    console.log(`Token length: ${freshToken.length}\n`);

    // Decode the fresh token
    const decoded = jwt.decode(freshToken);
    
    console.log('✅ Fresh JWT Payload:');
    console.log(JSON.stringify(decoded, null, 2));
    
    console.log('\n🔍 Analysis:');
    console.log(`• User ID (sub): ${decoded.sub}`);
    console.log(`• Email: ${decoded.email}`);
    console.log(`• Role field present: ${decoded.role ? 'Yes' : 'No'}`);
    console.log(`• Role value: ${decoded.role || 'MISSING'}`);
    
    if (!decoded.role) {
      console.log('\n❌ ISSUE: Fresh token still missing role field!');
      console.log('The auth service changes may not have been applied correctly.');
    } else {
      console.log('\n✅ SUCCESS: Fresh token includes role field!');
      console.log('The issue must be in the RolesGuard or elsewhere.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

decodeFreshJwt();
