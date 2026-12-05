import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createDatabase } from '../db/create-database.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import { PasswordHasher } from './password-hasher.js';

describe('AuthService', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });
  let service: AuthService;
  let userId: string;

  beforeAll(async () => {
    const hasher = new PasswordHasher();
    const users = new UsersService(createDatabase(':memory:'), hasher);
    ({ id: userId } = await users.create({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'password123',
    }));
    service = new AuthService(users, hasher, jwtService);
  });

  it('issues a token for valid credentials', async () => {
    const result = await service.signIn({
      email: 'ada@example.com',
      password: 'password123',
    });

    expect(result.tokenType).toBe('Bearer');
    await expect(
      jwtService.verifyAsync(result.accessToken),
    ).resolves.toMatchObject({ sub: userId, email: 'ada@example.com' });
  });

  it.each([
    ['ada@example.com', 'wrong-password'],
    ['nobody@example.com', 'password123'],
  ])('rejects %s with the same error', async (email, password) => {
    await expect(service.signIn({ email, password })).rejects.toThrow(
      new UnauthorizedException('Invalid credentials'),
    );
  });
});
