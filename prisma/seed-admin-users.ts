import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Updating admin user roles...');

  // Update hanson.peprah@constantcap.com.gh to SUPER_ADMIN
  const hanson = await prisma.user.updateMany({
    where: {
      email: 'hanson.peprah@constantcap.com.gh',
    },
    data: {
      role: 'SUPER_ADMIN',
    },
  });

  console.log(`✅ Updated ${hanson.count} user(s) with email hanson.peprah@constantcap.com.gh to SUPER_ADMIN`);

  // Update support.it@constantcap.com.gh to DEVELOPER
  const support = await prisma.user.updateMany({
    where: {
      email: 'support.it@constantcap.com.gh',
    },
    data: {
      role: 'DEVELOPER',
    },
  });

  console.log(`✅ Updated ${support.count} user(s) with email support.it@constantcap.com.gh to DEVELOPER`);

  // Verify the updates
  const hansonUser = await prisma.user.findUnique({
    where: { email: 'hanson.peprah@constantcap.com.gh' },
    select: { email: true, role: true, firstName: true, lastName: true },
  });

  const supportUser = await prisma.user.findUnique({
    where: { email: 'support.it@constantcap.com.gh' },
    select: { email: true, role: true, firstName: true, lastName: true },
  });

  console.log('\n📊 Current Admin Users:');
  console.log('─────────────────────────────────────────────────────');
  
  if (hansonUser) {
    console.log(`✅ ${hansonUser.email}`);
    console.log(`   Name: ${hansonUser.firstName} ${hansonUser.lastName}`);
    console.log(`   Role: ${hansonUser.role}`);
  } else {
    console.log(`❌ hanson.peprah@constantcap.com.gh not found in database`);
    console.log(`   Please register this user first!`);
  }

  console.log('');

  if (supportUser) {
    console.log(`✅ ${supportUser.email}`);
    console.log(`   Name: ${supportUser.firstName} ${supportUser.lastName}`);
    console.log(`   Role: ${supportUser.role}`);
  } else {
    console.log(`❌ support.it@constantcap.com.gh not found in database`);
    console.log(`   Please register this user first!`);
  }

  console.log('─────────────────────────────────────────────────────');
  console.log('\n✨ Admin roles updated successfully!');
  console.log('\n📝 Next steps:');
  console.log('1. Logout from the frontend');
  console.log('2. Login again with the admin account');
  console.log('3. Check the user dropdown menu for "Admin Dashboard" link');
}

main()
  .catch((e) => {
    console.error('❌ Error updating admin roles:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
