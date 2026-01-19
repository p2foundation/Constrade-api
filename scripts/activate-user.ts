import { PrismaClient, UserStatus } from '@prisma/client';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

async function activateUser() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const prismaService = app.get(PrismaService);

  try {
    // Find the user by email
    const user = await prismaService.user.findUnique({
      where: { email: 'support.it@constantcap.com.gh' },
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log(`📋 Found user: ${user.email}`);
    console.log(`📋 Current status: ${user.status}`);

    // Update user status to ACTIVE
    const updatedUser = await prismaService.user.update({
      where: { id: user.id },
      data: { status: UserStatus.ACTIVE },
    });

    console.log(`✅ User activated successfully!`);
    console.log(`📋 New status: ${updatedUser.status}`);
    console.log(`📋 User can now log in`);

  } catch (error) {
    console.error('❌ Error activating user:', error);
  } finally {
    await app.close();
  }
}

// Run the activation
activateUser();
