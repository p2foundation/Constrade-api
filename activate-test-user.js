const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function activateTestUser() {
  try {
    console.log('🔧 Activating test admin user...');

    // Update the test user to be active and have SUPER_ADMIN role
    const result = await prisma.user.updateMany({
      where: {
        email: 'test.admin@constantcap.com.gh',
      },
      data: {
        status: 'ACTIVE',
        role: 'SUPER_ADMIN',
        isKycVerified: true, // Also set KYC as verified for trading
        csdAccountStatus: 'ACTIVE', // Set CSD account as active
      },
    });

    console.log(`✅ Updated ${result.count} user(s)`);

    // Verify the update
    const user = await prisma.user.findUnique({
      where: {
        email: 'test.admin@constantcap.com.gh',
      },
      select: {
        email: true,
        status: true,
        role: true,
        isKycVerified: true,
        csdAccountStatus: true,
        firstName: true,
        lastName: true,
      },
    });

    if (user) {
      console.log('\n📊 User Details:');
      console.log('─────────────────────────────────────────────────────');
      console.log(`✅ Email: ${user.email}`);
      console.log(`   Name: ${user.firstName} ${user.lastName}`);
      console.log(`   Status: ${user.status}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   KYC Verified: ${user.isKycVerified}`);
      console.log(`   CSD Account Status: ${user.csdAccountStatus}`);
    } else {
      console.log('❌ User not found');
    }

  } catch (error) {
    console.error('❌ Error activating user:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

activateTestUser();
