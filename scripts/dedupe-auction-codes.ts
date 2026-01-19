import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sanitize = (value: string | null | undefined) => {
  if (!value) return '';
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
};

const formatDatePart = (date: Date | string | null | undefined) => {
  const parsed = date ? new Date(date) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date();
    return `${fallback.getFullYear()}${String(fallback.getMonth() + 1).padStart(2, '0')}${String(
      fallback.getDate(),
    ).padStart(2, '0')}`;
  }
  return `${parsed.getFullYear()}${String(parsed.getMonth() + 1).padStart(2, '0')}${String(
    parsed.getDate(),
  ).padStart(2, '0')}`;
};

const buildUniqueCode = (baseInput: string, dateInput: Date | string, used: Set<string>) => {
  const base = sanitize(baseInput) || 'AUC';
  const datePart = formatDatePart(dateInput);
  let candidate = `${base}-${datePart}`;
  let counter = 1;

  while (used.has(candidate)) {
    candidate = `${base}-${datePart}-${String(counter).padStart(2, '0')}`;
    counter += 1;
  }

  used.add(candidate);
  return candidate;
};

const main = async () => {
  const auctions = await prisma.auction.findMany({
    select: {
      id: true,
      auctionCode: true,
      auctionDate: true,
      createdAt: true,
      security: {
        select: {
          code: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  const usedCodes = new Set<string>();
  const auctionsByCode = new Map<string, typeof auctions>();

  for (const auction of auctions) {
    if (auction.auctionCode && auction.auctionCode.trim() !== '') {
      const code = auction.auctionCode.trim();
      usedCodes.add(code);
      if (!auctionsByCode.has(code)) {
        auctionsByCode.set(code, []);
      }
      auctionsByCode.get(code)?.push(auction);
    }
  }

  const updates: Array<{ id: string; auctionCode: string; reason: string }> = [];

  // Resolve duplicates by keeping the oldest, re-coding the rest
  for (const [code, list] of auctionsByCode.entries()) {
    if (list.length < 2) continue;
    const [keep, ...duplicates] = [...list].sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    );

    for (const auction of duplicates) {
      const newCode = buildUniqueCode(code, auction.auctionDate, usedCodes);
      updates.push({ id: auction.id, auctionCode: newCode, reason: `duplicate:${code}` });
    }
  }

  // Backfill missing or blank codes
  for (const auction of auctions) {
    if (auction.auctionCode && auction.auctionCode.trim() !== '') continue;
    const base =
      auction.security?.code ||
      auction.security?.name ||
      'AUC';
    const newCode = buildUniqueCode(base, auction.auctionDate, usedCodes);
    updates.push({ id: auction.id, auctionCode: newCode, reason: 'missing' });
  }

  if (updates.length === 0) {
    console.log('No auction codes needed updates.');
    return;
  }

  console.log(`Updating ${updates.length} auction codes...`);
  for (const update of updates) {
    await prisma.auction.update({
      where: { id: update.id },
      data: { auctionCode: update.auctionCode },
    });
    console.log(`Updated auction ${update.id} -> ${update.auctionCode} (${update.reason})`);
  }

  console.log('Auction code cleanup completed.');
};

main()
  .catch((error) => {
    console.error('Auction code cleanup failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
