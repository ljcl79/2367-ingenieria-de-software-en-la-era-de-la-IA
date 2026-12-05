import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Injectable } from '@nestjs/common';

const KEY_LENGTH = 64;
const scryptAsync = promisify<string, Buffer, number, Buffer>(scrypt);

@Injectable()
export class PasswordHasher {
  private dummyHash?: Promise<string>;

  async hash(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await scryptAsync(password, salt, KEY_LENGTH);
    return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
  }

  /**
   * Without a stored hash it still runs scrypt and returns false, so response
   * time doesn't reveal whether an account exists.
   */
  async verify(password: string, storedHash?: string): Promise<boolean> {
    const target =
      storedHash ?? (await (this.dummyHash ??= this.hash('dummy-password')));
    const [, salt, expected] = target.split('$');
    const expectedKey = Buffer.from(expected, 'base64');
    const key = await scryptAsync(
      password,
      Buffer.from(salt, 'base64'),
      expectedKey.length,
    );
    return timingSafeEqual(key, expectedKey) && storedHash !== undefined;
  }
}
