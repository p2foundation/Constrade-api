import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function checkPassword() {
  const email = 'hanson.peprah@constantcap.com.gh';
  
  console.log('🔍 Checking password for:', email, '\n');
  
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      console.log('❌ User not found!');
      return;
    }

    console.log('✅ User found:');
    console.log('   Email:', user.email);
    console.log('   Name:', user.firstName, user.lastName);
    console.log('   Role:', user.role);
    console.log('   Status:', user.status);
    console.log('   Password hash:', user.password.substring(0, 30) + '...');
    console.log('\n🔐 Testing passwords:\n');

    const passwords = [
      'Admin@2024!',
      'Admin@2024',
      'admin@2024!',
      'admin@2024',
    ];

    for (const pwd of passwords) {
      const match = await bcrypt.compare(pwd, user.password);
      if (match) {
        console.log(`✅ ✅ ✅ MATCH: "${pwd}"`);
      } else {
        console.log(`❌ No match: "${pwd}"`);
      }
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPassword();
