import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:8123',
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
  },
  webServer: {
    command: 'python3 -m http.server 8123 --directory app',
    url: 'http://127.0.0.1:8123/',
    reuseExistingServer: true,
    timeout: 10000,
  },
});
