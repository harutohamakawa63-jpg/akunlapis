import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failOnConsoleAnd5xx, gotoFresh, createAccount, openWorkspace } from './helpers';

test.describe('F06 upload dan unduh di workspace', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('F06-H1 staging file txt kecil', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByLabel('Pilih file').setInputFiles({
      name: 'catatan.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('isi catatan'),
    });
    await page.getByRole('button', { name: 'Simpan sebagai staging' }).click();
    await expect(page.getByText('catatan.txt — 11 byte')).toBeVisible();
  });

  test('F06-H2 file staging persisten setelah refresh', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByLabel('Pilih file').setInputFiles({
      name: 'catatan.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('isi catatan'),
    });
    await page.getByRole('button', { name: 'Simpan sebagai staging' }).click();
    await page.reload();
    await expect(page.getByText('catatan.txt — 11 byte')).toBeVisible();
  });

  test('F06-E1 staging tanpa memilih file', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Simpan sebagai staging' }).click();
    await expect(page.locator('#toast')).toContainText('Pilih file dulu.');
    await expect(page.getByText('Belum ada file.')).toBeVisible();
  });

  test('F06-E5 nama file emoji dan aksen', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByLabel('Pilih file').setInputFiles({
      name: 'Laporan Café ☕.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('pdf'),
    });
    await page.getByRole('button', { name: 'Simpan sebagai staging' }).click();
    await expect(page.getByText('Laporan Café ☕.pdf — 3 byte')).toBeVisible();
  });

  test('F06-E6 tombol Kembali di workspace', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Kembali', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Akun', exact: true })).toBeVisible();
  });

  test('F06-N2 judul tugas kosong ditolak di Monitor', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: 'Monitor' }).click();
    await page.getByRole('button', { name: 'Tambah tugas' }).click();
    await expect(page.getByText('Judul tugas wajib diisi.')).toBeVisible();
  });

  test('F06-E9 axe di workspace', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
  });
});
