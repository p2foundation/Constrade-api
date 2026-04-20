const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedRealWorldData() {
  console.log('🏦 Seeding real-world Ghana fixed income data...\n');

  // ─── 1. Securities (BoG Treasury Bills & Bonds) ───────────────────────────
  const securities = [
    { name: '91-Day Treasury Bill', code: 'TBILL-91D', type: 'TREASURY_BILL', issueDate: new Date('2025-01-06'), maturityDate: new Date('2025-04-07'), faceValue: 100, minDenomination: 100, issuerName: 'Republic of Ghana', sector: 'Government', couponRate: null, prospectusUrl: 'https://www.bog.gov.gh/treasury-bills/' },
    { name: '182-Day Treasury Bill', code: 'TBILL-182D', type: 'TREASURY_BILL', issueDate: new Date('2025-01-06'), maturityDate: new Date('2025-07-07'), faceValue: 100, minDenomination: 100, issuerName: 'Republic of Ghana', sector: 'Government', couponRate: null, prospectusUrl: 'https://www.bog.gov.gh/treasury-bills/' },
    { name: '364-Day Treasury Bill', code: 'TBILL-364D', type: 'TREASURY_BILL', issueDate: new Date('2025-01-06'), maturityDate: new Date('2026-01-05'), faceValue: 100, minDenomination: 100, issuerName: 'Republic of Ghana', sector: 'Government', couponRate: null, prospectusUrl: 'https://www.bog.gov.gh/treasury-bills/' },
    { name: '2-Year Government of Ghana Bond', code: 'GOG-2Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-02-03'), maturityDate: new Date('2027-02-03'), faceValue: 100, minDenomination: 100, couponRate: 21.0, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
    { name: '3-Year Government of Ghana Bond', code: 'GOG-3Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-02-03'), maturityDate: new Date('2028-02-03'), faceValue: 100, minDenomination: 100, couponRate: 22.5, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
    { name: '5-Year Government of Ghana Bond', code: 'GOG-5Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-03-03'), maturityDate: new Date('2030-03-03'), faceValue: 100, minDenomination: 100, couponRate: 24.0, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
    { name: '7-Year Government of Ghana Bond', code: 'GOG-7Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-03-03'), maturityDate: new Date('2032-03-03'), faceValue: 100, minDenomination: 100, couponRate: 25.5, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
    { name: '10-Year Government of Ghana Bond', code: 'GOG-10Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-04-07'), maturityDate: new Date('2035-04-07'), faceValue: 100, minDenomination: 100, couponRate: 26.0, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
    { name: '15-Year Government of Ghana Bond', code: 'GOG-15Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-06-02'), maturityDate: new Date('2040-06-02'), faceValue: 100, minDenomination: 100, couponRate: 27.0, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
    { name: '20-Year Government of Ghana Bond', code: 'GOG-20Y-2025', type: 'TREASURY_BOND', issueDate: new Date('2025-06-02'), maturityDate: new Date('2045-06-02'), faceValue: 100, minDenomination: 100, couponRate: 27.5, issuerName: 'Republic of Ghana', sector: 'Government', prospectusUrl: 'https://www.bog.gov.gh/government-bonds/' },
  ];

  const createdSecurities = {};

  for (const sec of securities) {
    const existing = await prisma.security.findUnique({ where: { code: sec.code } });
    if (existing) {
      await prisma.security.update({ where: { code: sec.code }, data: sec });
      createdSecurities[sec.code] = existing.id;
      console.log(`  ✏️  Updated: ${sec.name} (${sec.code})`);
    } else {
      const created = await prisma.security.create({ data: sec });
      createdSecurities[sec.code] = created.id;
      console.log(`  ✅ Created: ${sec.name} (${sec.code})`);
    }
  }

  // ─── 2. Auction Schedule ──────────────────────────────────────────────────
  const now = new Date();

  function getNextFriday(from, weeksAhead) {
    const d = new Date(from);
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7) + weeksAhead * 7);
    d.setHours(10, 0, 0, 0);
    return d;
  }

  function getSettlementDate(auctionDate) {
    const d = new Date(auctionDate);
    d.setDate(d.getDate() + 3);
    return d;
  }

  function makeAuction(securityCode, auctionDate, status, opts = {}) {
    const announcement = new Date(auctionDate);
    announcement.setDate(announcement.getDate() - 4);
    const biddingOpen = new Date(auctionDate);
    biddingOpen.setDate(biddingOpen.getDate() - 1);
    biddingOpen.setHours(9, 0, 0, 0);
    const biddingClose = new Date(auctionDate);
    biddingClose.setHours(10, 0, 0, 0);

    const targetAmounts = {
      'TBILL-91D': 500_000_000,
      'TBILL-182D': 400_000_000,
      'TBILL-364D': 300_000_000,
    };

    return {
      securityCode,
      auctionCode: `${securityCode}-${auctionDate.toISOString().slice(0, 10)}`,
      auctionDate,
      announcementDate: announcement,
      biddingOpenDate: biddingOpen,
      biddingCloseDate: biddingClose,
      settlementDate: getSettlementDate(auctionDate),
      targetAmount: targetAmounts[securityCode] || 750_000_000,
      minBidAmount: 100,
      maxBidAmount: targetAmounts[securityCode] || 750_000_000,
      status,
      cutoffYield: opts.cutoffYield || null,
      weightedAvgYield: opts.weightedAvgYield || null,
      totalBids: opts.totalBids || 0,
      totalAmount: opts.totalAmount || 0,
    };
  }

  const auctions = [];

  // Past settled auctions (last 4 weeks)
  for (let i = 4; i >= 1; i--) {
    const d = getNextFriday(now, -i);
    auctions.push(makeAuction('TBILL-91D', d, 'SETTLED', {
      cutoffYield: parseFloat((25.0 + Math.random() * 3).toFixed(4)),
      weightedAvgYield: parseFloat((25.5 + Math.random() * 2).toFixed(4)),
      totalBids: Math.floor(20 + Math.random() * 30),
      totalAmount: parseFloat((400_000_000 + Math.random() * 300_000_000).toFixed(2)),
    }));
    if (i % 2 === 0) {
      auctions.push(makeAuction('TBILL-182D', d, 'SETTLED', {
        cutoffYield: parseFloat((27.0 + Math.random() * 2).toFixed(4)),
        weightedAvgYield: parseFloat((27.5 + Math.random() * 1.5).toFixed(4)),
        totalBids: Math.floor(15 + Math.random() * 25),
        totalAmount: parseFloat((350_000_000 + Math.random() * 200_000_000).toFixed(2)),
      }));
    }
  }

  // Current week - OPEN auctions
  const thisWeek = getNextFriday(now, 0);
  auctions.push(makeAuction('TBILL-91D', thisWeek, 'OPEN'));
  auctions.push(makeAuction('TBILL-182D', thisWeek, 'OPEN'));
  auctions.push(makeAuction('TBILL-364D', thisWeek, 'OPEN'));

  // Upcoming auctions (next 4 weeks)
  for (let i = 1; i <= 4; i++) {
    const d = getNextFriday(now, i);
    auctions.push(makeAuction('TBILL-91D', d, 'UPCOMING'));
    if (i % 2 === 0) {
      auctions.push(makeAuction('TBILL-182D', d, 'UPCOMING'));
    }
  }

  // Bond auctions (monthly, upcoming)
  const bondCodes = ['GOG-2Y-2025', 'GOG-3Y-2025', 'GOG-5Y-2025'];
  for (let i = 0; i < 3; i++) {
    const bondDate = new Date(now);
    bondDate.setMonth(bondDate.getMonth() + i + 1);
    bondDate.setDate(3);
    bondDate.setHours(10, 0, 0, 0);
    auctions.push(makeAuction(bondCodes[i], bondDate, 'UPCOMING'));
  }

  let auctionCount = 0;
  for (const auction of auctions) {
    const securityId = createdSecurities[auction.securityCode];
    if (!securityId) continue;

    const existing = await prisma.auction.findUnique({ where: { auctionCode: auction.auctionCode } });
    if (!existing) {
      const { securityCode, ...data } = auction;
      await prisma.auction.create({
        data: {
          ...data,
          securityId,
          notes: `Bank of Ghana ${securityCode.includes('TBILL') ? 'Treasury Bill' : 'Government Bond'} Auction`,
        },
      });
      auctionCount++;
    }
  }
  console.log(`\n  📅 Created ${auctionCount} auctions`);

  // ─── 3. Dealing Member (Constant Capital) ─────────────────────────────────
  const existingDM = await prisma.dealingMember.findUnique({ where: { code: 'CCGH' } });
  if (!existingDM) {
    await prisma.dealingMember.create({
      data: {
        code: 'CCGH',
        name: 'Constant Capital (Ghana) Limited',
        type: 'PRIMARY_DEALER',
        licenseNumber: 'SEC/PD/2025/001',
        gseRegistrationNo: 'GSE/DM/2025/001',
        contactPerson: 'Hanson Peprah',
        email: 'trading@constantcap.com.gh',
        phone: '+233 302 500386',
        address: '#6 Tanbu Link, East Legon, PMB 171, KIA, Accra, Ghana',
        status: 'ACTIVE',
        isMarketMaker: true,
        tradingLimit: 5_000_000_000,
        settlementAccount: '6010109500',
        csdParticipantId: 'CCGH-CSD-001',
      },
    });
    console.log('  🏢 Created Dealing Member: Constant Capital (Ghana) Limited');
  }

  console.log('\n✨ Real-world data seeding complete!');
  console.log('\n📋 Auction Timeline:');
  console.log('  • T-Bills: Every Friday (91D weekly, 182D bi-weekly, 364D monthly)');
  console.log('  • Order book opens: Thursday 9:00 AM');
  console.log('  • Order book closes: Friday 10:00 AM');
  console.log('  • Amendment deadline: Friday 11:00 AM');
  console.log('  • Settlement: T+1 (Monday)');
  console.log('  • Contract notes: Sunday evening');
  console.log('\n🏦 Settlement Details:');
  console.log('  Bank: Zenith Bank Ghana');
  console.log('  SWIFT: ZEBLGHAC');
  console.log('  Account: Constant Capital - Collection Account Tbills');
  console.log('  Account Number: 6010109500');
  console.log('  Branch: Head Office');
}

seedRealWorldData()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
