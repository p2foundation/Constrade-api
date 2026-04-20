const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function updateTestAdmin() {
  console.log('🔧 Updating test admin user...');

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('digimas@14', 10);

    // Update the user
    const user = await prisma.user.update({
      where: { email: 'test.admin@constantcap.com.gh' },
      data: {
        password: hashedPassword,
        status: 'ACTIVE',
        role: 'SUPER_ADMIN',
      },
    });

    console.log('✅ User updated successfully:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.firstName} ${user.lastName}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('\n📝 You can now login with:');
    console.log('   Email: test.admin@constantcap.com.gh');
    console.log('   Password: digimas@14');

  } catch (error) {
    console.error('❌ Error updating user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateTestAdmin();
