import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failOnConsoleAnd5xx, gotoFresh, createAccount } from './helpers';

test.describe('F01 tambah akun baru', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('F01-H1 tambah akun pertama', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await expect(page.getByText('Akun Kerja', { exact: true })).toBeVisible();
    await expect(page.locator('#toast')).toContainText('ditambah');
    await expect(page.getByText('Akun ditambah')).toBeVisible();
  });

  test('F01-H3 tambah akun dengan nama terdeteksi dan status Aktif', async ({ page }) => {
    await createAccount(page, 'Akun Kerja', 'Kiki', 'Aktif');
    await expect(page.getByText('Kiki')).toBeVisible();
    await expect(page.getByText('Filter aktif: Semua · 1 akun')).toBeVisible();
  });

  test('F01-E1 nama kosong ditolak', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah akun pertama' }).click();
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByText('Isi dulu nama akunnya.')).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
  });

  test('F01-E2 nama hanya spasi ditolak', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah akun pertama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('   ');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByText('Isi dulu nama akunnya.')).toBeVisible();
  });

  test('F01-E4 emoji dan aksen tersimpan persis', async ({ page }) => {
    await createAccount(page, 'Akun Café ☕');
    await expect(page.getByRole('heading', { name: 'Akun Café ☕', exact: true })).toBeVisible();
  });

  test('F01-E5 klik ganda submit hanya membuat satu akun', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah akun pertama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun Kerja');
    await page.evaluate(() => {
      const submit = document.getElementById('sheet-submit') as HTMLButtonElement;
      submit.click();
      submit.click();
    });
    await expect(page.locator('article', { hasText: 'Akun Kerja' })).toHaveCount(1);
  });

  test('F01-E6 refresh di tengah flow tidak menyimpan akun', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah akun pertama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun Kerja');
    await page.reload();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
    await expect(page.getByText('Akun Kerja')).toHaveCount(0);
  });

  test('F01-E7 Escape menutup sheet tanpa menyimpan', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah akun pertama' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('Akun Kerja');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText('Belum ada akun')).toBeVisible();
  });

  test('F01-E8 keyboard saja', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah akun pertama' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.type('Akun Kerja');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Akun Kerja', exact: true })).toBeVisible();
  });

  test('F01-E10 axe di layar Akun dan sheet', async ({ page }) => {
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
    await page.getByRole('button', { name: 'Tambah akun pertama' }).click();
    const a11ySheet = await new AxeBuilder({ page }).analyze();
    expect(a11ySheet.violations).toEqual([]);
  });

  test('F01-N1 nama duplikat tidak peka huruf besar kecil', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    // Sheet dibuka lewat switcher workspace, karena halaman Akun yang
    // sudah terisi tidak punya tombol "Tambah akun" (lihat BUG-002).
    await page.getByRole('button', { name: 'Buka workspace' }).click();
    await page.getByRole('button', { name: /Ganti akun/ }).click();
    await page.getByRole('button', { name: 'Tambah akun' }).click();
    await page.getByRole('dialog').getByLabel('Nama akun').fill('akun kerja');
    await page.getByRole('button', { name: 'Simpan akun' }).click();
    await expect(page.getByText('Nama itu sudah dipakai. Coba nama lain.')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.goto('/#/akun');
    await expect(page.locator('article', { hasText: 'Akun Kerja' })).toHaveCount(1);
  });

  test('F01-N3 nama bekas akun yang dihapus boleh dipakai lagi', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    page.on('dialog', (d) => d.accept());
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Hapus' })
      .click();
    await expect(page.getByText('Belum ada akun')).toBeVisible();
    await createAccount(page, 'Akun Kerja');
    await expect(page.getByRole('heading', { name: 'Akun Kerja', exact: true })).toBeVisible();
  });
});
