const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedWithExistingUsers() {
  console.log('🌱 Seeding sample data with existing users...');

  try {
    // Get existing users from database
    const users = await prisma.user.findMany({
      select: { id: true, email: true },
      take: 5,
    });

    if (users.length < 2) {
      console.log('❌ Not enough users found. Creating test users first...');
      
      // Create test users if needed
      const testUsers = await Promise.all([
        prisma.user.create({
          data: {
            email: 'test.user1@example.com',
            password: 'hashedpassword',
            firstName: 'Test',
            lastName: 'User1',
            status: 'ACTIVE',
            role: 'USER',
          },
        }),
        prisma.user.create({
          data: {
            email: 'test.user2@example.com',
            password: 'hashedpassword',
            firstName: 'Test',
            lastName: 'User2',
            status: 'ACTIVE',
            role: 'USER',
          },
        }),
        prisma.user.create({
          data: {
            email: 'test.user3@example.com',
            password: 'hashedpassword',
            firstName: 'Test',
            lastName: 'User3',
            status: 'ACTIVE',
            role: 'USER',
          },
        }),
      ]);
      
      users.push(...testUsers);
    }

    console.log(`✅ Found ${users.length} users for testing`);

    // Clear existing sample data
    await prisma.trade.deleteMany({
      where: {
        tradeNumber: {
          startsWith: 'TRD-2025-'
        }
      }
    });

    await prisma.corporateBondIssue.deleteMany({
      where: {
        isinCode: {
          startsWith: 'GH000'
        }
      }
    });

    await prisma.repoAgreement.deleteMany({
      where: {
        agreementNumber: {
          startsWith: 'REPO-2025-'
        }
      }
    });

    await prisma.auction.deleteMany({
      where: {
        security: {
          code: {
            in: ['TB091D2025', 'TB182D2025', 'TB364D2025', 'GB2Y2025', 'GB5Y2025', 'GB10Y2025']
          }
        }
      }
    });

    await prisma.security.deleteMany({
      where: {
        code: {
          in: ['TB091D2025', 'TB182D2025', 'TB364D2025', 'GB2Y2025', 'GB5Y2025', 'GB10Y2025', 'REPO7D2025', 'REPO30D2025', 'CORPTEL2025', 'CORPBANK2025']
        }
      }
    });

    // Create sample securities for each category
    const securities = await Promise.all([
      // Treasury Bills (short-term)
      prisma.security.create({
        data: {
          code: 'TB091D2025',
          name: '91-Day Treasury Bill',
          type: 'TREASURY_BILL',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2025-04-01'),
          couponRate: 0,
          faceValue: 1000,
          minDenomination: 1000,
          isActive: true,
        },
      }),
      prisma.security.create({
        data: {
          code: 'TB182D2025',
          name: '182-Day Treasury Bill',
          type: 'TREASURY_BILL',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2025-07-01'),
          couponRate: 0,
          faceValue: 1000,
          minDenomination: 1000,
          isActive: true,
        },
      }),
      prisma.security.create({
        data: {
          code: 'TB364D2025',
          name: '364-Day Treasury Bill',
          type: 'TREASURY_BILL',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2026-01-01'),
          couponRate: 0,
          faceValue: 1000,
          minDenomination: 1000,
          isActive: true,
        },
      }),

      // Government Bonds (long-term)
      prisma.security.create({
        data: {
          code: 'GB2Y2025',
          name: '2-Year Government Bond',
          type: 'TREASURY_BOND',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2027-01-01'),
          couponRate: 18.5,
          faceValue: 1000,
          minDenomination: 50000,
          isActive: true,
        },
      }),
      prisma.security.create({
        data: {
          code: 'GB5Y2025',
          name: '5-Year Government Bond',
          type: 'TREASURY_BOND',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2030-01-01'),
          couponRate: 19.25,
          faceValue: 1000,
          minDenomination: 50000,
          isActive: true,
        },
      }),
      prisma.security.create({
        data: {
          code: 'GB10Y2025',
          name: '10-Year Government Bond',
          type: 'TREASURY_BOND',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2035-01-01'),
          couponRate: 20.0,
          faceValue: 1000,
          minDenomination: 50000,
          isActive: true,
        },
      }),

      // Repo Agreements
      prisma.security.create({
        data: {
          code: 'REPO7D2025',
          name: '7-Day Repo Agreement',
          type: 'REPO_AGREEMENT',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2025-01-08'),
          couponRate: 15.5,
          faceValue: 1000000,
          minDenomination: 1000000,
          repoRate: 15.5,
          haircutPercent: 2.0,
          isActive: true,
        },
      }),
      prisma.security.create({
        data: {
          code: 'REPO30D2025',
          name: '30-Day Repo Agreement',
          type: 'REPO_AGREEMENT',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2025-01-31'),
          couponRate: 16.0,
          faceValue: 1000000,
          minDenomination: 1000000,
          repoRate: 16.0,
          haircutPercent: 3.0,
          isActive: true,
        },
      }),

      // Corporate Bonds
      prisma.security.create({
        data: {
          code: 'CORPTEL2025',
          name: 'Ghana Telecom 5-Year Bond',
          type: 'CORPORATE_BOND',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2030-01-01'),
          couponRate: 22.5,
          faceValue: 1000,
          minDenomination: 100000,
          issuerName: 'Ghana Telecom Ltd',
          creditRating: 'AA-',
          sector: 'TELECOMMUNICATIONS',
          isActive: true,
        },
      }),
      prisma.security.create({
        data: {
          code: 'CORPBANK2025',
          name: 'Commercial Bank 7-Year Bond',
          type: 'CORPORATE_BOND',
          issueDate: new Date('2025-01-01'),
          maturityDate: new Date('2032-01-01'),
          couponRate: 24.0,
          faceValue: 1000,
          minDenomination: 100000,
          issuerName: 'Commercial Bank Ghana',
          creditRating: 'A+',
          sector: 'BANKING',
          isActive: true,
        },
      }),
    ]);

    console.log(`✅ Created ${securities.length} sample securities`);

    // Create sample auctions for Treasury Bills
    const treasuryBillAuctions = await Promise.all([
      prisma.auction.create({
        data: {
          securityId: securities[0].id, // 91-Day TB
          auctionDate: new Date('2025-01-15'),
          settlementDate: new Date('2025-01-17'),
          status: 'OPEN',
          totalBids: 45,
          totalAmount: 250000000,
          minBidAmount: 1000,
          maxBidAmount: 10000000,
          cutoffYield: 14.75,
          weightedAvgYield: 14.82,
          notes: 'Weekly auction',
        },
      }),
      prisma.auction.create({
        data: {
          securityId: securities[1].id, // 182-Day TB
          auctionDate: new Date('2025-01-08'),
          settlementDate: new Date('2025-01-10'),
          status: 'CLOSED',
          totalBids: 38,
          totalAmount: 180000000,
          minBidAmount: 1000,
          maxBidAmount: 10000000,
          cutoffYield: 15.25,
          weightedAvgYield: 15.31,
          notes: 'Bi-weekly auction',
        },
      }),
    ]);

    // Create sample auctions for Government Bonds
    const governmentBondAuctions = await Promise.all([
      prisma.auction.create({
        data: {
          securityId: securities[3].id, // 2-Year Bond
          auctionDate: new Date('2025-01-10'),
          settlementDate: new Date('2025-01-14'),
          status: 'OPEN',
          totalBids: 22,
          totalAmount: 150000000,
          minBidAmount: 50000,
          maxBidAmount: 50000000,
          cutoffYield: 18.25,
          weightedAvgYield: 18.30,
          notes: 'Monthly bond auction',
        },
      }),
      prisma.auction.create({
        data: {
          securityId: securities[4].id, // 5-Year Bond
          auctionDate: new Date('2025-01-03'),
          settlementDate: new Date('2025-01-07'),
          status: 'CLOSED',
          totalBids: 18,
          totalAmount: 200000000,
          minBidAmount: 50000,
          maxBidAmount: 50000000,
          cutoffYield: 19.15,
          weightedAvgYield: 19.22,
          notes: 'Quarterly bond auction',
        },
      }),
    ]);

    // Create sample repo agreements using real user IDs
    const repoAgreements = await Promise.all([
      prisma.repoAgreement.create({
        data: {
          securityId: securities[6].id, // 7-Day Repo
          borrowerId: users[0].id,
          lenderId: users[1].id,
          principalAmount: 100000000,
          repoRate: 15.5,
          haircutPercent: 2.0,
          collateralValue: 102000000,
          repoPrice: 1020000,
          startDate: new Date('2025-01-15'),
          maturityDate: new Date('2025-01-22'),
          term: 'OVERNIGHT',
          status: 'ACTIVE',
          agreementNumber: 'REPO-2025-001',
        },
      }),
      prisma.repoAgreement.create({
        data: {
          securityId: securities[7].id, // 30-Day Repo
          borrowerId: users[2].id,
          lenderId: users[0].id,
          principalAmount: 75000000,
          repoRate: 16.0,
          haircutPercent: 3.0,
          collateralValue: 77250000,
          repoPrice: 772500,
          startDate: new Date('2025-01-10'),
          maturityDate: new Date('2025-02-09'),
          term: 'TERM_30_DAYS',
          status: 'ACTIVE',
          agreementNumber: 'REPO-2025-002',
        },
      }),
    ]);

    // Create sample corporate bond issues
    const corporateBondIssues = await Promise.all([
      prisma.corporateBondIssue.create({
        data: {
          securityId: securities[8].id, // Ghana Telecom
          issuerId: users[0].id,
          issuerName: 'Ghana Telecom Ltd',
          issuerSector: 'TELECOMMUNICATIONS',
          issueSize: 500000000,
          issuePrice: 99.5,
          couponType: 'FIXED_RATE',
          couponRate: 22.5,
          frequency: 'SEMI_ANNUAL',
          announcementDate: new Date('2025-01-01'),
          bookbuildingStart: new Date('2025-01-05'),
          bookbuildingEnd: new Date('2025-01-15'),
          pricingDate: new Date('2025-01-16'),
          allocationDate: new Date('2025-01-17'),
          listingDate: new Date('2025-01-20'),
          status: 'BOOKBUILDING',
          prospectusUrl: 'https://example.com/prospectus-tel.pdf',
          isinCode: 'GH0001234567',
          listingVenue: 'Ghana Stock Exchange',
        },
      }),
      prisma.corporateBondIssue.create({
        data: {
          securityId: securities[9].id, // Commercial Bank
          issuerId: users[1].id,
          issuerName: 'Commercial Bank Ghana',
          issuerSector: 'BANKING',
          issueSize: 300000000,
          issuePrice: 98.75,
          couponType: 'FIXED_RATE',
          couponRate: 24.0,
          frequency: 'ANNUAL',
          announcementDate: new Date('2025-01-08'),
          bookbuildingStart: new Date('2025-01-12'),
          bookbuildingEnd: new Date('2025-01-22'),
          pricingDate: new Date('2025-01-23'),
          allocationDate: new Date('2025-01-24'),
          listingDate: new Date('2025-01-27'),
          status: 'BOOKBUILDING',
          prospectusUrl: 'https://example.com/prospectus-bank.pdf',
          isinCode: 'GH0007654321',
          listingVenue: 'Ghana Stock Exchange',
        },
      }),
    ]);

    // Create some sample trades for statistics using real user IDs
    const today = new Date();
    const trades = await Promise.all([
      // Treasury Bill trades
      prisma.trade.create({
        data: {
          tradeNumber: 'TRD-2025-0001',
          buyOrderId: 'order-1',
          sellOrderId: 'order-2',
          securityId: securities[0].id,
          quantity: 1000000,
          price: 985.25,
          amount: 985250000,
          buyerId: users[0].id,
          sellerId: users[1].id,
          status: 'EXECUTED',
          settlementDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000),
          tradeDate: today,
          commission: 9852.50,
          stampDuty: 0,
          secFee: 4926.25,
          gseFee: 1970.50,
          totalFees: 16749.25,
          netAmount: 985233250.75,
        },
      }),
      // Government Bond trades
      prisma.trade.create({
        data: {
          tradeNumber: 'TRD-2025-0002',
          buyOrderId: 'order-3',
          sellOrderId: 'order-4',
          securityId: securities[3].id,
          quantity: 500000,
          price: 982.50,
          amount: 491250000,
          buyerId: users[1].id,
          sellerId: users[2].id,
          status: 'EXECUTED',
          settlementDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000),
          tradeDate: today,
          commission: 4912.50,
          stampDuty: 0,
          secFee: 2456.25,
          gseFee: 982.50,
          totalFees: 8351.25,
          netAmount: 491241648.75,
        },
      }),
      // Corporate Bond trades
      prisma.trade.create({
        data: {
          tradeNumber: 'TRD-2025-0003',
          buyOrderId: 'order-5',
          sellOrderId: 'order-6',
          securityId: securities[8].id,
          quantity: 200000,
          price: 995.00,
          amount: 199000000,
          buyerId: users[2].id,
          sellerId: users[0].id,
          status: 'EXECUTED',
          settlementDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
          tradeDate: today,
          commission: 1990.00,
          stampDuty: 0,
          secFee: 995.00,
          gseFee: 398.00,
          totalFees: 3383.00,
          netAmount: 198996617.00,
        },
      }),
    ]);

    console.log('✅ Sample trading data created successfully!');
    console.log('\n📊 Data Summary:');
    console.log(`  • Securities: ${securities.length} (3 TB, 3 GB, 2 Repo, 2 Corporate)`);
    console.log(`  • Treasury Bill Auctions: ${treasuryBillAuctions.length}`);
    console.log(`  • Government Bond Auctions: ${governmentBondAuctions.length}`);
    console.log(`  • Repo Agreements: ${repoAgreements.length}`);
    console.log(`  • Corporate Bond Issues: ${corporateBondIssues.length}`);
    console.log(`  • Trades Today: ${trades.length}`);
    console.log('\n🎉 Ready to test the 4-category trading system!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding
seedWithExistingUsers();
