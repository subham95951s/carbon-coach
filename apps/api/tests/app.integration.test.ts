import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';

describe('api integration', () => {
  it('responds on health endpoint', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('validates auth request', async () => {
    const res = await request(app).post('/auth/register').send({ email: 'bad', password: '123' });
    expect(res.status).toBe(400);
  });
});
