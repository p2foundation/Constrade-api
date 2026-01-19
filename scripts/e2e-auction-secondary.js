const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const API_BASE_URL = 'http://localhost:3001/api/v1';
const prisma = new PrismaClient();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTradingHours = () => {
  if (process.env.E2E_IGNORE_TRADING_HOURS === '1') {
    return true;
  }
  const now = new Date();
  const hour = now.getUTCHours();
  const day = now.getUTCDay();
  const isWeekday = day !== 0 && day !== 6;
  return isWeekday && hour >= 10 && hour < 15;
};

const authHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});

const withRateLimitRetry = async (fn, attempts = 3) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      const status = error.response?.status;
      if (status === 429 && attempt < attempts - 1) {
        const retryAfterSeconds = Number(error.response?.data?.retryAfter || 2);
        await sleep(retryAfterSeconds * 1000);
        continue;
      }
      throw error;
    }
  }
};

const tryLogin = async (email, password) => {
  try {
    const response = await withRateLimitRetry(() =>
      axios.post(`${API_BASE_URL}/auth/login`, { email, password }),
    );
    return response.data?.accessToken || null;
  } catch (error) {
    return null;
  }
};

const registerUser = async (email, password, firstName, lastName) => {
  await withRateLimitRetry(() =>
    axios.post(`${API_BASE_URL}/auth/register`, {
      email,
      password,
      firstName,
      lastName,
      accountType: 'INDIVIDUAL',
    }),
  );
};

const ensureUser = async ({ email, password, firstName, lastName, role }) => {
  let token = await tryLogin(email, password);
  if (!token) {
    try {
      await registerUser(email, password, firstName, lastName);
    } catch (error) {
      const message = error.response?.data?.message || '';
      if (!String(message).toLowerCase().includes('email already in use')) {
        throw error;
      }
    }
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error(`User record not found for ${email}`);
  }

  const csdAccountNumber = user.csdAccountNumber || `CSD-${email.split('@')[0].toUpperCase()}-${Date.now()}`;
  const ghanaCardNumber = user.ghanaCardNumber || `GHA-${email.split('@')[0].toUpperCase()}-${Date.now()}`;

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      status: 'ACTIVE',
      role,
      isKycVerified: true,
      csdAccountStatus: 'ACTIVE',
      csdAccountNumber,
      ghanaCardNumber,
    },
  });

  if (!token) {
    token = await tryLogin(email, password);
  }

  if (!token) {
    throw new Error(`Unable to authenticate ${email}`);
  }

  return { token, user: updatedUser };
};

const logStep = (label) => {
  console.log(`\n${label}`);
  console.log('─'.repeat(label.length));
};

