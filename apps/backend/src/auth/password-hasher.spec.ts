import { PasswordHasher } from './password-hasher.js';

describe('PasswordHasher', () => {
  const hasher = new PasswordHasher();

  it('verifies the right password only', async () => {
    const hash = await hasher.hash('correct-password');

    await expect(hasher.verify('correct-password', hash)).resolves.toBe(true);
    await expect(hasher.verify('wrong-password', hash)).resolves.toBe(false);
  });

  it('salts each hash', async () => {
    expect(await hasher.hash('same')).not.toBe(await hasher.hash('same'));
  });

  it('returns false when there is no stored hash', async () => {
    await expect(hasher.verify('dummy-password')).resolves.toBe(false);
  });
});
