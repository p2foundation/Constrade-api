const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addProspectus() {
  console.log('🔧 Adding prospectus URL to securities...');

  try {
    // Update the first treasury bill with a sample prospectus URL
    const updatedSecurity = await prisma.security.updateMany({
      where: {
        type: 'TREASURY_BILL',
      },
      data: {
        prospectusUrl: 'https://www.bog.govgh/wp-content/uploads/2023/11/Treasury-Bill-Prospectus-Template.pdf',
      },
    });

    console.log(`✅ Updated ${updatedSecurity.count} treasury bills with prospectus URL`);

    // Update corporate bonds with a sample prospectus
    const updatedBonds = await prisma.security.updateMany({
      where: {
        type: 'FIXED_RATE_BOND',
      },
      data: {
        prospectusUrl: 'https://www.bog.govgh/wp-content/uploads/2023/11/Corporate-Bond-Prospectus-Template.pdf',
      },
    });

    console.log(`✅ Updated ${updatedBonds.count} corporate bonds with prospectus URL`);

    console.log('\n✨ Prospectus URLs added successfully!');
    
  } catch (error) {
    console.error('❌ Error adding prospectus URLs:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addProspectus();
