import * as crypto from 'crypto';

/**
 * Encryption utility for sensitive data
 * Uses AES-256-GCM for authenticated encryption
 */
export class EncryptionUtil {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly IV_LENGTH = 16;
  private static readonly SALT_LENGTH = 64;
  private static readonly TAG_LENGTH = 16;
  private static readonly KEY_LENGTH = 32;
  private static readonly ITERATIONS = 100000;

  /**
   * Get encryption key from environment or generate from master key
   */
  private static getKey(): Buffer {
    const masterKey = process.env.ENCRYPTION_KEY || process.env.SECRET_KEY || 'default-key-change-in-production';
    
    // In production, use a proper key derivation function
    // For now, we'll use a simple hash (NOT SECURE FOR PRODUCTION)
    return crypto
      .createHash('sha256')
      .update(masterKey)
      .digest();
  }

  /**
   * Encrypt sensitive data
   */
  static encrypt(text: string): string {
    try {
      const key = this.getKey();
      const iv = crypto.randomBytes(this.IV_LENGTH);
      const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);

      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const tag = cipher.getAuthTag();

      // Return IV + Tag + Encrypted data
      return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted;
    } catch (error) {
      throw new Error(`Encryption failed: ${error.message}`);
    }
  }

  /**
   * Decrypt sensitive data
   */
  static decrypt(encryptedData: string): string {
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
    } catch (error) {
      throw new Error(`Decryption failed: ${error.message}`);
    }
  }

  /**
   * Hash sensitive data (one-way, for storage)
   */
  static hash(data: string, salt?: string): { hash: string; salt: string } {
    const usedSalt = salt || crypto.randomBytes(this.SALT_LENGTH).toString('hex');
    const hash = crypto
      .pbkdf2Sync(data, usedSalt, this.ITERATIONS, this.KEY_LENGTH, 'sha256')
      .toString('hex');

    return { hash, salt: usedSalt };
  }

  /**
   * Verify hashed data
   */
  static verify(data: string, hash: string, salt: string): boolean {
    const computedHash = crypto
      .pbkdf2Sync(data, salt, this.ITERATIONS, this.KEY_LENGTH, 'sha256')
      .toString('hex');

    return computedHash === hash;
  }

  /**
   * Mask sensitive data for logging (e.g., account numbers, emails)
   */
  static mask(data: string, type: 'email' | 'account' | 'phone' | 'generic' = 'generic'): string {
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
        // Show last 4 digits
        return `****${data.slice(-4)}`;

      case 'phone':
        // Show last 4 digits
        return `****${data.slice(-4)}`;

      default:
        // Show first 2 and last 2 characters
        if (data.length <= 4) {
          return '****';
        }
        return `${data.substring(0, 2)}***${data.slice(-2)}`;
    }
  }
}

