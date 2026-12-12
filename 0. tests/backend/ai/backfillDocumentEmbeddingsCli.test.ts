import { NestFactory } from '@nestjs/core';
import { resolve } from 'node:path';
import { runBackfillCli } from '../../../4. backend/scripts/backfill-document-embeddings';

jest.mock('@nestjs/core', () => ({
  NestFactory: {
    createApplicationContext: jest.fn(),
  },
}));

jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

const createApplicationContext = jest.mocked(
  NestFactory.createApplicationContext,
);

const ENV_KEYS = [
  'DATABASE_URL',
  'DB_NAME',
  'DB_USER',
  'DB_HOST',
  'DB_PORT',
  'DB_SSL',
  'DB_POOL_MAX',
  'NODE_ENV',
];

function configureApprovedDatabaseTarget(): void {
  process.env.DATABASE_URL =
    'postgresql://test_user:' +
      'test_password@ep-late-moon-befw9m1l-pooler.c-9.us-east-2.aws.neon.tech:5432/neondb?sslmode=require';
}

describe('backfill CLI preflight', () => {
  let savedEnv: Record<string, string | undefined>;
  let savedExitCode: string | number | null | undefined;

  beforeEach(() => {
    savedEnv = Object.fromEntries(
      ENV_KEYS.map((key) => [key, process.env[key]]),
    );
    savedExitCode = process.exitCode;

    for (const key of ENV_KEYS) {
      delete process.env[key];
    }

    process.exitCode = undefined;
    jest.clearAllMocks();
    jest.spyOn(process, 'cwd').mockReturnValue(
      resolve(__dirname, '../../..'),
    );

    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = savedEnv[key];

      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }

    process.exitCode = savedExitCode;
    jest.restoreAllMocks();
  });

  it('inspects a configured target without initializing Nest', async () => {
    process.env.DB_NAME = 'booking_system_cli_test';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    await runBackfillCli(['--inspect']);

    expect(process.exitCode).toBeUndefined();
    expect(createApplicationContext).not.toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith('Configuration source: DB_*');
    expect(console.log).toHaveBeenCalledWith('Connection attempted: no');
    expect(console.log).toHaveBeenCalledWith('NestJS initialized: no');
  });

  it('reports the showcase guard as blocked without connecting', async () => {
    process.env.DB_NAME = 'booking_system_showcase';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    await runBackfillCli(['--inspect']);

    expect(process.exitCode).toBeUndefined();
    expect(createApplicationContext).not.toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith(
      'Exact production endpoint guard: BLOCKED',
    );
  });

  it('rejects inspect combined with other arguments', async () => {
    await runBackfillCli(['--inspect', '--confirm']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects invalid arguments before Nest initialization', async () => {
    await runBackfillCli(['--bogus']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects duplicate confirmation flags before Nest initialization', async () => {
    await runBackfillCli(['--confirm', '--confirm']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects missing confirmation before Nest initialization', async () => {
    await runBackfillCli([]);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects invalid database configuration before Nest initialization', async () => {
    process.env.DATABASE_URL = 'mysql://localhost/booking_system_test';

    await runBackfillCli(['--confirm']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects the showcase database before Nest initialization', async () => {
    process.env.DB_NAME = 'booking_system_showcase';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    await runBackfillCli(['--confirm']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('closes the application context when the backfill service fails', async () => {
    process.env.DB_NAME = 'booking_system_cli_test';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    configureApprovedDatabaseTarget();

    const backfill = jest
      .fn()
      .mockRejectedValue(new Error('Simulated backfill failure'));

    const application = {
      get: jest.fn().mockReturnValue({ backfill }),
      close: jest.fn().mockResolvedValue(undefined),
    };

    createApplicationContext.mockResolvedValue(application as never);

    await runBackfillCli(['--confirm']);

    expect(createApplicationContext).toHaveBeenCalledTimes(1);
    expect(application.get).toHaveBeenCalled();
    expect(backfill).toHaveBeenCalledTimes(1);
    expect(application.close).toHaveBeenCalledTimes(1);
    expect(process.exitCode).toBe(1);
  });

  it('runs a successful backfill and closes the application context', async () => {
    process.env.DB_NAME = 'booking_system_cli_test';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    configureApprovedDatabaseTarget();

    const backfill = jest.fn().mockResolvedValue({
      total: 2,
      embedded: 2,
      skipped: 0,
      failed: 0,
      failures: [],
    });

    const application = {
      get: jest.fn().mockReturnValue({ backfill }),
      close: jest.fn().mockResolvedValue(undefined),
    };

    createApplicationContext.mockResolvedValue(application as never);

    await runBackfillCli(['--confirm']);

    expect(createApplicationContext).toHaveBeenCalledTimes(1);
    expect(application.get).toHaveBeenCalled();
    expect(backfill).toHaveBeenCalledTimes(1);
    expect(console.log).toHaveBeenCalledWith('Backfill complete');
    expect(
      console.log,
    ).toHaveBeenCalledWith('\nAll documents processed successfully.');
    expect(application.close).toHaveBeenCalledTimes(1);
    expect(process.exitCode).toBeUndefined();
  });

  it('sets a failing exit code and closes the context when documents fail', async () => {
    process.env.DB_NAME = 'booking_system_cli_test';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    configureApprovedDatabaseTarget();

    const backfill = jest.fn().mockResolvedValue({
      total: 2,
      embedded: 1,
      skipped: 0,
      failed: 1,
      failures: [
        {
          source: 'event',
          sourceId: 123,
          message: 'Simulated embedding failure',
        },
      ],
    });

    const application = {
      get: jest.fn().mockReturnValue({ backfill }),
      close: jest.fn().mockResolvedValue(undefined),
    };

    createApplicationContext.mockResolvedValue(application as never);

    await runBackfillCli(['--confirm']);

    expect(createApplicationContext).toHaveBeenCalledTimes(1);
    expect(backfill).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(
      '- event 123: Simulated embedding failure',
    );
    expect(process.exitCode).toBe(1);
    expect(application.close).toHaveBeenCalledTimes(1);
  });

  it('runs a dry run without invoking the backfill', async () => {
    process.env.DB_NAME = 'booking_system_cli_test';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    configureApprovedDatabaseTarget();

    const dryRun = jest.fn().mockResolvedValue({
      total: 3,
      wouldInsert: 1,
      wouldUpdate: 1,
      skipped: 1,
      failed: 0,
      failures: [],
    });
    const backfill = jest.fn();

    const application = {
      get: jest.fn().mockReturnValue({ dryRun, backfill }),
      close: jest.fn().mockResolvedValue(undefined),
    };

    createApplicationContext.mockResolvedValue(application as never);

    await runBackfillCli(['--dry-run']);

    expect(createApplicationContext).toHaveBeenCalledTimes(1);
    expect(application.get).toHaveBeenCalled();
    expect(dryRun).toHaveBeenCalledTimes(1);
    expect(backfill).not.toHaveBeenCalled();
    expect(application.close).toHaveBeenCalledTimes(1);
    expect(process.exitCode).toBeUndefined();

    const output = jest.mocked(console.log).mock.calls
      .map((args) => args.join(' '))
      .join('\n');

    expect(output).toMatch(/dry.run/i);
    expect(output).toMatch(/would insert/i);
    expect(output).toMatch(/would update/i);
    expect(output).toMatch(/skipped/i);
    expect(output).toMatch(/failed/i);
    expect(output).toMatch(/embedding API calls.*none/i);
    expect(output).toMatch(/database writes.*none/i);
  });

  it('sets a failing exit code when dry-run document inspection fails', async () => {
    process.env.DB_NAME = 'booking_system_cli_test';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    configureApprovedDatabaseTarget();

    const dryRun = jest.fn().mockResolvedValue({
      total: 2,
      wouldInsert: 1,
      wouldUpdate: 0,
      skipped: 0,
      failed: 1,
      failures: [
        {
          source: 'event',
          sourceId: 123,
          message: 'Simulated lookup failure',
        },
      ],
    });

    const application = {
      get: jest.fn().mockReturnValue({ dryRun }),
      close: jest.fn().mockResolvedValue(undefined),
    };

    createApplicationContext.mockResolvedValue(application as never);

    await runBackfillCli(['--dry-run']);

    expect(dryRun).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(
      '- event 123: Simulated lookup failure',
    );
    expect(process.exitCode).toBe(1);
    expect(application.close).toHaveBeenCalledTimes(1);
  });

  it('rejects dry-run combined with confirmation before Nest initialization', async () => {
    await runBackfillCli(['--dry-run', '--confirm']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects dry-run combined with inspect before Nest initialization', async () => {
    await runBackfillCli(['--dry-run', '--inspect']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects duplicate dry-run flags before Nest initialization', async () => {
    await runBackfillCli(['--dry-run', '--dry-run']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });

  it('rejects the showcase database for dry-run before Nest initialization', async () => {
    process.env.DB_NAME = 'booking_system_showcase';
    process.env.DB_USER = 'test_user';
    process.env.DB_PORT = '5432';
    process.env.NODE_ENV = 'test';

    await runBackfillCli(['--dry-run']);

    expect(process.exitCode).toBe(1);
    expect(createApplicationContext).not.toHaveBeenCalled();
  });
});
