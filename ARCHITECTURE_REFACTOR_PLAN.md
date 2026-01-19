# TreasuryDirect Ghana - Architecture Refactoring Plan
## Aligning with Real-World BoG/GSE/CSD Integration

> **Mission**: Building Ghana's first fully digital government securities trading platform with production-grade integration to Bank of Ghana, Ghana Stock Exchange, and Central Securities Depository.

---

## 🎯 Executive Summary

Based on comprehensive research of Ghana's financial market infrastructure, we need to refactor our backend to support:

1. **Primary Market (BoG)**: Treasury auction system with Primary Dealer authorization
2. **Secondary Market (GSE)**: Order matching and OTC trade reporting
3. **IPO/Bookbuilding**: GSE listing and allocation management
4. **Settlement Infrastructure**: CSD batch files + real-time settlement coordination
5. **Regulatory Compliance**: BoG, GSE, and SEC reporting requirements

---

## 📋 Current State vs Target State

### Current Implementation (MVP)
✅ Basic auction creation and bidding  
✅ Simple bid allocation logic  
✅ User authentication and KYC  
✅ Portfolio tracking  
✅ Payment processing framework  
❌ No Primary Dealer authorization  
❌ No CSD integration  
❌ No settlement bank coordination  
❌ No FIX protocol support  
❌ No batch file generation  
❌ Limited regulatory reporting  

### Target Implementation (Production-Ready)
🎯 **Primary Dealer System** - Authorized PD list with mTLS authentication  
🎯 **Auction Engine** - Uniform/discriminative pricing with pro-rata allocation  
🎯 **CSD Adapter** - Batch file generation + real-time API integration  
🎯 **Settlement Coordinator** - Multi-bank settlement with 4:20pm cutoff  
🎯 **FIX Gateway** - FIX 4.2/4.4 for institutional connectivity  
🎯 **Compliance Engine** - Automated BoG/GSE/SEC reporting  
🎯 **Ledger Service** - Authoritative position and cash ledger  
🎯 **Market Data Service** - ISIN registry and reference data  

---

## 🏗️ New Architecture Components

### 1. Participant Service (Enhanced)
**Purpose**: Manage all market participants with role-based access

**New Features:**
- Primary Dealer (PD) registry with BoG authorization status
- Licensed Dealing Member (GSE) registry
- Bookrunner/Sponsor management
- mTLS certificate management
- IP allowlisting per participant
- PD reporting obligations tracking

**Database Schema Updates:**
```prisma
model Participant {
  id                String   @id @default(uuid())
  type              ParticipantType // PD, DEALER, BROKER, BOOKRUNNER, INVESTOR
  status            ParticipantStatus // ACTIVE, SUSPENDED, REVOKED
  
  // PD-specific
  isPrimaryDealer   Boolean  @default(false)
  pdCode            String?  @unique // BoG-assigned PD code
  pdAuthDate        DateTime?
  pdExpiryDate      DateTime?
  
  // GSE-specific
  isDealingMember   Boolean  @default(false)
  gseCode           String?  @unique
  
  // Security
  mtlsCertificate   String?
  allowedIPs        String[] // IP allowlist
  fixCredentials    Json?
  
  // Limits & Obligations
  positionLimits    Json?
  marketMakingObligation Boolean @default(false)
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

enum ParticipantType {
  PRIMARY_DEALER
  DEALING_MEMBER
  BROKER
  BOOKRUNNER
  INSTITUTIONAL_INVESTOR
  RETAIL_INVESTOR
}

enum ParticipantStatus {
  PENDING_APPROVAL
  ACTIVE
  SUSPENDED
  REVOKED
}
```

**API Endpoints:**
```
POST   /api/v1/participants/pd/register          # Register PD
GET    /api/v1/participants/pd                   # List authorized PDs
POST   /api/v1/participants/{id}/certificates    # Upload mTLS cert
PUT    /api/v1/participants/{id}/ip-allowlist    # Update IP allowlist
GET    /api/v1/participants/{id}/obligations     # PD obligations report
```

---

### 2. Enhanced Auction Service (BoG Integration)

**Purpose**: Production-grade treasury auction system aligned with BoG procedures

**Key Enhancements:**

