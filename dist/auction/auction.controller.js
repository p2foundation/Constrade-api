"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuctionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auction_service_1 = require("./auction.service");
const create_auction_dto_1 = require("./dto/create-auction.dto");
const update_auction_dto_1 = require("./dto/update-auction.dto");
const create_bid_dto_1 = require("./dto/create-bid.dto");
const auction_dto_1 = require("./dto/auction.dto");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const public_decorator_1 = require("../common/decorators/public.decorator");
let AuctionController = class AuctionController {
    auctionService;
    constructor(auctionService) {
        this.auctionService = auctionService;
    }
    create(createAuctionDto) {
        return this.auctionService.createAuction(createAuctionDto);
    }
    findAll() {
        return this.auctionService.getAllAuctions();
    }
    getUpcoming() {
        return this.auctionService.getUpcomingAuctions();
    }
    getOpen() {
        return this.auctionService.getOpenAuctions();
    }
    update(id, updateAuctionDto) {
        return this.auctionService.updateAuction(id, updateAuctionDto);
    }
    openAuction(id) {
        return this.auctionService.openAuction(id);
    }
    closeAuction(id) {
        return this.auctionService.closeAuction(id);
    }
    processResults(id, results) {
        return this.auctionService.processAuctionResults(id, results);
    }
    placeBid(createBidDto, userId) {
        return this.auctionService.placeBid(userId, createBidDto);
    }
    getUserBids(userId) {
        return this.auctionService.getUserBids(userId);
    }
    getUserSettlements(userId) {
        return this.auctionService.getUserSettlements(userId);
    }
    cancelBid(bidId, userId) {
        return this.auctionService.cancelBid(userId, bidId);
    }
    findOne(id) {
        return this.auctionService.getAuctionById(id);
    }
};
exports.AuctionController = AuctionController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Create a new auction',
        description: 'Create a new treasury auction. Only administrators can create auctions.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Auction created successfully',
        type: auction_dto_1.AuctionDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid auction data',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiBody)({ type: create_auction_dto_1.CreateAuctionDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_auction_dto_1.CreateAuctionDto]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "create", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get all auctions',
        description: 'Retrieve a paginated list of all treasury auctions with optional filtering.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Auctions retrieved successfully',
        type: auction_dto_1.AuctionListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'securityType', required: false, description: 'Filter by security type' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, description: 'Filter by auction status' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "findAll", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('upcoming'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get upcoming auctions',
        description: 'Retrieve all upcoming treasury auctions that are not yet open for bidding.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Upcoming auctions retrieved successfully',
        type: [auction_dto_1.AuctionDto],
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "getUpcoming", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('open'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get open auctions',
        description: 'Retrieve all currently open treasury auctions available for bidding.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Open auctions retrieved successfully',
        type: [auction_dto_1.AuctionDto],
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "getOpen", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Update auction',
        description: 'Update auction details. Only administrators can modify auctions.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Auction updated successfully',
        type: auction_dto_1.AuctionDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid update data',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Auction not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Auction ID' }),
    (0, swagger_1.ApiBody)({ type: update_auction_dto_1.UpdateAuctionDto }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_auction_dto_1.UpdateAuctionDto]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/open'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Open auction for bidding',
        description: 'Open an auction to accept bids from users. Only administrators can open auctions.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Auction opened successfully',
        type: auction_dto_1.AuctionDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Auction not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Auction ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "openAuction", null);
__decorate([
    (0, common_1.Post)(':id/close'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Close auction',
        description: 'Close an auction to stop accepting bids. Only administrators can close auctions.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Auction closed successfully',
        type: auction_dto_1.AuctionDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Auction not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Auction ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "closeAuction", null);
__decorate([
    (0, common_1.Post)(':id/process-results'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Process auction results',
        description: 'Process and allocate auction results to winning bids. Only administrators can process results.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Auction results processed successfully',
        type: auction_dto_1.AuctionDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid results data',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Auction not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Auction ID' }),
    (0, swagger_1.ApiBody)({ description: 'Auction results data', required: true }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "processResults", null);
__decorate([
    (0, common_1.Post)('bid'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({
        summary: 'Place a bid',
        description: 'Submit a bid for an open treasury auction. Users can place competitive or non-competitive bids.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Bid placed successfully',
        type: auction_dto_1.CreateBidResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid bid data or insufficient funds',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Auction not found or closed',
    }),
    (0, swagger_1.ApiBody)({ type: create_bid_dto_1.CreateBidDto }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_bid_dto_1.CreateBidDto, String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "placeBid", null);
__decorate([
    (0, common_1.Get)('my-bids'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user bids',
        description: 'Retrieve all bids placed by the currently authenticated user with optional filtering.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'User bids retrieved successfully',
        type: auction_dto_1.BidListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'auctionId', required: false, description: 'Filter by auction ID' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, description: 'Filter by bid status' }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, description: 'Filter by bid type' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "getUserBids", null);
__decorate([
    (0, common_1.Get)('my-settlements'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user settlements',
        description: 'Retrieve all pending settlements for allocated bids for the currently authenticated user.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'User settlements retrieved successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "getUserSettlements", null);
__decorate([
    (0, common_1.Delete)('bids/:bidId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Cancel bid',
        description: 'Cancel a pending bid. Users can only cancel their own bids that have not been processed.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Bid cancelled successfully',
        type: auction_dto_1.BidDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Cannot cancel processed bid or bid belongs to another user',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Bid not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'bidId', description: 'Bid ID' }),
    __param(0, (0, common_1.Param)('bidId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "cancelBid", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get auction by ID',
        description: 'Retrieve detailed information about a specific treasury auction.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Auction retrieved successfully',
        type: auction_dto_1.AuctionDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Auction not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Auction ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AuctionController.prototype, "findOne", null);
exports.AuctionController = AuctionController = __decorate([
    (0, swagger_1.ApiTags)('Auctions'),
    (0, common_1.Controller)('auctions'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [auction_service_1.AuctionService])
], AuctionController);
//# sourceMappingURL=auction.controller.js.map