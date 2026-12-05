import { randomUUID } from 'node:crypto';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { PasswordHasher } from '../auth/password-hasher.js';
import type { Database } from '../db/create-database.js';
import { users } from '../db/schema.js';
import type { CreateUserInput } from './schemas.js';
import type { User } from './user.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async create({ name, email, password }: CreateUserInput): Promise<User> {
    const user: User = {
      id: randomUUID(),
      name,
      email: email.toLowerCase(),
      passwordHash: await this.passwordHasher.hash(password),
      createdAt: new Date(),
    };

    // The unique constraint decides, so concurrent requests can't both pass.
    try {
      await this.db.insert(users).values(user);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return user;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);
    return user;
  }
}

/** Drizzle may wrap the driver error, so look through the `cause` chain. */
function isUniqueViolation(error: unknown): boolean {
  for (let e = error; e instanceof Error; e = e.cause) {
    if ('code' in e && e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return true;
    }
  }
  return false;
}
