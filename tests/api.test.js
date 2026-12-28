const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

jest.mock('../models', () => {
  const mockUser = {
    id_user: 1,
    nama: 'Test User',
    email: 'user@stepvibe.id',
    password_hash: '$2a$10$abcdefghijklmnopqrstuv',
    role: 'user',
    tinggi_badan: 170,
    berat_badan: 65,
    target_langkah: 10000,
    avatar_url: null,
    update: jest.fn().mockResolvedValue(true),
    destroy: jest.fn().mockResolvedValue(true),
  };

  return {
    sequelize: {
      authenticate: jest.fn().mockResolvedValue(true),
      sync: jest.fn().mockResolvedValue(true),
    },
    User: {
      findOne: jest.fn(),
      findByPk: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
    },
    StepLog: {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      destroy: jest.fn(),
      sum: jest.fn(),
    },
    DailyReminder: {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      destroy: jest.fn(),
    },
    AchievementBadge: {
      findAll: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
      destroy: jest.fn(),
    },
    UserBadge: {
      findAll: jest.fn(),
      findOrCreate: jest.fn(),
    },
    Challenge: {
      findAll: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
      destroy: jest.fn(),
    },
    ChallengeParticipant: {
      findOrCreate: jest.fn(),
      findOne: jest.fn(),
    },
    _mockUser: mockUser,
  };
});

const app = require('../server');
const models = require('../models');

const userToken = jwt.sign(
  { id_user: 1, email: 'user@stepvibe.id', role: 'user' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

const adminToken = jwt.sign(
  { id_user: 2, email: 'admin@stepvibe.id', role: 'admin' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

describe('StepVibe REST API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET / returns API info and docs link', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.docs).toBe('/api-docs');
  });

  test('GET /api-docs.json returns OpenAPI 3.0 spec with bearerAuth', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.statusCode).toBe(200);
    expect(res.body.openapi).toBe('3.0.0');
    expect(res.body.components.securitySchemes.bearerAuth).toBeDefined();
    expect(res.body.paths['/api/auth/login']).toBeDefined();
    expect(res.body.paths['/api/step-logs']).toBeDefined();
    expect(res.body.paths['/api/reminders']).toBeDefined();
    expect(res.body.paths['/api/badges']).toBeDefined();
    expect(res.body.paths['/api/challenges']).toBeDefined();
    expect(res.body.paths['/api/users']).toBeDefined();
  });

  test('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.database).toBe('connected');
  });

  test('POST /api/auth/register validates input', async () => {
    const res = await request(app).post('/api/auth/register').send({
      nama: 'Ab',
      email: 'invalid-email',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register creates user', async () => {
    models.User.findOne.mockResolvedValue(null);
    models.User.create.mockResolvedValue({
      id_user: 10,
      nama: 'Budi Santoso',
      email: 'budi@stepvibe.id',
      role: 'user',
    });

    const res = await request(app).post('/api/auth/register').send({
      nama: 'Budi Santoso',
      email: 'budi@stepvibe.id',
      password: 'password123',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe('budi@stepvibe.id');
  });

  test('GET /api/users denies non-admin with 403', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('GET /api/users allows admin and supports search', async () => {
    models.User.findAll.mockResolvedValue([
      { id_user: 1, nama: 'Budi', email: 'budi@stepvibe.id', role: 'user' },
    ]);

    const res = await request(app)
      .get('/api/users?q=Budi')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('POST /api/step-logs creates step log with calculated metrics', async () => {
    models.User.findByPk.mockResolvedValue({ tinggi_badan: 170, berat_badan: 65 });
    models.StepLog.create.mockResolvedValue({
      id_log: 1,
      id_user: 1,
      tanggal: '2026-12-28',
      jumlah_langkah: 10000,
      jarak_km: 7.06,
      kalori_terbakar: 422.5,
      catatan: 'Lari pagi',
    });

    const res = await request(app)
      .post('/api/step-logs')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        tanggal: '2026-12-28',
        jumlah_langkah: 10000,
        catatan: 'Lari pagi',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.jumlah_langkah).toBe(10000);
  });

  test('GET /api/reminders returns user reminders', async () => {
    models.DailyReminder.findAll.mockResolvedValue([
      { id_reminder: 1, judul: 'Jalan Sore', waktu_pengingat: '17:00', is_active: true },
    ]);

    const res = await request(app)
      .get('/api/reminders?q=Jalan')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('POST /api/badges/:id/claim checks total steps', async () => {
    models.AchievementBadge.findByPk.mockResolvedValue({
      id_badge: 1,
      nama_badge: 'Langkah Pertama',
      syarat_langkah: 5000,
    });
    models.StepLog.sum.mockResolvedValue(8000);
    models.UserBadge.findOrCreate.mockResolvedValue([{ id_user_badge: 1, id_user: 1, id_badge: 1 }, true]);

    const res = await request(app)
      .post('/api/badges/1/claim')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
  });

  test('POST /api/challenges requires admin', async () => {
    const res = await request(app)
      .post('/api/challenges')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        judul: 'Test Challenge',
        deskripsi: 'Deskripsi',
        target_langkah: 10000,
        tanggal_mulai: '2026-12-28',
        tanggal_selesai: '2027-01-04',
      });
    expect(res.statusCode).toBe(403);
  });

  test('GET /api/nonexistent returns 404 JSON', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
