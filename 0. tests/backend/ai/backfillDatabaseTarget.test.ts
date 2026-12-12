import {
  assertSafeDatabaseTarget,
  getDatabaseTarget,
} from '../../../4. backend/scripts/backfill-database-target';

describe('backfill database target', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      DATABASE_URL: '',
      DB_NAME: 'booking_system_test',
      DB_HOST: 'localhost',
      DB_PORT: '5432',
      DB_USER: 'test_user',
      DB_PASSWORD: 'test_password',
      DB_SSL: 'false',
      DB_POOL_MAX: '5',
      NODE_ENV: 'test',
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('DATABASE_URL configuration', () => {
    it('resolves a PostgreSQL URL', () => {
      process.env.DATABASE_URL =
        'postgresql://test_user:' +
        'test_password@db.example.com:5433/booking_system_test?sslmode=require';

      expect(getDatabaseTarget()).toEqual({
        host: 'db.example.com',
        port: 5433,
        database: 'booking_system_test',
        display: 'db.example.com:5433/booking_system_test',
        configurationSource: 'DATABASE_URL',
      });
    });

    it('uses the default PostgreSQL port when the URL omits one', () => {
      process.env.DATABASE_URL =
        'postgres://test_user:' +
        'test_password@localhost/booking_system_test?sslmode=verify-full';

      expect(getDatabaseTarget()).toMatchObject({
        host: 'localhost',
        port: 5432,
        database: 'booking_system_test',
      });
    });

    it.each([
      'mysql://localhost/booking_system_test',
      'not a valid URL',
    ])('rejects an unsupported or malformed URL: %s', (url) => {
      process.env.DATABASE_URL = url;

      expect(() => getDatabaseTarget()).toThrow(
        'DATABASE_URL must be a valid PostgreSQL connection URL.',
      );
    });

    it('rejects a URL without an explicit TLS mode', () => {
      process.env.DATABASE_URL =
        'postgresql://test_user:' +
        'test_password@localhost/booking_system_test';

      expect(() => getDatabaseTarget()).toThrow(
        'DATABASE_URL must explicitly require TLS',
      );
    });

    it('rejects malformed percent-encoding in the database name', () => {
      process.env.DATABASE_URL =
        'postgresql://test_user:' +
        'test_password@localhost/%E0%A4%A?sslmode=require';

      expect(() => getDatabaseTarget()).toThrow(
        'DATABASE_URL must contain a valid URL-encoded database name.',
      );
    });

    it('rejects a URL without a database name', () => {
      process.env.DATABASE_URL =
        'postgresql://test_user:' +
        'test_password@localhost/?sslmode=require';

      expect(() => getDatabaseTarget()).toThrow(
        'DATABASE_URL must specify a database name.',
      );
    });
  });

  describe('discrete configuration', () => {
    it('resolves configured host, port, and database', () => {
      expect(getDatabaseTarget()).toEqual({
        host: 'localhost',
        port: 5432,
        database: 'booking_system_test',
        display: 'localhost:5432/booking_system_test',
        configurationSource: 'DB_*',
      });
    });

    it('uses default host and port when optional variables are absent', () => {
      delete process.env.DB_HOST;
      delete process.env.DB_PORT;

      expect(getDatabaseTarget()).toMatchObject({
        host: 'localhost',
        port: 5432,
      });
    });

    it('rejects a missing database name', () => {
      delete process.env.DB_NAME;

      expect(() => getDatabaseTarget()).toThrow(
        'DB_NAME must be explicitly configured.',
      );
    });

    it('rejects a missing database user', () => {
      delete process.env.DB_USER;

      expect(() => getDatabaseTarget()).toThrow(
        'DB_USER must be explicitly configured.',
      );
    });

    it.each(['', ' ', '0', '65536', '-1', '1.5', 'invalid', '5e3'])(
      'rejects invalid port %s',
      (port) => {
        process.env.DB_PORT = port;

        expect(() => getDatabaseTarget()).toThrow(
          'DB_PORT must be an integer between 1 and 65535.',
        );
      },
    );

    it.each(['0', '21', '1.5', 'invalid'])(
      'rejects invalid pool size %s',
      (poolMax) => {
        process.env.DB_POOL_MAX = poolMax;

        expect(() => getDatabaseTarget()).toThrow(
          'DB_POOL_MAX must be an integer between 1 and 20.',
        );
      },
    );

    it('requires SSL for production discrete configuration', () => {
      process.env.NODE_ENV = 'production';
      process.env.DB_SSL = 'false';

      expect(() => getDatabaseTarget()).toThrow(
        'DB_SSL must be set to true in production when using discrete database configuration.',
      );
    });

    it('accepts SSL for production discrete configuration', () => {
      process.env.NODE_ENV = 'production';
      process.env.DB_SSL = 'true';

      expect(getDatabaseTarget().database).toBe('booking_system_test');
    });
  });

  describe('showcase and endpoint protection', () => {
    it.each([
      'booking_system_showcase',
      'BOOKING_SYSTEM_SHOWCASE',
      'Booking_System_Showcase',
    ])('rejects showcase database %s', (database) => {
      expect(() =>
        assertSafeDatabaseTarget({
          host: 'localhost',
          port: 5432,
          database,
          display: `localhost:5432/${database}`,
          configurationSource: 'DB_*',
        }),
      ).toThrow('unapproved database target');
    });

    it('rejects a non-approved local database', () => {
      expect(() =>
        assertSafeDatabaseTarget({
          host: 'localhost',
          port: 5432,
          database: 'booking_system_test',
          display: 'localhost:5432/booking_system_test',
          configurationSource: 'DB_*',
        }),
      ).toThrow('unapproved database target');
    });

    it('allows only the exact approved Neon production endpoint', () => {
      expect(() =>
        assertSafeDatabaseTarget({
          host: 'ep-late-moon-befw9m1l-pooler.c-9.us-east-2.aws.neon.tech',
          port: 5432,
          database: 'neondb',
          display:
            'ep-late-moon-befw9m1l-pooler.c-9.us-east-2.aws.neon.tech:5432/neondb',
          configurationSource: 'DATABASE_URL',
        }),
      ).not.toThrow();
    });
  });
});
