import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking all users in database...\n');

  // Get all users
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      accountType: true,
    },
  });

  console.log(`Found ${users.length} users:\n`);
  users.forEach((user, index) => {
    console.log(`${index + 1}. ${user.email}`);
    console.log(`   Name: ${user.firstName} ${user.lastName}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Account Type: ${user.accountType}\n`);
  });

  // Reset password for all users to a single known password
  const newPassword = 'Admin@2024!';
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  console.log('🔐 Resetting all user passwords...\n');

  for (const user of users) {
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });
    console.log(`✅ Reset password for: ${user.email}`);
  }

  console.log('\n─────────────────────────────────────────────────────');
  console.log('✨ All passwords have been reset!');
  console.log('─────────────────────────────────────────────────────');
  console.log(`\n🔑 New Password for ALL users: ${newPassword}`);
  console.log('\n📝 You can now login with any of these emails:');
  users.forEach((user) => {
    console.log(`   - ${user.email}`);
  });
  console.log(`\n   Password: ${newPassword}`);
  console.log('─────────────────────────────────────────────────────\n');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
