import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./src/vitest.setup.ts'],
    env: {
      NODE_ENV: 'test',
      REDIS_HOST: 'localhost',
      REDIS_PORT: '6379',
      REDIS_SHARED_DB: '0',
      SESSION_SECRET: 'test-secret',
      SESSION_EXPIRY: '3600',
      S3_BUCKET: 'test-bucket',
      S3_ACCESS_KEY_ID: 'test-key',
      S3_ACCESS_SECRET: 'test-secret',
      S3_ENDPOINT_URL: 'http://localhost:9000',
      IMAGE_BASE_URL: 'http://localhost:9000/test',
      GOOGLE_CLIENT_ID: 'test-id',
      GOOGLE_CLIENT_SECRET: 'test-secret',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      GCP_PROJECT_ID: 'test-project',
      RECAPTCHA_SITE_KEY: 'test-site-key',
      RECAPTCHA_MIN_SCORE: '0.5',
      RECAPTCHA_ENABLED: 'false',
      LOG_LEVEL: 'info',
    },
  },
});
