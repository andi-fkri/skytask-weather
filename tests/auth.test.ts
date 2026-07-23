import request from 'supertest';
import app from '../src/server';
import { hashPassword, comparePassword, generateAccessToken, verifyAccessToken } from '../src/services/authService';

describe('Auth Service & Endpoints Unit Tests', () => {
  const testEmail = `testuser_${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  let authToken: string;

  test('hashPassword and comparePassword work correctly', async () => {
    const hashed = await hashPassword('secret123');
    expect(hashed).not.toBe('secret123');
    const isMatch = await comparePassword('secret123', hashed);
    expect(isMatch).toBe(true);
    const isInvalid = await comparePassword('wrongpass', hashed);
    expect(isInvalid).toBe(false);
  });

  test('generateAccessToken and verifyAccessToken work correctly', () => {
    const payload = { userId: 'test-uuid-123', email: 'test@example.com' };
    const token = generateAccessToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.email).toBe(payload.email);
  });

  test('POST /auth/register registers a new user', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: testEmail, password: testPassword });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(testEmail);
  });

  test('POST /auth/register rejects duplicate email', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: testEmail, password: testPassword });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already registered/i);
  });

  test('POST /auth/login logs in user and returns JWT token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testEmail, password: testPassword });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    authToken = res.body.data.token;
  });

  test('POST /auth/login fails with invalid credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testEmail, password: 'WrongPassword' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /auth/logout succeeds with valid token', async () => {
    const res = await request(app)
      .post('/auth/logout')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('POST /auth/logout fails without token', async () => {
    const res = await request(app)
      .post('/auth/logout');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
