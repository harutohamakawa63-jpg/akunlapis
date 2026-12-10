import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failOnConsoleAnd5xx, gotoFresh, createAccount, createSecondAccountViaSwitcher, openWorkspace } from './helpers';

test.describe('F05 kelola akun', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('F05-H1 ganti nama akun', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Ganti nama' }).click();
    await expect(page.getByRole('heading', { name: 'Ganti nama akun' })).toBeVisible();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun Utama');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByRole('heading', { name: 'Akun Utama', exact: true })).toBeVisible();
  });

  test('F05-H2 reset sesi', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.goto('/#/akun');
    await page.getByRole('button', { name: 'Reset sesi' }).click();
    await expect(page.getByText('Cookie tersimpan: Tidak')).toBeVisible();
    await expect(page.getByText('RAM aktif: Tidak')).toBeVisible();
    await expect(page.getByText('Sesi di-reset', { exact: true })).toBeVisible();
  });

  test('F05-H3 hapus akun menghapus turunannya', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    page.on('dialog', (d) => d.accept());
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Hapus' })
      .click();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
    await page.getByRole('link', { name: /Notifikasi/ }).click();
    await expect(page.getByText('Belum ada notifikasi.')).toBeVisible();
  });

  test('F05-E1 ganti nama kosong ditolak', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Ganti nama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByText('Isi dulu nama akunnya.')).toBeVisible();
  });

  test('F05-E2 ganti nama duplikat ditolak', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await page.goto('/#/akun');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun B', exact: true }) })
      .getByRole('button', { name: 'Ganti nama' })
      .click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun A');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByText('Nama itu sudah dipakai. Coba nama lain.')).toBeVisible();
  });

  test('F05-E3 ganti nama dengan emoji dan aksen', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Ganti nama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun Café ☕');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByRole('heading', { name: 'Akun Café ☕', exact: true })).toBeVisible();
  });

  test('F05-E4 hapus dibatalkan di dialog konfirmasi', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    page.on('dialog', (d) => d.dismiss());
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Hapus' })
      .click();
    await expect(page.getByRole('heading', { name: 'Akun Kerja', exact: true })).toBeVisible();
  });

  test('F05-E5 hapus akun aktif memindahkan akun aktif', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await openWorkspace(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await page.goto('/#/akun');
    page.on('dialog', (d) => d.accept());
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun A', exact: true }) })
      .getByRole('button', { name: 'Hapus' })
      .click();
    await expect(page.getByRole('heading', { name: 'Akun B', exact: true })).toBeVisible();
    // Toast "Akun Akun A dihapus." masih mengandung teks "Akun A", jadi
    // periksa kartu akunnya, bukan sembarang teks di halaman.
    await expect(page.getByRole('heading', { name: 'Akun A', exact: true })).toHaveCount(0);
  });

  test('F05-E6 hapus akun terakhir kembali ke empty state', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    page.on('dialog', (d) => d.accept());
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Hapus' })
      .click();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tambah akun pertama' })).toBeVisible();
  });

  test('F05-E7 nama baru persisten setelah refresh', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Ganti nama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun Utama');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Akun Utama', exact: true })).toBeVisible();
  });

  test('F05-N3 akun kedaluwarsa bisa dibuka lagi setelah reset', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('button', { name: 'Tandai kedaluwarsa' }).click();
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Buka workspace' })
      .click();
    await expect(page.getByRole('alert')).toContainText('Sesi akun ini sudah kedaluwarsa. Reset sesi, lalu login lagi.');
    await page.getByRole('button', { name: 'Reset sesi' }).click();
    await openWorkspace(page, 'Akun Kerja');
  });

  test('F05-E10 axe di layar Akun', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
  });
});
