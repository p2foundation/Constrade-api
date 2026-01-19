import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearUsers() {
  console.log('🗑️  Clearing all users from database...\n');
  
  try {
    const result = await prisma.user.deleteMany({});
    console.log(`✅ Deleted ${result.count} users successfully!`);
    console.log('\n💡 You can now register a new user at http://localhost:3000/register');
  } catch (error: any) {
    console.error('❌ Error clearing users:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

clearUsers();