#### A. Auction Lifecycle Management
```typescript
enum AuctionPhase {
  ANNOUNCED      // T-7: Auction calendar published
  PRE_BIDDING    // T-2: PDs prepare, system checks
  BIDDING_OPEN   // T0: Bid submission window
  BIDDING_CLOSED // Bids locked, allocation in progress
  ALLOCATED      // Results computed, notifications sent
  SETTLEMENT     // CSD processing
  SETTLED        // Final settlement confirmed
  CANCELLED      // Auction cancelled
}

enum AuctionMethod {
  UNIFORM_PRICE        // Single clearing price for all
  DISCRIMINATIVE       // Multiple prices (pay your bid)
  DUTCH_AUCTION        // Descending price
}

enum AllocationMethod {
  PRO_RATA            // Proportional allocation
  PRICE_PRIORITY      // Best price gets priority
  HYBRID              // Combination
}
```

#### B. Bid Types & Validation
```typescript
interface CompetitiveBid {
  participant_id: string;      // Must be authorized PD
  bid_type: 'COMPETITIVE';
  amount: number;              // In GHS
  yield: number;               // Yield bid (%)
  client_ref?: string;         // If bidding for client
  timestamp: Date;
  digital_signature: string;   // Non-repudiation
}

interface NonCompetitiveBid {
  participant_id: string;
  bid_type: 'NON_COMPETITIVE';
  amount: number;
  client_ref?: string;
  timestamp: Date;
  digital_signature: string;
}
```

#### C. Allocation Engine
```typescript
class AuctionAllocationEngine {
  /**
   * Allocate bids using BoG-approved method
   * Supports uniform price and discriminative pricing
   */
  async allocateBids(
    auction: Auction,
    bids: Bid[],
    method: AuctionMethod
  ): Promise<AllocationResult> {
    // 1. Validate all bids (PD authorization, limits, etc.)
    // 2. Sort competitive bids by yield (ascending for bills, descending for bonds)
    // 3. Determine clearing yield/price
    // 4. Allocate competitive bids
    // 5. Allocate non-competitive bids at clearing yield
    // 6. Generate allocation report
    // 7. Create settlement instructions
  }
  
  /**
   * Pro-rata allocation when oversubscribed
   */
  private proRataAllocation(
    bids: Bid[],
    availableAmount: number
  ): Allocation[] {
    // Proportional allocation logic
  }
}
```

#### D. Settlement Instruction Generation
```typescript
interface SettlementInstruction {
  settlement_id: string;
  auction_id: string;
  participant_id: string;
  pd_code: string;
  
  // Securities
  isin: string;
  security_amount: number;
  clearing_yield: number;
  
  // Cash
  cash_amount: number;
  settlement_currency: 'GHS';
  
  // Timing
  trade_date: Date;
  settlement_date: Date;      // T+2 typical
  csd_cutoff: Date;           // 4:20pm
  
  // Routing
  csd_account: string;
  settlement_bank: string;
  bank_account: string;
  
  // Status
  status: SettlementStatus;
  csd_batch_id?: string;
}
```

**API Endpoints:**
```
POST   /api/v1/auctions                          # Create auction (BoG only)
GET    /api/v1/auctions/calendar                 # Auction calendar
POST   /api/v1/auctions/{id}/bids                # Submit bid (PD only)
GET    /api/v1/auctions/{id}/bids                # View bids (own only)
POST   /api/v1/auctions/{id}/allocate            # Run allocation (BoG only)
GET    /api/v1/auctions/{id}/results             # Auction results
POST   /api/v1/auctions/{id}/cancel              # Cancel auction (BoG only)

# Webhooks
POST   /webhooks/auction/result                  # Notify PDs of allocation
POST   /webhooks/auction/settlement              # Settlement status update
```

---

### 3. CSD Integration Adapter (Critical New Component)

**Purpose**: Interface with Ghana Central Securities Depository for clearing & settlement

**Integration Methods:**

#### A. Batch File Generation (Primary Method)
```typescript
class CSDFileGenerator {
  /**
   * Generate daily settlement file in CSD format
   * Must be submitted by 4:20pm cutoff
   */
  async generateSettlementFile(
    date: Date,
    instructions: SettlementInstruction[]
  ): Promise<CSDSettlementFile> {
    // Format: CSV or fixed-width as per CSD specification
    // Fields: Trade Date, Settlement Date, Participant Code,
    //         ISIN, Quantity, Price, Cash Amount, etc.
  }
  
  /**
   * Upload file to CSD via SFTP
   */
  async uploadToCSD(file: CSDSettlementFile): Promise<UploadResult> {
    // SFTP connection to CSD server
    // Retry logic with exponential backoff
    // Confirmation receipt handling
  }
}
```

