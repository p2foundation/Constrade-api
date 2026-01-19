import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function resetPassword() {
  const email = 'hanson.peprah@constantcap.com.gh';
  const newPassword = 'Admin@2024!';
  
  console.log('🔐 Resetting admin password...\n');
  
  // Generate hash
  const hash = await bcrypt.hash(newPassword, 10);
  
  // Update password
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
  console.log('─────────────────────────────────────────────────────');
  console.log(`   User: ${user.firstName} ${user.lastName}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Role: ${user.role}`);
  console.log(`   New Password: ${newPassword}`);
  console.log('─────────────────────────────────────────────────────');
  console.log('\n🎯 Next steps:');
  console.log('1. Go to http://localhost:3000/login');
  console.log(`2. Login with:`);
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${newPassword}`);
  console.log('3. You should see "Admin Dashboard" in user menu');
  console.log('\n✨ Done!');
}

resetPassword()
  .catch((e) => {
    console.error('❌ Error:', e.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
