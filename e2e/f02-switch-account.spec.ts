import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failOnConsoleAnd5xx, gotoFresh, createAccount, createSecondAccountViaSwitcher, openWorkspace } from './helpers';

test.describe('F02 ganti akun', () => {
  test.beforeEach(async ({ page }) => {
    failOnConsoleAnd5xx(page);
    await gotoFresh(page);
  });

  test('F02-H1 ganti akun lewat switcher', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await page.goto('/#/akun');
    await openWorkspace(page, 'Akun A');
    await page.getByRole('button', { name: /Ganti akun/ }).click();
    await page.getByRole('button', { name: 'Akun B' }).click();
    await expect(page.getByRole('heading', { name: 'Workspace — Akun B' })).toBeVisible();
  });

  test('F02-H2 buka workspace akun kedua dari daftar', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await page.goto('/#/akun');
    await openWorkspace(page, 'Akun B');
  });

  test('F02-E2 refresh di workspace membuka akun yang sama', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await openWorkspace(page, 'Akun A');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Workspace — Akun A' })).toBeVisible();
  });

  test('F02-E3 tombol Kembali di workspace', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await openWorkspace(page, 'Akun A');
    await page.getByRole('button', { name: 'Kembali', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Akun', exact: true })).toBeVisible();
  });

  test('F02-E4 akun kedaluwarsa tidak bisa dibuka', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await createSecondAccountViaSwitcher(page, 'Akun B');
    await page.goto('/#/akun');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun B', exact: true }) })
      .getByRole('button', { name: 'Tandai kedaluwarsa' })
      .click();
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun B', exact: true }) })
      .getByRole('button', { name: 'Buka workspace' })
      .click();
    await expect(page.getByRole('alert')).toContainText('Sesi akun ini sudah kedaluwarsa. Reset sesi, lalu login lagi.');
    await expect(page.getByRole('heading', { name: 'Workspace — Akun B' })).toHaveCount(0);
  });

  test('F02-E8 switcher punya label dan aria-expanded', async ({ page }) => {
    await createAccount(page, 'Akun A');
    await openWorkspace(page, 'Akun A');
    const toggle = page.getByRole('button', { name: /Ganti akun, akun aktif Akun A/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
  });

  test('F02-N1 workspace akun yang tidak ada', async ({ page }) => {
    await page.goto('/#/workspace/akun-yang-tidak-ada');
    await expect(page.getByText('Akun tidak ditemukan.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kembali ke Akun' })).toBeVisible();
  });

  test('F02-N2 workspace akun yang baru dihapus', async ({ page }) => {
    await createAccount(page, 'Akun A');
    const id = await page.evaluate(() => {
      const raw = localStorage.getItem('akunlapis-v1');
      return JSON.parse(raw || '{}').accounts[0].id as string;
    });
    page.on('dialog', (d) => d.accept());
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Akun A', exact: true }) })
      .getByRole('button', { name: 'Hapus' })
      .click();
    await page.goto(`/#/workspace/${id}`);
    await expect(page.getByText('Akun tidak ditemukan.')).toBeVisible();
  });
});
