import { ConflictException } from '@nestjs/common';
import { PasswordHasher } from '../auth/password-hasher.js';
import { createDatabase, Database } from '../db/create-database.js';
import { UsersService } from './users.service.js';

const input = {
  name: 'Ada',
  email: 'ada@example.com',
  password: 'password123',
};

describe('UsersService', () => {
  let db: Database;
  let service: UsersService;

  beforeEach(() => {
    db = createDatabase(':memory:');
    service = new UsersService(db, new PasswordHasher());
  });

  afterEach(() => {
    db.$client.close();
  });

  it('creates a user and finds it by id and email', async () => {
    const user = await service.create(input);

    expect(user.passwordHash).not.toContain(input.password);
    await expect(service.findById(user.id)).resolves.toEqual(user);
    await expect(service.findByEmail('ADA@example.com')).resolves.toEqual(user);
  });

  it('returns undefined for unknown users', async () => {
    await expect(service.findById('missing')).resolves.toBeUndefined();
    await expect(
      service.findByEmail('nobody@example.com'),
    ).resolves.toBeUndefined();
  });

  it('keeps users in the database, not in the service', async () => {
    const user = await service.create(input);

    const other = new UsersService(db, new PasswordHasher());

    await expect(other.findById(user.id)).resolves.toEqual(user);
  });

  it('rethrows errors other than a duplicate email', async () => {
    db.$client.exec('DROP TABLE users');

    const failure = service.create(input);

    await expect(failure).rejects.toThrow();
    await expect(failure).rejects.not.toBeInstanceOf(ConflictException);
  });

  it('rejects a duplicate email, even when requests are concurrent', async () => {
    const results = await Promise.allSettled([
      service.create(input),
      service.create({ ...input, email: 'ADA@example.com' }),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    await expect(service.create(input)).rejects.toThrow(ConflictException);
  });
});