**CSD File Format (Example):**
```csv
TRADE_DATE,SETTLE_DATE,PARTICIPANT_CODE,ISIN,QUANTITY,PRICE,CASH_AMOUNT,DIRECTION,ACCOUNT
2025-11-08,2025-11-10,PD-ABSA-001,GH0000000001,1000000,98.50,985000.00,BUY,CSD-ACC-001
2025-11-08,2025-11-10,PD-ADB-002,GH0000000001,500000,98.50,492500.00,BUY,CSD-ACC-002
```

#### B. Real-Time API Integration (Secondary Method)
```typescript
interface CSDApiClient {
  // Submit settlement instruction
  submitInstruction(instruction: SettlementInstruction): Promise<CSDResponse>;
  
  // Query settlement status
  getSettlementStatus(settlement_id: string): Promise<SettlementStatus>;
  
  // Query participant positions
  getPositions(participant_id: string): Promise<Position[]>;
  
  // Corporate actions
  getCorporateActions(isin: string): Promise<CorporateAction[]>;
}
```

#### C. Settlement Status Tracking
```typescript
enum SettlementStatus {
  PENDING           // Instruction created
  SUBMITTED_TO_CSD  // File uploaded/API called
  CSD_ACCEPTED      // CSD acknowledged
  PENDING_BANK      // Awaiting bank confirmation
  SETTLED           // Final irrevocable settlement
  FAILED            // Settlement failed
  CANCELLED         // Instruction cancelled
}

class SettlementTracker {
  /**
   * Monitor settlement status and handle failures
   */
  async trackSettlement(settlement_id: string): Promise<void> {
    // Poll CSD API or parse status files
    // Update internal ledger
    // Notify participants
    // Handle fails (retry, escalate, report)
  }
}
```

**API Endpoints:**
```
POST   /api/v1/settlements/instructions          # Create settlement instruction
GET    /api/v1/settlements/{id}/status           # Query status
POST   /api/v1/settlements/batch/generate        # Generate CSD file
POST   /api/v1/settlements/batch/upload          # Upload to CSD
GET    /api/v1/settlements/failed                # Failed settlements
POST   /api/v1/settlements/{id}/retry            # Retry failed settlement
```

---

### 4. Settlement Bank Coordinator

**Purpose**: Coordinate cash movements with settlement banks

**Key Features:**
- Multi-bank support (GCB, Ecobank, Stanbic, etc.)
- Payment instruction generation
- Bank confirmation processing
- Reconciliation

```typescript
interface BankPaymentInstruction {
  payment_id: string;
  settlement_id: string;
  
  // Parties
  payer_account: string;
  payee_account: string;
  bank_code: string;
  
  // Amount
  amount: number;
  currency: 'GHS';
  
  // Timing
  value_date: Date;
  cutoff_time: Date;
  
  // Reference
  reference: string;
  narration: string;
}

class SettlementBankCoordinator {
  /**
   * Send payment instructions to settlement bank
   */
  async sendPaymentInstruction(
    instruction: BankPaymentInstruction
  ): Promise<BankResponse> {
    // ISO 20022 pain.001 message or bank-specific format
    // SWIFT/RTGS routing
    // Confirmation handling
  }
  
  /**
   * Process bank confirmation (pain.002)
   */
  async processConfirmation(
    confirmation: BankConfirmation
  ): Promise<void> {
    // Update settlement status
    // Notify CSD
    // Update ledger
  }
}
```

---

### 5. FIX Protocol Gateway (Institutional Access)

**Purpose**: Provide FIX 4.2/4.4 connectivity for Primary Dealers and institutions

**Message Types:**
```
# Order/Bid Messages
NewOrderSingle (D)           - Submit bid
OrderCancelRequest (F)       - Cancel bid
ExecutionReport (8)          - Bid status/allocation

# Market Data
MarketDataRequest (V)        - Request auction data
MarketDataSnapshot (W)       - Auction snapshot

# Settlement
AllocationInstruction (J)    - Settlement allocation
Confirmation (AK)            - Settlement confirmation
```

