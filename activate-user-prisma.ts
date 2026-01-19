import { PrismaClient, UserStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function activateUser() {
  try {
    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: 'support.it@constantcap.com.gh' },
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log(`📋 Found user: ${user.email}`);
    console.log(`📋 Current status: ${user.status}`);

    // Update status to ACTIVE
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { status: UserStatus.ACTIVE },
    });

    console.log(`✅ User activated successfully!`);
    console.log(`📋 New status: ${updatedUser.status}`);
    console.log(`📋 User can now log in`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

activateUser();
