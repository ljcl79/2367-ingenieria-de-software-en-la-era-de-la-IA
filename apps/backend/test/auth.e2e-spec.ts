import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { setupSwagger } from './../src/swagger.js';

const credentials = { email: 'ada@example.com', password: 'password123' };

describe('Auth flow (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('registers, signs in and reads the current user', async () => {
    const created = await http()
      .post('/users')
      .send({ name: ' Ada ', ...credentials, email: ' ADA@example.com ' })
      .expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      name: 'Ada',
      email: 'ada@example.com',
      createdAt: expect.any(String),
    });
    expect(created.headers.location).toBe(`/users/${created.body.id}`);

    await http()
      .post('/users')
      .send({ name: 'Ada', ...credentials })
      .expect(409);

    const token = await http()
      .post('/auth/tokens')
      .send(credentials)
      .expect(200)
      .expect('Cache-Control', 'no-store');
    expect(token.body).toMatchObject({ tokenType: 'Bearer', expiresIn: 3600 });

    const me = await http()
      .get('/users/me')
      .set('Authorization', `Bearer ${token.body.accessToken}`)
      .expect(200)
      .expect('Cache-Control', 'no-store');
    expect(me.body).toEqual(created.body);
  });

  it('rejects invalid bodies with 400', async () => {
    const response = await http()
      .post('/users')
      .send({ name: '', email: 'nope', password: 'short' })
      .expect(400);
    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
      message: expect.any(Array),
    });

    await http().post('/auth/tokens').send({}).expect(400);
  });

  it('rejects wrong credentials and missing tokens with 401', async () => {
    await http()
      .post('/auth/tokens')
      .send({ ...credentials, password: 'wrong-password' })
      .expect(401);
    await http().get('/users/me').expect(401);
  });

  it('documents the endpoints in Swagger', async () => {
    const { body } = await http().get('/docs-json').expect(200);

    expect(Object.keys(body.paths)).toEqual(
      expect.arrayContaining(['/users', '/auth/tokens', '/users/me']),
    );
    expect(body.components.securitySchemes.bearer).toBeDefined();
    expect(body.paths['/users/me'].get.security).toEqual([{ bearer: [] }]);
    expect(
      body.paths['/users'].post.requestBody.content['application/json'].schema,
    ).toBeDefined();
  });
});
