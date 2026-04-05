import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../../src/app';
import { createVerifiedUser } from '../fixtures/user.fixture';
import type { Express } from 'express';

jest.mock('../../src/config/redis', () => {
  const store = new Map<string, string>();
  return {
    getRedisClient: () => ({
      set: jest.fn((k: string, v: string) => { store.set(k, v); return Promise.resolve('OK'); }),
      get: jest.fn((k: string) => Promise.resolve(store.get(k) ?? null)),
      del: jest.fn((...keys: string[]) => { keys.forEach(k => store.delete(k)); return Promise.resolve(1); }),
      keys: jest.fn(() => Promise.resolve([])),
      call: jest.fn(),
      connect: jest.fn(),
    }),
    connectRedis: jest.fn(),
    disconnectRedis: jest.fn(),
  };
});

let app: Express;
let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await mongoose.connection.db?.dropDatabase();
});

describe('POST /api/v1/hikes', () => {
  it('creates a hike when authenticated', async () => {
    const { accessToken } = await createVerifiedUser();

    const response = await request(app)
      .post('/api/v1/hikes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Blue Ridge Sunrise',
        description: 'A beautiful sunrise hike along the Blue Ridge Parkway.',
        trailName: 'Blue Ridge Trail',
        locationName: 'Blue Ridge, VA',
        latitude: 37.8,
        longitude: -79.5,
        difficulty: 'moderate',
        date: new Date(Date.now() + 7 * 86400000).toISOString(),
        duration: 240,
        maxGroupSize: 8,
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.title).toBe('Blue Ridge Sunrise');
  });

  it('rejects unauthenticated hike creation', async () => {
    const response = await request(app)
      .post('/api/v1/hikes')
      .send({ title: 'Test', description: 'Test', trailName: 'Trail', locationName: 'Loc', latitude: 0, longitude: 0, difficulty: 'easy', date: new Date().toISOString(), duration: 120, maxGroupSize: 4 });

    expect(response.status).toBe(401);
  });
});

describe('GET /api/v1/hikes', () => {
  it('returns empty list when no hikes exist', async () => {
    const response = await request(app).get('/api/v1/hikes');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});
