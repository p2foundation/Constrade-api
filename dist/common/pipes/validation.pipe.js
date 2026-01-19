"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedValidationPipe = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
let EnhancedValidationPipe = class EnhancedValidationPipe {
    async transform(value, { metatype }) {
        if (!metatype || !this.toValidate(metatype)) {
            return value;
        }
        const sanitized = this.sanitizeInput(value);
        const object = (0, class_transformer_1.plainToInstance)(metatype, sanitized);
        const errors = await (0, class_validator_1.validate)(object, {
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        });
        if (errors.length > 0) {
            const messages = errors.map((error) => {
                return Object.values(error.constraints || {}).join(', ');
            });
            throw new common_1.BadRequestException({
                message: 'Validation failed',
                errors: messages,
            });
        }
        return object;
    }
    toValidate(metatype) {
        const types = [String, Boolean, Number, Array, Object];
        return !types.includes(metatype);
    }
    sanitizeInput(value) {
        if (typeof value === 'string') {
            return value
                .replace(/['";\\]/g, '')
                .replace(/--/g, '')
                .replace(/\/\*/g, '')
                .replace(/\*\//g, '')
                .trim();
        }
        if (Array.isArray(value)) {
            return value.map((item) => this.sanitizeInput(item));
        }
        if (value && typeof value === 'object') {
            const sanitized = {};
            for (const key in value) {
                if (Object.prototype.hasOwnProperty.call(value, key)) {
                    sanitized[key] = this.sanitizeInput(value[key]);
                }
            }
            return sanitized;
        }
        return value;
    }
};
exports.EnhancedValidationPipe = EnhancedValidationPipe;
exports.EnhancedValidationPipe = EnhancedValidationPipe = __decorate([
    (0, common_1.Injectable)()
], EnhancedValidationPipe);
//# sourceMappingURL=validation.pipe.js.map