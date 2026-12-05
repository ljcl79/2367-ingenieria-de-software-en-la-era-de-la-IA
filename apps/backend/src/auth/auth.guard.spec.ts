import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard, AuthenticatedRequest } from './auth.guard.js';

describe('AuthGuard', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });
  const reflector = new Reflector();
  const guard = new AuthGuard(jwtService, reflector);

  function contextFor(request: Partial<AuthenticatedRequest>) {
    return {
      getHandler: () => () => undefined,
      getClass: () => class {},
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lets public routes through without a token', async () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

    await expect(guard.canActivate(contextFor({ headers: {} }))).resolves.toBe(
      true,
    );
  });

  it('identifies the user on public routes with a valid token', async () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    const token = await jwtService.signAsync({ sub: '1', email: 'a@b.com' });
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: `Bearer ${token}` },
    };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toMatchObject({ sub: '1' });
  });

  it('treats a bad token on a public route as anonymous', async () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: 'Bearer nope' },
    };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toBeUndefined();
  });

  it('sets request.user for a valid token', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'a@b.com' });
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: `Bearer ${token}` },
    };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toMatchObject({ sub: '1', email: 'a@b.com' });
  });

  it.each([
    ['no header', undefined],
    ['another scheme', 'Basic abc'],
    ['a malformed token', 'Bearer nope'],
    ['an expired token', `Bearer ${jwtService.sign({ sub: '1', exp: 1 })}`],
    [
      'a token signed with another secret',
      `Bearer ${new JwtService({ secret: 'other' }).sign({ sub: '1' })}`,
    ],
  ])('rejects %s', async (_case, authorization) => {
    await expect(
      guard.canActivate(contextFor({ headers: { authorization } })),
    ).rejects.toThrow(UnauthorizedException);
  });
});
