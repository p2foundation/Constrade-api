"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionUtil = void 0;
const crypto = __importStar(require("crypto"));
class EncryptionUtil {
    static ALGORITHM = 'aes-256-gcm';
    static IV_LENGTH = 16;
    static SALT_LENGTH = 64;
    static TAG_LENGTH = 16;
    static KEY_LENGTH = 32;
    static ITERATIONS = 100000;
    static getKey() {
        const masterKey = process.env.ENCRYPTION_KEY || process.env.SECRET_KEY || 'default-key-change-in-production';
        return crypto
            .createHash('sha256')
            .update(masterKey)
            .digest();
    }
    static encrypt(text) {
        try {
            const key = this.getKey();
            const iv = crypto.randomBytes(this.IV_LENGTH);
            const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);
            let encrypted = cipher.update(text, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            const tag = cipher.getAuthTag();
            return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted;
        }
        catch (error) {
            throw new Error(`Encryption failed: ${error.message}`);
        }
    }
    static decrypt(encryptedData) {
        try {
            const key = this.getKey();
            const parts = encryptedData.split(':');
            if (parts.length !== 3) {
                throw new Error('Invalid encrypted data format');
            }
            const iv = Buffer.from(parts[0], 'hex');
            const tag = Buffer.from(parts[1], 'hex');
            const encrypted = parts[2];
            const decipher = crypto.createDecipheriv(this.ALGORITHM, key, iv);
            decipher.setAuthTag(tag);
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        }
        catch (error) {
            throw new Error(`Decryption failed: ${error.message}`);
        }
    }
    static hash(data, salt) {
        const usedSalt = salt || crypto.randomBytes(this.SALT_LENGTH).toString('hex');
        const hash = crypto
            .pbkdf2Sync(data, usedSalt, this.ITERATIONS, this.KEY_LENGTH, 'sha256')
            .toString('hex');
        return { hash, salt: usedSalt };
    }
    static verify(data, hash, salt) {
        const computedHash = crypto
            .pbkdf2Sync(data, salt, this.ITERATIONS, this.KEY_LENGTH, 'sha256')
            .toString('hex');
        return computedHash === hash;
    }
    static mask(data, type = 'generic') {
        if (!data || data.length < 4) {
            return '****';
        }
        switch (type) {
            case 'email':
                const [local, domain] = data.split('@');
                if (local.length <= 2) {
                    return `${local[0]}***@${domain}`;
                }
                return `${local.substring(0, 2)}***@${domain}`;
            case 'account':
                return `****${data.slice(-4)}`;
            case 'phone':
                return `****${data.slice(-4)}`;
            default:
                if (data.length <= 4) {
                    return '****';
                }
                return `${data.substring(0, 2)}***${data.slice(-2)}`;
        }
    }
}
exports.EncryptionUtil = EncryptionUtil;
//# sourceMappingURL=encryption.util.js.map