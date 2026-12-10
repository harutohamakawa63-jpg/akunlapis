import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failOnConsoleAnd5xx, gotoFresh, createAccount, syncQuota } from './helpers';

test.describe('F04 notifikasi', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('F04-H1 tambah akun membuat notifikasi dan badge', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await expect(page.getByText('Akun ditambah')).toBeVisible();
    await expect(page.locator('.notif-list').getByText('Belum dibaca')).toBeVisible();
  });

  test('F04-H2 buka akun terkait dari notifikasi menandai dibaca', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await page.getByRole('button', { name: 'Buka akun terkait' }).click();
    await expect(page.getByRole('heading', { name: 'Workspace — Akun Kerja' })).toBeVisible();
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await expect(page.getByText('Sudah dibaca')).toBeVisible();
  });

  test('F04-H3 sync kuota membuat notifikasi', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await syncQuota(page, 'Akun Kerja', '30', '10');
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await expect(page.getByText('Kuota disinkronkan')).toBeVisible();
  });

  test('F04-E1 tandai dibaca', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await page.getByRole('button', { name: 'Tandai dibaca' }).click();
    await expect(page.getByText('Sudah dibaca')).toBeVisible();
    await expect(page.getByText('Akun ditambah')).toBeVisible();
  });

  test('F04-E2 hapus notifikasi, akun tetap ada', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await page.locator('.notif-list').getByRole('button', { name: 'Hapus' }).click();
    await expect(page.getByText('Belum ada notifikasi.')).toBeVisible();
    await page.getByRole('link', { name: 'Akun' }).click();
    await expect(page.getByRole('heading', { name: 'Akun Kerja', exact: true })).toBeVisible();
  });

  test('F04-E3 tandai kedaluwarsa membuat notifikasi approval', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Tandai kedaluwarsa' }).click();
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    // 'Sesi kedaluwarsa' juga ada di pill kartu akun, jadi batasi ke daftar
    // notifikasi; daftar singkat di halaman Akun memakai class yang sama.
    await expect(page.locator('.notif-list').getByText('Sesi kedaluwarsa')).toBeVisible();
    await page.getByRole('link', { name: 'Akun' }).click();
    await expect(page.getByText('1 approval')).toBeVisible();
  });

  test('F04-E4 notifikasi persisten setelah refresh', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.reload();
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await expect(page.getByText('Akun ditambah')).toBeVisible();
  });

  test('F04-E7 axe di layar Notifikasi', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
  });
});
