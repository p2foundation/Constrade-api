import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🔐 Resetting admin user passwords...');

  const newPassword = 'Admin@2024!';
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update hanson.peprah@constantcap.com.gh password
  const hanson = await prisma.user.updateMany({
    where: {
      email: 'hanson.peprah@constantcap.com.gh',
    },
    data: {
      password: hashedPassword,
    },
  });

  console.log(`✅ Updated ${hanson.count} user(s) with email hanson.peprah@constantcap.com.gh`);

  // Update support.it@constantcap.com.gh password
  const support = await prisma.user.updateMany({
    where: {
      email: 'support.it@constantcap.com.gh',
    },
    data: {
      password: hashedPassword,
    },
  });

  console.log(`✅ Updated ${support.count} user(s) with email support.it@constantcap.com.gh`);

  // Verify the updates
  const hansonUser = await prisma.user.findUnique({
    where: { email: 'hanson.peprah@constantcap.com.gh' },
    select: { email: true, role: true, firstName: true, lastName: true },
  });

  const supportUser = await prisma.user.findUnique({
    where: { email: 'support.it@constantcap.com.gh' },
    select: { email: true, role: true, firstName: true, lastName: true },
  });

  console.log('\n📊 Admin Users with Reset Passwords:');
  console.log('─────────────────────────────────────────────────────');
  console.log(`🔑 New Password: ${newPassword}`);
  console.log('─────────────────────────────────────────────────────');
  
  if (hansonUser) {
    console.log(`\n✅ ${hansonUser.email}`);
    console.log(`   Name: ${hansonUser.firstName} ${hansonUser.lastName}`);
    console.log(`   Role: ${hansonUser.role}`);
    console.log(`   Password: ${newPassword}`);
  } else {
    console.log(`\n❌ hanson.peprah@constantcap.com.gh not found in database`);
  }

  if (supportUser) {
    console.log(`\n✅ ${supportUser.email}`);
    console.log(`   Name: ${supportUser.firstName} ${supportUser.lastName}`);
    console.log(`   Role: ${supportUser.role}`);
    console.log(`   Password: ${newPassword}`);
  } else {
    console.log(`\n❌ support.it@constantcap.com.gh not found in database`);
  }

  console.log('\n─────────────────────────────────────────────────────');
  console.log('✨ Admin passwords reset successfully!');
  console.log('\n📝 Login credentials:');
  console.log(`   Email: hanson.peprah@constantcap.com.gh OR support.it@constantcap.com.gh`);
  console.log(`   Password: ${newPassword}`);
}

main()
  .catch((e) => {
    console.error('❌ Error resetting admin passwords:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
