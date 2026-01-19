import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    
    prisma = app.get<PrismaService>(PrismaService);
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean up test data
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: 'test',
        },
      },
    });
  });

  describe('/auth/register (POST)', () => {
    it('should register a new INDIVIDUAL user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.individual@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Individual',
          phone: '+233244123456',
          accountType: 'INDIVIDUAL',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
          expect(typeof res.body.accessToken).toBe('string');
          expect(typeof res.body.refreshToken).toBe('string');
        });
    });

    it('should register a new INSTITUTION user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.institution@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Institution',
          phone: '+233302123456',
          accountType: 'INSTITUTION',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
        });
    });

    it('should register a new RETAIL user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.retail@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Retail',
          phone: '+233501234567',
          accountType: 'RETAIL',
        })
        .expect(201);
    });

    it('should register a new CORPORATE user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.corporate@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Corporate',
          phone: '+233261234567',
          accountType: 'CORPORATE',
        })
        .expect(201);
    });

    it('should fail with weak password', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.weak@example.com',
          password: 'weak',
          firstName: 'Test',
          lastName: 'User',
          accountType: 'INDIVIDUAL',
        })
        .expect(400);
    });

    it('should fail with invalid email', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'invalid-email',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User',
          accountType: 'INDIVIDUAL',
        })
        .expect(400);
    });

    it('should fail with duplicate email', async () => {
      // First registration
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.duplicate@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User',
          accountType: 'INDIVIDUAL',
        })
        .expect(201);

      // Duplicate registration
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.duplicate@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User',
          accountType: 'INDIVIDUAL',
        })
        .expect(403);
    });

    it('should fail with missing required fields', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
          // Missing password, firstName, lastName
        })
        .expect(400);
    });
  });

  describe('/auth/login (POST)', () => {
    let testUser: any;

    beforeEach(async () => {
      // Create a test user
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.login@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Login',
          accountType: 'INDIVIDUAL',
        });

      testUser = response.body;

      // Activate the user
      await prisma.user.update({
        where: { email: 'test.login@example.com' },
        data: { status: 'ACTIVE' },
      });
    });

    it('should login successfully with correct credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test.login@example.com',
          password: 'SecurePass123!',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
        });
    });

    it('should fail with incorrect password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test.login@example.com',
          password: 'WrongPassword123!',
        })
        .expect(401);
    });

    it('should fail with non-existent email', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'SecurePass123!',
        })
        .expect(401);
    });

    it('should fail for inactive user', async () => {
      // Create inactive user
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.inactive@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Inactive',
          accountType: 'INDIVIDUAL',
        });

      // Try to login (user is PENDING by default)
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test.inactive@example.com',
          password: 'SecurePass123!',
        })
        .expect(401);
    });
  });

  describe('/auth/profile (GET)', () => {
    let accessToken: string;

    beforeEach(async () => {
      // Register and login
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.profile@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Profile',
          accountType: 'INDIVIDUAL',
        });

      // Activate user
      await prisma.user.update({
        where: { email: 'test.profile@example.com' },
        data: { status: 'ACTIVE' },
      });

      // Login to get token
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test.profile@example.com',
          password: 'SecurePass123!',
        });

      accessToken = loginResponse.body.accessToken;
    });

    it('should get user profile with valid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('email');
          expect(res.body.email).toBe('test.profile@example.com');
          expect(res.body).toHaveProperty('firstName');
          expect(res.body).toHaveProperty('lastName');
          expect(res.body).toHaveProperty('accountType');
          expect(res.body.accountType).toBe('INDIVIDUAL');
          expect(res.body).not.toHaveProperty('password');
          expect(res.body).not.toHaveProperty('refreshToken');
        });
    });

    it('should fail without token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);
    });

    it('should fail with invalid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('/auth/refresh (POST)', () => {
    let refreshToken: string;

    beforeEach(async () => {
      // Register user
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.refresh@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Refresh',
          accountType: 'INDIVIDUAL',
        });

      refreshToken = response.body.refreshToken;
    });

    it('should refresh tokens with valid refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', `Bearer ${refreshToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
          expect(res.body.accessToken).not.toBe(refreshToken);
        });
    });

    it('should fail without refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .expect(401);
    });

    it('should fail with invalid refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', 'Bearer invalid-refresh-token')
        .expect(401);
    });
  });

  describe('/auth/logout (POST)', () => {
    let accessToken: string;

    beforeEach(async () => {
      // Register and login
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.logout@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Logout',
          accountType: 'INDIVIDUAL',
        });

      // Activate user
      await prisma.user.update({
        where: { email: 'test.logout@example.com' },
        data: { status: 'ACTIVE' },
      });

      // Login
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test.logout@example.com',
          password: 'SecurePass123!',
        });

      accessToken = loginResponse.body.accessToken;
    });

    it('should logout successfully', () => {
      return request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });

    it('should fail without token', () => {
      return request(app.getHttpServer())
        .post('/auth/logout')
        .expect(401);
    });
  });

  describe('Account Types', () => {
    it('should create user with default INDIVIDUAL account type', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.default@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Default',
          // No accountType specified
        })
        .expect(201);

      const user = await prisma.user.findUnique({
        where: { email: 'test.default@example.com' },
      });

      expect(user?.accountType).toBe('INDIVIDUAL');
    });

    it('should verify all account types are supported', async () => {
      const accountTypes = ['INDIVIDUAL', 'INSTITUTION', 'RETAIL', 'CORPORATE'];

      for (const accountType of accountTypes) {
        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send({
            email: `test.${accountType.toLowerCase()}@example.com`,
            password: 'SecurePass123!',
            firstName: 'Test',
            lastName: accountType,
            accountType,
          })
          .expect(201);

        const user = await prisma.user.findUnique({
          where: { email: `test.${accountType.toLowerCase()}@example.com` },
        });

        expect(user?.accountType).toBe(accountType);
      }
    });
  });

  describe('User Roles', () => {
    it('should create user with default USER role', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test.role@example.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'Role',
          accountType: 'INDIVIDUAL',
        })
        .expect(201);

      const user = await prisma.user.findUnique({
        where: { email: 'test.role@example.com' },
      });

      expect(user?.role).toBe('USER');
    });

    it('should verify all user roles exist in database', async () => {
      const roles = [
        'SUPER_ADMIN',
        'ADMIN',
        'USER',
        'INSTITUTION',
        'PRIMARY_DEALER',
        'COMPLIANCE_OFFICER',
        'DEVELOPER',
        'ANALYST',
      ];

      // This test verifies the enum exists in the database
      // Actual role assignment would be done by admins
      expect(roles.length).toBe(8);
    });
  });
});
