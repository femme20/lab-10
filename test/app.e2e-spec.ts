import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';

describe('VVANS E-Commerce NestJS Auth & RBAC API', () => {
  let app: INestApplication;
  let adminAccess: string;
  let customerAccess: string;
  const server = () => app.getHttpServer();

  async function login(email: string, password: string) {
    const res = await request(server()).post('/api/auth/login').send({ email, password }).expect(201);
    expect(res.body.success).toBe(true);
    return res.body.data.tokens as { accessToken: string; refreshToken: string };
  }

  beforeAll(async () => {
    process.env.JWT_ACCESS_SECRET = 'TEST_ACCESS_SECRET_123456789012345678901234567890';
    process.env.JWT_REFRESH_SECRET = 'TEST_REFRESH_SECRET_123456789012345678901234567890';
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configureApp(app);
    await app.init();
    adminAccess = (await login('admin@vvans.test', 'Admin@12345')).accessToken;
    customerAccess = (await login('customer@vvans.test', 'Customer@12345')).accessToken;
  });

  afterAll(async () => {
    await app?.close();
  });

  it('allows public access to products and reviews', async () => {
    const products = await request(server()).get('/api/products').expect(200);
    expect(products.body.data).toHaveLength(6);

    const reviews = await request(server()).get('/api/reviews').expect(200);
    expect(reviews.body.data).toHaveLength(3);
  });

  it('enforces RBAC: only ADMIN can create products or view all orders (401 vs 403)', async () => {
    const payload = {
      name: 'Orion',
      price: 150,
      image: 'images/vanos.jpg',
      category: 'Sunglasses',
      description: 'Titanium Aviator',
    };

    await request(server()).post('/api/products').send(payload).expect(401);
    await request(server())
      .post('/api/products')
      .set('Authorization', `Bearer ${customerAccess}`)
      .send(payload)
      .expect(403);

    const created = await request(server())
      .post('/api/products')
      .set('Authorization', `Bearer ${adminAccess}`)
      .send(payload)
      .expect(201);
    expect(created.body.data.name).toBe('Orion');

    await request(server())
      .get('/api/orders/all')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(403);

    await request(server())
      .get('/api/orders/all')
      .set('Authorization', `Bearer ${adminAccess}`)
      .expect(200);
  });

  it('allows authenticated customer to manage cart and checkout', async () => {
    const added = await request(server())
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerAccess}`)
      .send({ productId: 1, quantity: 2 })
      .expect(201);
    expect(added.body.data.total).toBe(240);

    const order = await request(server())
      .post('/api/checkout')
      .set('Authorization', `Bearer ${customerAccess}`)
      .send({
        fullName: 'Ayesha Khan',
        email: 'customer@vvans.test',
        phone: '+1 555 019 2834',
        address: '123 Park Ave',
        city: 'New York',
        postalCode: '10001',
      })
      .expect(201);
    expect(order.body.data.total).toBe(240);
  });
});
