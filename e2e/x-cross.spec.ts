import { test, expect } from '@playwright/test';
import { failOnConsoleAnd5xx, gotoFresh, createAccount, createSecondAccountViaSwitcher, openWorkspace } from './helpers';

test.describe('Lintas flow', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('X-H1 LRU cap 3 sesi warm', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await createSecondAccountViaSwitcher(page, 'Akun C');
    await createSecondAccountViaSwitcher(page, 'Akun D');
    // Aktifkan B, C, D berurutan; A adalah sesi warm tertua dan harus keluar.
    await page.goto('/#/akun');
    await openWorkspace(page, 'Akun B');
    await page.goto('/#/akun');
    await openWorkspace(page, 'Akun C');
    await page.goto('/#/akun');
    await openWorkspace(page, 'Akun D');
    await page.goto('/#/sesi');
    // getByText('Akun A') tidak bisa dipakai: toast "Akun Akun D ditambah."
    // mengandung substring "Akun A". Periksa heading kartu sesi saja.
    await expect(page.getByRole('heading', { name: 'Akun A', exact: true })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Akun B', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Akun C', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Akun D', exact: true })).toBeVisible();
  });

  test('X-H2 data persisten setelah refresh', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.reload();
    await page.goto('/#/akun');
    await expect(page.getByRole('heading', { name: 'Akun Kerja', exact: true })).toBeVisible();
  });

  test('X-E1 localStorage rusak total tidak crash', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('akunlapis-v1', '{bukan json'));
    await page.reload();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Akun', exact: true })).toBeVisible();
  });

  test('X-E2 baris akun rusak dibuang, aplikasi tetap jalan', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem(
        'akunlapis-v1',
        JSON.stringify({ version: 1, accounts: [{ displayName: 'Tanpa ID' }], tasks: [], notifications: [], sessions: [], downloads: [], notes: {}, activity: [], switcherPos: { x: null, y: null }, activeAccountId: null }),
      );
    });
    await page.reload();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
  });

  test('X-N1 tidak ada request ke situs kerja selama semua flow', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:8123') && !url.startsWith('data:')) external.push(url);
    });
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByRole('link', { name: 'Monitor' }).click();
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    expect(external).toEqual([]);
  });

  test('BUG-001 quick-bar setelah deep-link notifikasi membuka workspace akun yang salah', async ({ page }) => {
    // Akun A dibuat dulu (notifikasi "Akun ditambah" tercatat untuk A),
    // lalu Akun B dibuat dan diaktifkan, jadi akun aktif adalah B.
    await createAccount(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await openWorkspace(page, 'Akun B');
    // Buka workspace Akun A lewat deep-link notifikasi.
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await page
      .locator('li', { hasText: 'Akun Akun A ditambah' })
      .getByRole('button', { name: 'Buka akun terkait' })
      .click();
    await expect(page.getByRole('heading', { name: 'Workspace — Akun A' })).toBeVisible();
    // Quick-bar harus tetap di workspace Akun A, bukan pindah ke Akun B.
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('heading', { name: 'Workspace — Akun A' })).toBeVisible();
  });
});
