const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  console.log('🔍 Checking existing users in database...\n');

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    console.log(`Found ${users.length} users:`);
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.firstName} ${user.lastName})`);
      console.log(`   Role: ${user.role}, Status: ${user.status}`);
      console.log(`   Created: ${user.createdAt}\n`);
    });

    // Check specifically for the admin user
    const adminUser = await prisma.user.findUnique({
      where: { email: 'hanson.peprah@constantcap.com.gh' },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
      },
    });

    if (adminUser) {
      console.log('✅ Admin user found:');
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Role: ${adminUser.role}`);
      console.log(`   Status: ${adminUser.status}`);
    } else {
      console.log('❌ Admin user not found. Creating one...');
      
      const newAdmin = await prisma.user.create({
        data: {
          email: 'hanson.peprah@constantcap.com.gh',
          password: '$2b$10$examplehashedpassword', // This would be properly hashed in production
          firstName: 'Hanson',
          lastName: 'Peprah',
          role: 'SUPER_ADMIN',
          status: 'ACTIVE',
        },
      });

      console.log('✅ Created admin user:');
      console.log(`   Email: ${newAdmin.email}`);
      console.log(`   Role: ${newAdmin.role}`);
      console.log(`   Status: ${newAdmin.status}`);
    }

  } catch (error) {
    console.error('❌ Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
