import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

const credentials = { email: 'ada@example.com', password: 'password123' };

describe('Persistence (e2e)', () => {
  let dir: string;
  let app: INestApplication<App> | undefined;

  async function startApp() {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const instance =
      moduleFixture.createNestApplication<INestApplication<App>>();
    await instance.init();
    return instance;
  }

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'code-connect-e2e-'));
    vi.stubEnv('DATABASE_URL', join(dir, 'app.db'));
  });

  afterAll(async () => {
    await app?.close();
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  it('keeps users across application restarts', async () => {
    app = await startApp();
    const created = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Ada', ...credentials })
      .expect(201);
    await app.close();

    app = await startApp();
    const token = await request(app.getHttpServer())
      .post('/auth/tokens')
      .send(credentials)
      .expect(200);
    const me = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${token.body.accessToken}`)
      .expect(200);

    expect(me.body).toEqual(created.body);
    await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Ada', ...credentials })
      .expect(409);
  });
});
