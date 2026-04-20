const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createTestUser() {
  console.log('🔧 Creating test user...');

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('digimas@14', 10);

    // Create or update the user
    const user = await prisma.user.upsert({
      where: { email: 'hanson.peprah@constantcap.com.gh' },
      update: {
        password: hashedPassword,
        firstName: 'Hanson',
        lastName: 'Peprah',
        status: 'ACTIVE',
        role: 'SUPER_ADMIN',
        accountType: 'INDIVIDUAL',
      },
      create: {
        email: 'hanson.peprah@constantcap.com.gh',
        password: hashedPassword,
        firstName: 'Hanson',
        lastName: 'Peprah',
        status: 'ACTIVE',
        role: 'SUPER_ADMIN',
        accountType: 'INDIVIDUAL',
      },
    });

    console.log('✅ User created/updated successfully:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.firstName} ${user.lastName}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('\n📝 You can now login with:');
    console.log('   Email: hanson.peprah@constantcap.com.gh');
    console.log('   Password: digimas@14');

  } catch (error) {
    console.error('❌ Error creating user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();