const main = async () => {
  try {
    console.log('🚀 Starting end-to-end test (Primary + Secondary)...');

    logStep('1) Ensure admin + retail users');
    const admin = await ensureUser({
      email: 'e2e.admin@constantcap.com.gh',
      password: 'TestPassword123!',
      firstName: 'E2E',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
    });
    const investor = await ensureUser({
      email: 'e2e.investor@constantcap.com.gh',
      password: 'TestPassword123!',
      firstName: 'E2E',
      lastName: 'Investor',
      role: 'USER',
    });
    const seller = await ensureUser({
      email: 'e2e.seller@constantcap.com.gh',
      password: 'TestPassword123!',
      firstName: 'E2E',
      lastName: 'Seller',
      role: 'INSTITUTION',
    });
    console.log('✅ Users ready');

    logStep('2) Create and open auction');
    const now = new Date();
    const announcementDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const biddingOpenDate = new Date(now.getTime() - 5 * 60 * 1000);
    const biddingCloseDate = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const settlementDate = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

    const auctionPayload = {
      securityName: '91-Day Treasury Bill (E2E)',
      auctionCode: `TB91-E2E-${Date.now()}`,
      auctionType: 'TREASURY_BILL',
      tenor: 91,
      announcementDate: announcementDate.toISOString(),
      biddingOpenDate: biddingOpenDate.toISOString(),
      biddingCloseDate: biddingCloseDate.toISOString(),
      settlementDate: settlementDate.toISOString(),
      minimumBid: 1000,
      maximumBid: 1000000,
      targetAmount: 1000000,
      description: 'E2E primary market auction test',
    };

    const auctionResponse = await axios.post(
      `${API_BASE_URL}/admin/auctions`,
      auctionPayload,
      authHeaders(admin.token),
    );
    const auction = auctionResponse.data;
    console.log(`✅ Auction created: ${auction.id} (${auction.auctionCode})`);

    await axios.post(
      `${API_BASE_URL}/admin/auctions/${auction.id}/open`,
      {},
      authHeaders(admin.token),
    );
    console.log('✅ Auction opened');

    const auctionRecord = await prisma.auction.findUnique({
      where: { id: auction.id },
      include: { security: true },
    });

    if (!auctionRecord) {
      throw new Error('Failed to fetch auction record from database');
    }

    logStep('3) Retail investor places a bid');
    const bidAmount = 10000;
    const bidResponse = await axios.post(
      `${API_BASE_URL}/auctions/bid`,
      {
        auctionId: auction.id,
        type: 'NON_COMPETITIVE',
        amount: bidAmount,
      },
      authHeaders(investor.token),
    );
    const bid = bidResponse.data;
    console.log(`✅ Bid placed: ${bid.id} for GHS ${bidAmount.toLocaleString()}`);

    logStep('4) Aggregate PD submission, close auction, process results');
    const pdResponse = await axios.post(
      `${API_BASE_URL}/admin/pd-submissions/aggregate`,
      { auctionId: auction.id, createdBy: admin.user.id },
      authHeaders(admin.token),
    );
    console.log(`✅ PD submission created: ${pdResponse.data.id || pdResponse.data.omnibusReference || 'OK'}`);

    await axios.post(
      `${API_BASE_URL}/admin/auctions/${auction.id}/close`,
      {},
      authHeaders(admin.token),
    );
    console.log('✅ Auction closed');

    await axios.post(
      `${API_BASE_URL}/admin/auctions/${auction.id}/results`,
      {
        totalOffered: 1000000,
        totalAllocated: bidAmount,
        cutoffYield: 28.5,
        weightedAvgYield: 28.0,
      },
      authHeaders(admin.token),
    );
    console.log('✅ Results processed (allocations + contracts triggered)');

    logStep('5) Verify investor allocations + settlements');
    const bidsResponse = await axios.get(`${API_BASE_URL}/auctions/my-bids`, authHeaders(investor.token));
    const settlementsResponse = await axios.get(
      `${API_BASE_URL}/auctions/my-settlements`,
      authHeaders(investor.token),
    );
    const latestBid = bidsResponse.data?.find?.((b) => b.auctionId === auction.id) || bidsResponse.data?.[0];
    const latestSettlement = settlementsResponse.data?.find?.((s) => s.auction?.id === auction.id) || settlementsResponse.data?.[0];

    console.log(`✅ Bids returned: ${Array.isArray(bidsResponse.data) ? bidsResponse.data.length : 0}`);
    if (latestBid) {
      console.log(`   • Bid status: ${latestBid.status}`);
      console.log(`   • Allocated: ${latestBid.allocatedAmount || 0}`);
    }
    console.log(`✅ Settlements returned: ${Array.isArray(settlementsResponse.data) ? settlementsResponse.data.length : 0}`);
    if (latestSettlement) {
      console.log(`   • Settlement status: ${latestSettlement.status}`);
      console.log(`   • Contract ID: ${latestSettlement.contractId || 'n/a'}`);
    }

    logStep('6) Secondary market trade (time-gated)');
    if (!isTradingHours()) {
      console.log('⚠️ Skipping secondary trade: outside Ghana trading hours (10:00-15:00 GMT).');
    } else {
      await prisma.position.upsert({
        where: {
          userId_securityId: {
            userId: seller.user.id,
            securityId: auctionRecord.securityId,
          },
        },
        create: {
          userId: seller.user.id,
          securityId: auctionRecord.securityId,
          type: 'LONG',
          quantity: 100,
          averageCost: 100,
          totalCost: 100 * 100,
          availableQuantity: 100,
          lockedQuantity: 0,
          csdAccountNumber: seller.user.csdAccountNumber || undefined,
        },
        update: {
          quantity: 100,
          averageCost: 100,
          totalCost: 100 * 100,
          availableQuantity: 100,
          lockedQuantity: 0,
          csdAccountNumber: seller.user.csdAccountNumber || undefined,
        },
      });

      const sellOrder = await axios.post(
        `${API_BASE_URL}/trading/orders`,
        {
          securityId: auctionRecord.securityId,
          side: 'SELL',
          type: 'LIMIT',
          quantity: 100,
          price: 100,
          timeInForce: 'GTC',
        },
        authHeaders(seller.token),
      );
      console.log(`✅ Sell order placed: ${sellOrder.data?.order?.id || 'OK'}`);

      // Allow orderbook to persist
      await sleep(300);

      const buyOrder = await axios.post(
        `${API_BASE_URL}/trading/orders`,
        {
          securityId: auctionRecord.securityId,
          side: 'BUY',
          type: 'LIMIT',
          quantity: 100,
          price: 100,
          timeInForce: 'GTC',
        },
        authHeaders(investor.token),
      );
      console.log(`✅ Buy order placed: ${buyOrder.data?.order?.id || 'OK'}`);

      const buyerTrades = await axios.get(`${API_BASE_URL}/trading/trades`, authHeaders(investor.token));
      console.log(`✅ Buyer trades: ${buyerTrades.data?.length || 0}`);

      const sellerTrades = await axios.get(`${API_BASE_URL}/trading/trades`, authHeaders(seller.token));
      console.log(`✅ Seller trades: ${sellerTrades.data?.length || 0}`);
    }

    console.log('\n🎉 End-to-end test completed.');
  } catch (error) {
    console.error('\n❌ End-to-end test failed:', error.response?.data || error.message);
  } finally {
    await prisma.$disconnect();
  }
};

main();