**Implementation:**
```typescript
class FIXGateway {
  /**
   * Handle incoming FIX messages from PDs
   */
  async handleNewOrderSingle(message: FIXMessage): Promise<void> {
    // Parse FIX message
    // Validate PD credentials
    // Convert to internal bid format
    // Submit to auction service
    // Send ExecutionReport
  }
  
  /**
   * Send allocation results via FIX
   */
  async sendAllocationReport(
    allocation: Allocation,
    participant: Participant
  ): Promise<void> {
    // Build FIX ExecutionReport
    // Send to PD FIX session
  }
}
```

**FIX Message Example (Bid Submission):**
```
8=FIX.4.2|9=178|35=D|49=PD-ABSA-001|56=BOG-AUCTION|34=1|52=20251108-10:30:00|
11=BID-001|21=1|55=GH-TB-91D-001|54=1|60=20251108-10:30:00|38=1000000|44=14.25|
40=2|59=0|10=123|
```

---

### 6. Ledger Service (Authoritative Book of Record)

**Purpose**: Maintain authoritative ledger of all positions and cash

**Features:**
- Double-entry accounting
- Position tracking per participant
- Cash balance management
- Corporate actions processing
- Reconciliation with CSD

```typescript
interface LedgerEntry {
  entry_id: string;
  entry_date: Date;
  value_date: Date;
  
  // Account
  participant_id: string;
  account_type: 'SECURITIES' | 'CASH';
  
  // Securities (if applicable)
  isin?: string;
  quantity?: number;
  
  // Cash (if applicable)
  amount?: number;
  currency?: 'GHS';
  
  // Transaction reference
  transaction_type: TransactionType;
  reference_id: string;
  
  // Double-entry
  debit_credit: 'DEBIT' | 'CREDIT';
  
  // Audit
  created_by: string;
  approved_by?: string;
}

class LedgerService {
  /**
   * Post settlement to ledger (DvP)
   */
  async postSettlement(settlement: SettlementInstruction): Promise<void> {
    // Debit cash, credit securities (buyer)
    // Credit cash, debit securities (seller)
    // Atomic transaction
  }
  
  /**
   * Get participant positions
   */
  async getPositions(participant_id: string): Promise<Position[]> {
    // Aggregate ledger entries
    // Return current positions
  }
  
  /**
   * Reconcile with CSD
   */
  async reconcileWithCSD(date: Date): Promise<ReconciliationReport> {
    // Compare internal ledger with CSD positions
    // Flag discrepancies
    // Generate break report
  }
}
```

---

### 7. Compliance & Reporting Service

**Purpose**: Automated regulatory reporting to BoG, GSE, and SEC

**Reports Required:**

#### A. BoG Reports
- Daily auction results
- PD position reports
- Market making compliance
- Settlement fails
- Aggregate market statistics

#### B. GSE Reports
- Daily trade reports
- Dealing member activity
- Settlement discipline
- Corporate actions

#### C. SEC Reports
- Transaction reporting
- Large position reporting
- Suspicious activity reports (SAR)
- KYC/AML compliance

```typescript
class ComplianceReportingService {
  /**
   * Generate daily BoG auction report
   */
  async generateBogAuctionReport(date: Date): Promise<BogReport> {
    // Aggregate auction data
    // Format per BoG specification
    // Submit via secure channel
  }
  
  /**
   * Monitor position limits
   */
  async checkPositionLimits(participant_id: string): Promise<LimitCheck> {
    // Check against regulatory limits
    // Alert if approaching/breaching
  }
  
  /**
   * Generate audit trail
   */
  async generateAuditTrail(
    from: Date,
    to: Date,
    filters: AuditFilters
  ): Promise<AuditReport> {
    // Immutable audit log
    // All actions, timestamps, users
    // Digital signatures
  }
}
```

---

## 🔄 Refactoring Roadmap

### Phase 1: Foundation (Weeks 1-2)
- [ ] Update database schema with new models
- [ ] Implement Participant Service with PD registry
- [ ] Add mTLS authentication middleware
- [ ] Create IP allowlist enforcement
- [ ] Build audit logging infrastructure

