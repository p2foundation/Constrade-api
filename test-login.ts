import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function testLogin() {
  const email = 'hanson.peprah@constantcap.com.gh';
  
  console.log('🔍 Checking login credentials...\n');
  
  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    select: { 
      id: true,
      email: true, 
      password: true,
      role: true,
      firstName: true,
      lastName: true,
      status: true,
      isEmailVerified: true,
    }
  });

  if (!user) {
    console.log('❌ User not found!');
    console.log(`   Email: ${email}`);
    console.log('\n💡 Solution: Register this user first at http://localhost:3000/register');
    console.log('   Then run: npx ts-node prisma/seed-admin-users.ts');
    return;
  }

  console.log('✅ User found!');
  console.log('─────────────────────────────────────────────────────');
  console.log(`   Email: ${user.email}`);
  console.log(`   Name: ${user.firstName} ${user.lastName}`);
  console.log(`   Role: ${user.role}`);
  console.log(`   Status: ${user.status}`);
  console.log(`   Email Verified: ${user.isEmailVerified}`);
  console.log(`   Password Hash: ${user.password.substring(0, 30)}...`);
  console.log('─────────────────────────────────────────────────────');
  
  // Test common passwords
  const testPasswords = [
    'Test123!',
    'Password123!',
    'Admin123!',
    'Hanson123!',
    'Constant123!',
    'Welcome123!',
    'Ghana123!',
  ];

  console.log('\n🔐 Testing common passwords...\n');
  
  let found = false;
  for (const password of testPasswords) {
    const match = await bcrypt.compare(password, user.password);
    if (match) {
      console.log(`✅ ✅ ✅ MATCH FOUND: "${password}" ✅ ✅ ✅`);
      console.log('\n🎉 Success! Use this password to login:');
      console.log('─────────────────────────────────────────────────────');
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${password}`);
      console.log('─────────────────────────────────────────────────────');
      found = true;
      break;
    } else {
      console.log(`   ❌ "${password}" - No match`);
    }
  }

  if (!found) {
    console.log('\n❌ None of the common passwords match.');
    console.log('\n💡 Solutions:');
    console.log('─────────────────────────────────────────────────────');
    console.log('1. Try to remember your password');
    console.log('2. Reset password:');
    console.log('   node -e "const bcrypt = require(\'bcrypt\'); console.log(bcrypt.hashSync(\'NewPassword123!\', 10));"');
    console.log('   Then update in Prisma Studio');
    console.log('3. Create new user at http://localhost:3000/register');
    console.log('─────────────────────────────────────────────────────');
  }
}

testLogin()
  .catch((e) => {
    console.error('❌ Error:', e.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
