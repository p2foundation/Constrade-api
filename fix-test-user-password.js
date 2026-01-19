const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function fixTestUserPassword() {
  console.log('🔧 Fixing test user password with proper bcrypt hash...\n');

  try {
    // Hash the password using bcrypt
    const plainPassword = 'password123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    
    console.log(`✅ Password hashed: ${hashedPassword.substring(0, 20)}...`);

    // Update the test admin user's password
    const updatedUser = await prisma.user.update({
      where: { email: 'test.admin@constantcap.com.gh' },
      data: { 
        password: hashedPassword,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
      },
    });

    console.log('✅ Test admin user updated:');
    console.log(`   Email: ${updatedUser.email}`);
    console.log(`   Role: ${updatedUser.role}`);
    console.log(`   Status: ${updatedUser.status}`);
    console.log(`   Password: Properly hashed with bcrypt`);

    // Verify the password works by comparing
    const isValid = await bcrypt.compare(plainPassword, hashedPassword);
    console.log(`   Password verification: ${isValid ? '✅ Valid' : '❌ Invalid'}`);

    console.log('\n🎉 Test user credentials are now ready:');
    console.log('   Email: test.admin@constantcap.com.gh');
    console.log('   Password: password123');
    console.log('   Role: SUPER_ADMIN');
    console.log('   Status: ACTIVE');

  } catch (error) {
    console.error('❌ Error fixing password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix
fixTestUserPassword();