### Phase 2: Auction Enhancement (Weeks 3-4)
- [ ] Refactor auction service with new lifecycle
- [ ] Implement allocation engine (uniform/discriminative)
- [ ] Add pro-rata allocation logic
- [ ] Build settlement instruction generator
- [ ] Create auction result webhooks

### Phase 3: CSD Integration (Weeks 5-6)
- [ ] Implement CSD file generator
- [ ] Build SFTP upload service
- [ ] Create settlement status tracker
- [ ] Add CSD API client (if available)
- [ ] Implement reconciliation service

### Phase 4: Settlement Coordination (Weeks 7-8)
- [ ] Build settlement bank coordinator
- [ ] Implement ISO 20022 message generation
- [ ] Add bank confirmation processing
- [ ] Create multi-bank routing
- [ ] Build fail handling logic

### Phase 5: Institutional Access (Weeks 9-10)
- [ ] Implement FIX gateway (4.2/4.4)
- [ ] Add FIX message parsing/generation
- [ ] Create FIX session management
- [ ] Build order routing from FIX to internal
- [ ] Add execution report generation

### Phase 6: Ledger & Compliance (Weeks 11-12)
- [ ] Build ledger service
- [ ] Implement double-entry accounting
- [ ] Add position tracking
- [ ] Create reconciliation engine
- [ ] Build compliance reporting

### Phase 7: Testing & Integration (Weeks 13-14)
- [ ] End-to-end integration testing
- [ ] CSD UAT coordination
- [ ] Settlement bank testing
- [ ] PD onboarding and testing
- [ ] Regulatory approval process

### Phase 8: Production Deployment (Week 15-16)
- [ ] Production environment setup
- [ ] Security audit
- [ ] Disaster recovery setup
- [ ] Go-live with limited PDs
- [ ] Full production rollout

---

## 🔐 Security & Operational Requirements

### Authentication & Authorization
- **PDs**: mTLS client certificates + IP allowlist
- **Brokers**: OAuth2 + JWT + 2FA
- **Retail**: OAuth2 + JWT
- **BoG**: Dedicated secure channel + hardware tokens

### Audit & Non-Repudiation
- Immutable audit log (blockchain or append-only DB)
- Digital signatures on all bids and allocations
- Timestamp synchronization (NTP)
- Audit trail retention: 7 years minimum

### High Availability
- 99.95% uptime SLA
- Active-active deployment
- Real-time replication
- Automated failover
- Disaster recovery site

### Performance Requirements
- Bid submission: < 100ms response
- Allocation computation: < 5 seconds for 1000 bids
- Settlement file generation: < 30 seconds
- API response time: < 200ms (p95)
- FIX message latency: < 50ms

---

## 📊 Monitoring & Observability

### Key Metrics
- Auction participation rate
- Bid submission success rate
- Settlement success rate (target: 99.9%)
- CSD file submission timeliness
- API latency (p50, p95, p99)
- Failed settlement count
- Reconciliation breaks

### Alerts
- CSD cutoff approaching (4:00pm warning)
- Settlement failure
- Reconciliation break
- Position limit breach
- System degradation
- Security incidents

---

## 🎯 Success Criteria

### Technical
✅ 99.95% system availability  
✅ < 100ms bid submission latency  
✅ 100% settlement file delivery before cutoff  
✅ Zero reconciliation breaks  
✅ Full audit trail compliance  

### Business
✅ All authorized PDs onboarded  
✅ BoG regulatory approval  
✅ GSE integration certified  
✅ CSD connectivity established  
✅ Settlement banks integrated  

### Regulatory
✅ BoG compliance certification  
✅ SEC approval  
✅ GSE dealing member rules compliance  
✅ Data protection compliance  
✅ Cybersecurity audit passed  

---

## 📚 Next Deliverables

I can now produce:

1. **OpenAPI Specification** - Complete REST API spec with all endpoints
2. **FIX Message Specifications** - FIX 4.2/4.4 message definitions
3. **Database Schema** - Complete Prisma schema with all new models
4. **Sequence Diagrams** - PlantUML flows for all processes
5. **CSD File Templates** - Settlement file formats
6. **Integration Test Suite** - End-to-end test scenarios
7. **Deployment Architecture** - Infrastructure and DevOps setup

**Which would you like me to create first?**

---

*This architecture positions TreasuryDirect Ghana as the most advanced digital securities platform in West Africa, with production-grade integration to all critical financial market infrastructure.*
