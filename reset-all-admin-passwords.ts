import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function resetAllAdminPasswords() {
  const newPassword = 'Admin@2024!';
  
  console.log('🔐 Resetting all admin passwords...\n');
  
  // Generate hash
  const hash = await bcrypt.hash(newPassword, 10);
  
  const admins = [
    'hanson.peprah@constantcap.com.gh',
    'support.it@constantcap.com.gh',
  ];

  for (const email of admins) {
    try {
      const user = await prisma.user.update({
        where: { email },
        data: { password: hash },
        select: {
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        }
      });

      console.log('✅ Password reset successful!');
      console.log(`   User: ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log('');
    } catch (error: any) {
      console.log(`❌ Failed to reset ${email}`);
      console.log(`   Error: ${error.message}`);
      console.log('');
    }
  }

  console.log('─────────────────────────────────────────────────────');
  console.log('🎯 Login Credentials:');
  console.log('─────────────────────────────────────────────────────');
  console.log(`   Password for ALL admins: ${newPassword}`);
  console.log('');
  console.log('   Emails:');
  for (const email of admins) {
    console.log(`   - ${email}`);
  }
  console.log('─────────────────────────────────────────────────────');
  console.log('\n📝 Next steps:');
  console.log('1. Go to http://localhost:3000/login');
  console.log('2. Login with any admin email');
  console.log(`3. Password: ${newPassword}`);
  console.log('4. You should see "Admin Dashboard" in user menu');
  console.log('\n✨ Done!');
}

resetAllAdminPasswords()
  .catch((e) => {
    console.error('❌ Error:', e.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
