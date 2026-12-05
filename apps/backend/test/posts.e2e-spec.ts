import { INestApplication } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import type { Database } from './../src/db/create-database.js';
import { SEED_PASSWORD, seedDatabase } from './../src/db/seed.js';

describe('Posts (e2e)', () => {
  let app: INestApplication<App>;
  let auth: string;

  const http = () => request(app.getHttpServer());
  const firstPost = async () => {
    const { body } = await http().get('/posts').expect(200);
    return `/posts/${body.items[0].id}`;
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    await seedDatabase(app.get<Database>(getDrizzleToken()));

    const { body } = await http()
      .post('/auth/tokens')
      .send({ email: 'sofia@codeconnect.dev', password: SEED_PASSWORD })
      .expect(200);
    auth = `Bearer ${body.accessToken}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('shows the feed and tags to anonymous visitors', async () => {
    const feed = await http()
      .get('/posts')
      .expect(200)
      .expect('Cache-Control', 'private, no-cache')
      .expect('Vary', /Authorization/);
    expect(feed.body.items).toHaveLength(6);
    expect(feed.body.items[0].likedByMe).toBe(false);

    const tags = await http().get('/tags').expect(200);
    expect(tags.body).toHaveLength(6);
  });

  it('only lets signed-in users like and comment', async () => {
    const url = await firstPost();

    await http().put(`${url}/likes/me`).expect(401);
    await http().post(`${url}/comments`).send({ body: 'Hola' }).expect(401);

    await http().put(`${url}/likes/me`).set('Authorization', auth).expect(204);
    const mine = await http().get('/posts').set('Authorization', auth);
    expect(mine.body.items[0].likedByMe).toBe(true);

    const comment = await http()
      .post(`${url}/comments`)
      .set('Authorization', auth)
      .send({ body: ' Hola ' })
      .expect(201);
    expect(comment.body.body).toBe('Hola');
    expect(comment.headers.location).toBe(`${url}/comments/${comment.body.id}`);
    await http().get(`${url}/comments`).expect(200);
  });

  it('validates input', async () => {
    await http().get('/posts?limit=500').expect(400);
    await http().get('/posts/nope/comments').expect(400);
    await http()
      .post(`${await firstPost()}/comments`)
      .set('Authorization', auth)
      .send({ body: '   ' })
      .expect(400);
  });
});
