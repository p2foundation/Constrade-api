// Database abstraction interface to bypass Prisma Client issues
export interface IDatabaseService {
  // User operations
  user: {
    findMany: (args?: any) => Promise<any[]>;
    findUnique: (args: any) => Promise<any>;
    create: (args: any) => Promise<any>;
    update: (args: any) => Promise<any>;
    delete: (args: any) => Promise<any>;
    count: (args?: any) => Promise<number>;
  };

  // Auction operations
  auction: {
    findMany: (args?: any) => Promise<any[]>;
    findUnique: (args: any) => Promise<any>;
    create: (args: any) => Promise<any>;
    update: (args: any) => Promise<any>;
    count: (args?: any) => Promise<number>;
  };

  // Bid operations
  bid: {
    findMany: (args?: any) => Promise<any[]>;
    findUnique: (args: any) => Promise<any>;
    create: (args: any) => Promise<any>;
    update: (args: any) => Promise<any>;
    delete: (args: any) => Promise<any>;
  };

  // Security operations
  security: {
    findMany: (args?: any) => Promise<any[]>;
    findUnique: (args: any) => Promise<any>;
    create: (args: any) => Promise<any>;
    update: (args: any) => Promise<any>;
    count: (args?: any) => Promise<number>;
  };

  // Transaction operations
  transaction: {
    findMany: (args?: any) => Promise<any[]>;
    findUnique: (args: any) => Promise<any>;
    create: (args: any) => Promise<any>;
    update: (args: any) => Promise<any>;
    count: (args?: any) => Promise<number>;
    aggregate: (args: any) => Promise<any>;
  };

  // Other essential models
  bankAccount: any;
  kycDocument: any;
  notification: any;
  holding: any;
  trade: any;
  order: any;
  position: any;
  marketData: any;
  settlementInstruction: any;
  pdSubmission: any;
  allotment: any;
  bogApiLog: any;

  // Connection methods
  $connect: () => Promise<void>;
  $disconnect: () => Promise<void>;
}
