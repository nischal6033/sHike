import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../../src/app';
import type { Express } from 'express';

// Mock Redis for integration tests
jest.mock('../../src/config/redis', () => {
  const store = new Map<string, string>();
  return {
    getRedisClient: () => ({
      set: jest.fn((key: string, value: string) => { store.set(key, value); return Promise.resolve('OK'); }),
      get: jest.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
      del: jest.fn((...keys: string[]) => { keys.forEach(k => store.delete(k)); return Promise.resolve(keys.length); }),
      keys: jest.fn((pattern: string) => {
        const prefix = pattern.replace('*', '');
        return Promise.resolve([...store.keys()].filter(k => k.startsWith(prefix)));
      }),
      call: jest.fn(),
      connect: jest.fn(),
    }),
    connectRedis: jest.fn(),
    disconnectRedis: jest.fn(),
  };
});

// Mock email service so no emails are sent
jest.mock('../../src/services/email.service', () => ({
  emailService: {
    sendEmailVerification: jest.fn().mockResolvedValue(undefined),
    sendWelcome: jest.fn().mockResolvedValue(undefined),
    sendPasswordReset: jest.fn().mockResolvedValue(undefined),
    sendHikeReminder: jest.fn().mockResolvedValue(undefined),
  },
}));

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

describe('POST /api/v1/auth/register', () => {
  it('registers a new user successfully', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'hiker@example.com',
        password: 'Password1',
        firstName: 'Jane',
        lastName: 'Doe',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.userId).toBeTruthy();
  });

  it('rejects duplicate email', async () => {
    const userData = { email: 'hiker@example.com', password: 'Password1', firstName: 'Jane', lastName: 'Doe' };
    await request(app).post('/api/v1/auth/register').send(userData);
    const response = await request(app).post('/api/v1/auth/register').send(userData);

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it('validates password strength', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'hiker@example.com', password: 'weak', firstName: 'Jane', lastName: 'Doe' });

    expect(response.status).toBe(400);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('rejects login before email verification', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'hiker@example.com', password: 'Password1', firstName: 'Jane', lastName: 'Doe' });

    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'hiker@example.com', password: 'Password1' });

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/verify your email/i);
  });

  it('rejects invalid credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'Password1' });

    expect(response.status).toBe(401);
  });
});

describe('GET /health', () => {
  it('returns healthy status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
});
