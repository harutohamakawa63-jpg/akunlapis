import { expect, Page } from '@playwright/test';

// Fail every test on console errors or 5xx responses, per replica_test skill.
export function failOnConsoleAnd5xx(page: Page) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') throw new Error(`console error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => {
    throw new Error(`page error: ${err.message}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 500) throw new Error(`${res.status()} on ${res.url()}`);
  });
}

export async function gotoFresh(page: Page, hash = '#/akun') {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/' + hash);
  // Exact match: tanpa exact, heading "Akun" juga cocok dengan h1
  // "AkunLapis" di header dan expect lolos sebelum view ter-render.
  await expect(page.getByRole('heading', { name: 'Akun', exact: true })).toBeVisible();
}

export async function createAccount(page: Page, name: string, detected = '', status = 'Baru') {
  // On the empty Accounts page the button reads "Tambah akun pertama".
  const addButton = page.getByRole('button', { name: 'Tambah akun pertama' });
  if (await addButton.isVisible()) {
    await addButton.click();
  } else {
    await page.getByRole('button', { name: 'Tambah akun', exact: true }).click();
  }
  await page.getByRole('dialog').getByLabel('Nama akun').fill(name);
  if (detected) await page.getByRole('dialog').getByLabel('Nama terdeteksi (opsional)').fill(detected);
  await page.getByRole('dialog').getByLabel('Status awal').selectOption(status);
  await page.getByRole('button', { name: 'Simpan akun' }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
}

export async function createSecondAccountViaSwitcher(page: Page, name: string) {
  // Tambah akun lewat switcher workspace. Bila sudah berada di workspace,
  // lewati klik "Buka workspace" karena tombol itu hanya ada di daftar Akun.
  if (!page.url().includes('#/workspace/')) {
    await page.getByRole('button', { name: 'Buka workspace' }).first().click();
  }
  await page.getByRole('button', { name: /Ganti akun/ }).click();
  await page.getByRole('button', { name: 'Tambah akun' }).click();
  await page.getByRole('dialog').getByLabel('Nama akun').fill(name);
  await page.getByRole('button', { name: 'Simpan akun' }).click();
  // After saving, the app re-renders the workspace it came from, so go
  // back to the Accounts list to see the new card.
  await page.goto('/#/akun');
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
}

export async function openWorkspace(page: Page, name: string) {
  await page
    .locator('article', { has: page.getByRole('heading', { name, exact: true }) })
    .getByRole('button', { name: 'Buka workspace' })
    .click();
  await expect(page.getByRole('heading', { name: `Workspace — ${name}` })).toBeVisible();
}

export async function syncQuota(
  page: Page,
  name: string,
  weekly: string,
  additional: string,
  remaining = '',
  reset = '',
  permanent = false,
) {
  await page
    .locator('article', { has: page.getByRole('heading', { name, exact: true }) })
    .getByRole('button', { name: 'Sync kuota' })
    .click();
  await page.getByRole('dialog').getByLabel('Kuota Weekly, persen terpakai (0 sampai 100)').fill(weekly);
  await page.getByRole('dialog').getByLabel('Token Tambahan, persen terpakai (0 sampai 100)').fill(additional);
  if (remaining) await page.getByRole('dialog').getByLabel('Sisa Token Tambahan (opsional)').fill(remaining);
  if (reset) await page.getByRole('dialog').getByLabel('Tanggal reset Weekly (opsional)').fill(reset);
  if (permanent) await page.getByRole('dialog').getByLabel('Token Tambahan tidak kedaluwarsa').check();
  await page.getByRole('button', { name: 'Simpan kuota' }).click();
}
