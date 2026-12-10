import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failOnConsoleAnd5xx, gotoFresh, createAccount, syncQuota, openWorkspace } from './helpers';

test.describe('F03 pantau kuota dan status akun', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('F03-H1 sync kuota manual berhasil', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await syncQuota(page, 'Akun Kerja', '62', '18', '820', '2026-12-14', true);
    await expect(page.getByText('62% terpakai')).toBeVisible();
    await expect(page.getByText('18% terpakai')).toBeVisible();
    await expect(page.getByText('Sisa 820 token, tidak kedaluwarsa')).toBeVisible();
    await expect(page.getByText(/Sync terakhir:/)).toBeVisible();
  });

  test('F03-H2 Ringkasan Ops dari data nyata', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: 'Monitor' }).click();
    await expect(page.getByRole('heading', { name: 'Ringkasan Ops' })).toBeVisible();
    await expect(page.getByText('Sesi aktif')).toBeVisible();
    await expect(page.getByText('Pesan belum dibaca')).toBeVisible();
  });

  test('F03-H3 grafik aktivitas hanya dari aksi nyata', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page.getByRole('link', { name: 'Monitor' }).click();
    await expect(page.getByRole('heading', { name: 'Aktivitas 7 hari' })).toBeVisible();
    await expect(page.getByText('Tidak dijalankan. Aplikasi ini tidak memanggil situs kerja')).toBeVisible();
    await expect(page.getByText('Tidak berlaku di web')).toBeVisible();
  });

  test('F03-E1 persen kosong ditolak', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Sync kuota' })
      .click();
    await page.getByRole('button', { name: 'Simpan kuota' }).click();
    await expect(page.getByText('Kuota Weekly wajib diisi.')).toBeVisible();
  });

  test('F03-E2 persen 101 ditolak', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Sync kuota' })
      .click();
    await page.getByRole('dialog').getByLabel('Kuota Weekly, persen terpakai (0 sampai 100)').fill('101');
    await page.getByRole('dialog').getByLabel('Token Tambahan, persen terpakai (0 sampai 100)').fill('10');
    await page.getByRole('button', { name: 'Simpan kuota' }).click();
    await expect(page.getByText('Kuota Weekly harus 0 sampai 100.')).toBeVisible();
  });

  test('F03-E5 sync gagal tidak mengubah data setengah jalan', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await syncQuota(page, 'Akun Kerja', '40', '10');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Sync kuota' })
      .click();
    await page.getByRole('dialog').getByLabel('Kuota Weekly, persen terpakai (0 sampai 100)').fill('50');
    await page.getByRole('dialog').getByLabel('Token Tambahan, persen terpakai (0 sampai 100)').fill('999');
    await page.getByRole('button', { name: 'Simpan kuota' }).click();
    await expect(page.getByText('Token Tambahan harus 0 sampai 100.')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByText('40% terpakai')).toBeVisible();
    await expect(page.getByText('10% terpakai')).toBeVisible();
  });

  test('F03-E7 tanggal reset tampil 14 Des 2026 di Asia/Jakarta', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await syncQuota(page, 'Akun Kerja', '62', '18', '', '2026-12-14');
    await expect(page.getByText('Reset 14 Des 2026')).toBeVisible();
  });

  test('F03-E8 sync akun kedaluwarsa ditolak', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Tandai kedaluwarsa' })
      .click();
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Sync kuota' })
      .click();
    await page.getByRole('dialog').getByLabel('Kuota Weekly, persen terpakai (0 sampai 100)').fill('10');
    await page.getByRole('dialog').getByLabel('Token Tambahan, persen terpakai (0 sampai 100)').fill('10');
    await page.getByRole('button', { name: 'Simpan kuota' }).click();
    await expect(page.getByText('Sync kuota gagal. Sesi kedaluwarsa.')).toBeVisible();
  });

  test('F03-N3 sisa token negatif ditolak', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun Kerja', exact: true }) })
      .getByRole('button', { name: 'Sync kuota' })
      .click();
    await page.getByRole('dialog').getByLabel('Kuota Weekly, persen terpakai (0 sampai 100)').fill('10');
    await page.getByRole('dialog').getByLabel('Token Tambahan, persen terpakai (0 sampai 100)').fill('10');
    await page.getByRole('dialog').getByLabel('Sisa Token Tambahan (opsional)').fill('-1');
    await page.getByRole('button', { name: 'Simpan kuota' }).click();
    await expect(page.getByText('Sisa token harus angka 0 atau lebih.')).toBeVisible();
  });

  test('F03-E10 axe di layar Monitor', async ({ page }) => {
    await createAccount(page, 'Akun Kerja');
    await openWorkspace(page, 'Akun Kerja');
    await page.getByRole('link', { name: 'Monitor' }).click();
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
  });
});
