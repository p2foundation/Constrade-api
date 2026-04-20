import { PrismaClient, SecurityType, AuctionStatus } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Real-world Ghana Fixed Income Securities & Auction Schedule
 * Based on Bank of Ghana Treasury auction calendar and Constant Capital operations
 */
async function seedRealWorldData() {
  console.log('🏦 Seeding real-world Ghana fixed income data...\n');

  // ─── 1. Securities (BoG Treasury Bills & Bonds) ───────────────────────────
  const securities = [
    // Treasury Bills
    {
      name: '91-Day Treasury Bill',
      code: 'TBILL-91D',
      type: SecurityType.TREASURY_BILL,
      issueDate: new Date('2025-01-06'),
      maturityDate: new Date('2025-04-07'),
      faceValue: 100,
      minDenomination: 100,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      couponRate: null,
      prospectusUrl: 'https://www.bog.gov.gh/treasury-bills/',
    },
    {
      name: '182-Day Treasury Bill',
      code: 'TBILL-182D',
      type: SecurityType.TREASURY_BILL,
      issueDate: new Date('2025-01-06'),
      maturityDate: new Date('2025-07-07'),
      faceValue: 100,
      minDenomination: 100,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      couponRate: null,
      prospectusUrl: 'https://www.bog.gov.gh/treasury-bills/',
    },
    {
      name: '364-Day Treasury Bill',
      code: 'TBILL-364D',
      type: SecurityType.TREASURY_BILL,
      issueDate: new Date('2025-01-06'),
      maturityDate: new Date('2026-01-05'),
      faceValue: 100,
      minDenomination: 100,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      couponRate: null,
      prospectusUrl: 'https://www.bog.gov.gh/treasury-bills/',
    },
    // Government Bonds
    {
      name: '2-Year Government of Ghana Bond',
      code: 'GOG-2Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-02-03'),
      maturityDate: new Date('2027-02-03'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 21.0,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
    {
      name: '3-Year Government of Ghana Bond',
      code: 'GOG-3Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-02-03'),
      maturityDate: new Date('2028-02-03'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 22.5,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
    {
      name: '5-Year Government of Ghana Bond',
      code: 'GOG-5Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-03-03'),
      maturityDate: new Date('2030-03-03'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 24.0,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
    {
      name: '7-Year Government of Ghana Bond',
      code: 'GOG-7Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-03-03'),
      maturityDate: new Date('2032-03-03'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 25.5,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
    {
      name: '10-Year Government of Ghana Bond',
      code: 'GOG-10Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-04-07'),
      maturityDate: new Date('2035-04-07'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 26.0,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
    {
      name: '15-Year Government of Ghana Bond',
      code: 'GOG-15Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-06-02'),
      maturityDate: new Date('2040-06-02'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 27.0,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
    {
      name: '20-Year Government of Ghana Bond',
      code: 'GOG-20Y-2025',
      type: SecurityType.TREASURY_BOND,
      issueDate: new Date('2025-06-02'),
      maturityDate: new Date('2045-06-02'),
      faceValue: 100,
      minDenomination: 100,
      couponRate: 27.5,
      issuerName: 'Republic of Ghana',
      sector: 'Government',
      prospectusUrl: 'https://www.bog.gov.gh/government-bonds/',
    },
  ];

  const createdSecurities: Record<string, string> = {};

  for (const sec of securities) {
    const existing = await prisma.security.findUnique({ where: { code: sec.code } });
    if (existing) {
      await prisma.security.update({ where: { code: sec.code }, data: sec });
      createdSecurities[sec.code] = existing.id;
      console.log(`  ✏️  Updated security: ${sec.name} (${sec.code})`);
    } else {
      const created = await prisma.security.create({ data: sec });
      createdSecurities[sec.code] = created.id;
      console.log(`  ✅ Created security: ${sec.name} (${sec.code})`);
    }
  }

  // ─── 2. Auction Schedule (BoG weekly T-Bill + monthly Bond auctions) ──────
  // T-Bills are auctioned every Friday, settled T+1 (Monday)
  // Bonds are auctioned monthly

  const now = new Date();
  const getNextFriday = (from: Date, weeksAhead: number): Date => {
    const d = new Date(from);
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7) + weeksAhead * 7);
    d.setHours(10, 0, 0, 0);
    return d;
  };

  const getSettlementDate = (auctionDate: Date): Date => {
    const d = new Date(auctionDate);
    d.setDate(d.getDate() + 3); // T+1 = Monday
    return d;
  };

  const auctionSchedule = [];

  // Past settled auctions (last 4 weeks)
  for (let i = 4; i >= 1; i--) {
    const auctionDate = getNextFriday(now, -i);
    const announcementDate = new Date(auctionDate);
    announcementDate.setDate(announcementDate.getDate() - 4); // Thursday before
    const biddingOpen = new Date(auctionDate);
    biddingOpen.setDate(biddingOpen.getDate() - 1); // Thursday
    biddingOpen.setHours(9, 0, 0, 0);
    const biddingClose = new Date(auctionDate);
    biddingClose.setHours(10, 0, 0, 0);

    // 91-Day T-Bill auction
    auctionSchedule.push({
      securityCode: 'TBILL-91D',
      auctionCode: `TBILL91-${auctionDate.toISOString().slice(0, 10)}`,
      auctionDate,
      announcementDate,
      biddingOpenDate: biddingOpen,
      biddingCloseDate: biddingClose,
      settlementDate: getSettlementDate(auctionDate),
      targetAmount: 500_000_000,
      minBidAmount: 100,
      maxBidAmount: 500_000_000,
      status: AuctionStatus.SETTLED,
      cutoffYield: 25.0 + Math.random() * 3,
      weightedAvgYield: 25.5 + Math.random() * 2,
      totalBids: Math.floor(20 + Math.random() * 30),
      totalAmount: 400_000_000 + Math.random() * 300_000_000,
    });

    // 182-Day T-Bill auction (bi-weekly)
    if (i % 2 === 0) {
      auctionSchedule.push({
        securityCode: 'TBILL-182D',
        auctionCode: `TBILL182-${auctionDate.toISOString().slice(0, 10)}`,
        auctionDate,
        announcementDate,
        biddingOpenDate: biddingOpen,
        biddingCloseDate: biddingClose,
        settlementDate: getSettlementDate(auctionDate),
        targetAmount: 400_000_000,
        minBidAmount: 100,
        maxBidAmount: 400_000_000,
        status: AuctionStatus.SETTLED,
        cutoffYield: 27.0 + Math.random() * 2,
        weightedAvgYield: 27.5 + Math.random() * 1.5,
        totalBids: Math.floor(15 + Math.random() * 25),
        totalAmount: 350_000_000 + Math.random() * 200_000_000,
      });
    }
  }

  // Current week - OPEN auction
  const thisWeekFriday = getNextFriday(now, 0);
  const thisWeekAnnouncement = new Date(thisWeekFriday);
  thisWeekAnnouncement.setDate(thisWeekAnnouncement.getDate() - 4);
  const thisWeekBiddingOpen = new Date(thisWeekFriday);
  thisWeekBiddingOpen.setDate(thisWeekBiddingOpen.getDate() - 1);
  thisWeekBiddingOpen.setHours(9, 0, 0, 0);
  const thisWeekBiddingClose = new Date(thisWeekFriday);
  thisWeekBiddingClose.setHours(10, 0, 0, 0);

  auctionSchedule.push({
    securityCode: 'TBILL-91D',
    auctionCode: `TBILL91-${thisWeekFriday.toISOString().slice(0, 10)}`,
    auctionDate: thisWeekFriday,
    announcementDate: thisWeekAnnouncement,
    biddingOpenDate: thisWeekBiddingOpen,
    biddingCloseDate: thisWeekBiddingClose,
    settlementDate: getSettlementDate(thisWeekFriday),
    targetAmount: 500_000_000,
    minBidAmount: 100,
    maxBidAmount: 500_000_000,
    status: AuctionStatus.OPEN,
    cutoffYield: null,
    weightedAvgYield: null,
    totalBids: 0,
    totalAmount: 0,
  });

  auctionSchedule.push({
    securityCode: 'TBILL-182D',
    auctionCode: `TBILL182-${thisWeekFriday.toISOString().slice(0, 10)}`,
    auctionDate: thisWeekFriday,
    announcementDate: thisWeekAnnouncement,
    biddingOpenDate: thisWeekBiddingOpen,
    biddingCloseDate: thisWeekBiddingClose,
    settlementDate: getSettlementDate(thisWeekFriday),
    targetAmount: 400_000_000,
    minBidAmount: 100,
    maxBidAmount: 400_000_000,
    status: AuctionStatus.OPEN,
    cutoffYield: null,
    weightedAvgYield: null,
    totalBids: 0,
    totalAmount: 0,
  });

  auctionSchedule.push({
    securityCode: 'TBILL-364D',
    auctionCode: `TBILL364-${thisWeekFriday.toISOString().slice(0, 10)}`,
    auctionDate: thisWeekFriday,
    announcementDate: thisWeekAnnouncement,
    biddingOpenDate: thisWeekBiddingOpen,
    biddingCloseDate: thisWeekBiddingClose,
    settlementDate: getSettlementDate(thisWeekFriday),
    targetAmount: 300_000_000,
    minBidAmount: 100,
    maxBidAmount: 300_000_000,
    status: AuctionStatus.OPEN,
    cutoffYield: null,
    weightedAvgYield: null,
    totalBids: 0,
    totalAmount: 0,
  });

  // Upcoming auctions (next 4 weeks)
  for (let i = 1; i <= 4; i++) {
    const futureDate = getNextFriday(now, i);
    const futureAnnouncement = new Date(futureDate);
    futureAnnouncement.setDate(futureAnnouncement.getDate() - 4);
    const futureBiddingOpen = new Date(futureDate);
    futureBiddingOpen.setDate(futureBiddingOpen.getDate() - 1);
    futureBiddingOpen.setHours(9, 0, 0, 0);
    const futureBiddingClose = new Date(futureDate);
    futureBiddingClose.setHours(10, 0, 0, 0);

    auctionSchedule.push({
      securityCode: 'TBILL-91D',
      auctionCode: `TBILL91-${futureDate.toISOString().slice(0, 10)}`,
      auctionDate: futureDate,
      announcementDate: futureAnnouncement,
      biddingOpenDate: futureBiddingOpen,
      biddingCloseDate: futureBiddingClose,
      settlementDate: getSettlementDate(futureDate),
      targetAmount: 500_000_000,
      minBidAmount: 100,
      maxBidAmount: 500_000_000,
      status: AuctionStatus.UPCOMING,
      cutoffYield: null,
      weightedAvgYield: null,
      totalBids: 0,
      totalAmount: 0,
    });

    if (i % 2 === 0) {
      auctionSchedule.push({
        securityCode: 'TBILL-182D',
        auctionCode: `TBILL182-${futureDate.toISOString().slice(0, 10)}`,
        auctionDate: futureDate,
        announcementDate: futureAnnouncement,
        biddingOpenDate: futureBiddingOpen,
        biddingCloseDate: futureBiddingClose,
        settlementDate: getSettlementDate(futureDate),
        targetAmount: 400_000_000,
        minBidAmount: 100,
        maxBidAmount: 400_000_000,
        status: AuctionStatus.UPCOMING,
        cutoffYield: null,
        weightedAvgYield: null,
        totalBids: 0,
        totalAmount: 0,
      });
    }
  }

  // Bond auctions (monthly)
  const bondCodes = ['GOG-2Y-2025', 'GOG-3Y-2025', 'GOG-5Y-2025'];
  for (let i = 0; i < 3; i++) {
    const bondDate = new Date(now);
    bondDate.setMonth(bondDate.getMonth() + i + 1);
    bondDate.setDate(3); // First Monday-ish of month
    bondDate.setHours(10, 0, 0, 0);
    const bondAnnouncement = new Date(bondDate);
    bondAnnouncement.setDate(bondAnnouncement.getDate() - 7);
    const bondBiddingOpen = new Date(bondDate);
    bondBiddingOpen.setDate(bondBiddingOpen.getDate() - 2);
    bondBiddingOpen.setHours(9, 0, 0, 0);
    const bondBiddingClose = new Date(bondDate);
    bondBiddingClose.setHours(10, 0, 0, 0);

    auctionSchedule.push({
      securityCode: bondCodes[i],
      auctionCode: `BOND-${bondCodes[i]}-${bondDate.toISOString().slice(0, 10)}`,
      auctionDate: bondDate,
      announcementDate: bondAnnouncement,
      biddingOpenDate: bondBiddingOpen,
      biddingCloseDate: bondBiddingClose,
      settlementDate: getSettlementDate(bondDate),
      targetAmount: 750_000_000,
      minBidAmount: 100,
      maxBidAmount: 750_000_000,
      status: AuctionStatus.UPCOMING,
      cutoffYield: null,
      weightedAvgYield: null,
      totalBids: 0,
      totalAmount: 0,
    });
  }

  let auctionCount = 0;
  for (const auction of auctionSchedule) {
    const securityId = createdSecurities[auction.securityCode];
    if (!securityId) continue;

    const existing = await prisma.auction.findUnique({
      where: { auctionCode: auction.auctionCode },
    });

    if (!existing) {
      await prisma.auction.create({
        data: {
          securityId,
          auctionCode: auction.auctionCode,
          auctionDate: auction.auctionDate,
          announcementDate: auction.announcementDate,
          biddingOpenDate: auction.biddingOpenDate,
          biddingCloseDate: auction.biddingCloseDate,
          settlementDate: auction.settlementDate,
          targetAmount: auction.targetAmount,
          minBidAmount: auction.minBidAmount,
          maxBidAmount: auction.maxBidAmount,
          status: auction.status,
          cutoffYield: auction.cutoffYield ? parseFloat(auction.cutoffYield.toFixed(4)) : null,
          weightedAvgYield: auction.weightedAvgYield ? parseFloat(auction.weightedAvgYield.toFixed(4)) : null,
          totalBids: auction.totalBids,
          totalAmount: auction.totalAmount ? parseFloat(auction.totalAmount.toFixed(2)) : 0,
          notes: `Bank of Ghana ${auction.securityCode.includes('TBILL') ? 'Treasury Bill' : 'Government Bond'} Auction`,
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

  console.log('\n✨ Real-world data seeding complete!\n');
  console.log('Summary:');
  console.log(`  Securities: ${securities.length}`);
  console.log(`  Auctions: ${auctionCount}`);
  console.log('  Dealing Member: Constant Capital (Ghana) Limited');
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
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
