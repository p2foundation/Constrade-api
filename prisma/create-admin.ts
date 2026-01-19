import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = 'hanson.peprah@constantcap.com.gh';
  const password = 'Admin@2024!';
  
  console.log('🔐 Creating admin user...\n');
  
  try {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.log('⚠️  User already exists. Updating to SUPER_ADMIN...');
      
      const updatedUser = await prisma.user.update({
        where: { email },
        data: {
          role: 'SUPER_ADMIN',
          status: 'ACTIVE',
          isEmailVerified: true,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
        },
      });

      console.log('✅ User updated successfully!');
      console.log('─────────────────────────────────────────────────────');
      console.log(`   Email: ${updatedUser.email}`);
      console.log(`   Name: ${updatedUser.firstName} ${updatedUser.lastName}`);
      console.log(`   Role: ${updatedUser.role}`);
      console.log(`   Status: ${updatedUser.status}`);
      console.log('─────────────────────────────────────────────────────');
      return;
    }

    // Create new admin user
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName: 'Hanson',
        lastName: 'Peprah',
        role: 'SUPER_ADMIN',
        accountType: 'INDIVIDUAL',
        status: 'ACTIVE',
        isEmailVerified: true,
        isPhoneVerified: false,
        isKycVerified: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
      },
    });

    console.log('✅ Admin user created successfully!');
    console.log('─────────────────────────────────────────────────────');
    console.log(`   Email: ${user.email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Name: ${user.firstName} ${user.lastName}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('─────────────────────────────────────────────────────');
    console.log('\n🎉 You can now login at http://localhost:3000/login');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
  } catch (error: any) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
