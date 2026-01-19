export interface IDatabaseService {
    user: {
        findMany: (args?: any) => Promise<any[]>;
        findUnique: (args: any) => Promise<any>;
        create: (args: any) => Promise<any>;
        update: (args: any) => Promise<any>;
        delete: (args: any) => Promise<any>;
        count: (args?: any) => Promise<number>;
    };
    auction: {
        findMany: (args?: any) => Promise<any[]>;
        findUnique: (args: any) => Promise<any>;
        create: (args: any) => Promise<any>;
        update: (args: any) => Promise<any>;
        count: (args?: any) => Promise<number>;
    };
    bid: {
        findMany: (args?: any) => Promise<any[]>;
        findUnique: (args: any) => Promise<any>;
        create: (args: any) => Promise<any>;
        update: (args: any) => Promise<any>;
        delete: (args: any) => Promise<any>;
    };
    security: {
        findMany: (args?: any) => Promise<any[]>;
        findUnique: (args: any) => Promise<any>;
        create: (args: any) => Promise<any>;
        update: (args: any) => Promise<any>;
        count: (args?: any) => Promise<number>;
    };
    transaction: {
        findMany: (args?: any) => Promise<any[]>;
        findUnique: (args: any) => Promise<any>;
        create: (args: any) => Promise<any>;
        update: (args: any) => Promise<any>;
        count: (args?: any) => Promise<number>;
        aggregate: (args: any) => Promise<any>;
    };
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
    $connect: () => Promise<void>;
    $disconnect: () => Promise<void>;
}
