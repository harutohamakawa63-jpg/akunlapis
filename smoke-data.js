// Smoke test lapisan data AkunLapis (Node, tanpa browser).
// Menjalankan kasus test plan yang ditandai "smoke": validasi lewat
// lapisan data langsung, persistensi save/load, LRU cap 3, data rusak.
// Jalankan: node smoke-data.js   (exit 0 bila semua lolos)
'use strict';

global.localStorage = {
  _d: {},
  getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; },
  clear() { this._d = {}; },
};

const app = require('./app/app.js');
const assert = require('assert');

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log('PASS', name);
  } catch (e) {
    failed++;
    console.log('FAIL', name, '-', e.message);
  }
}
function throws(name, fn) {
  try {
    fn();
    throw new Error('tidak melempar error');
  } catch (e) {
    if (e.message === 'tidak melempar error') throw e;
  }
}
function reset() {
  global.localStorage.clear();
  app.state.accounts = [];
  app.state.tasks = [];
  app.state.notifications = [];
  app.state.sessions = [];
  app.state.downloads = [];
  app.state.notes = {};
  app.state.activity = [];
  app.state.switcherPos = { right: null, bottom: null };
  app.state.activeAccountId = null;
}

reset();
const a = app.createAccount('Akun Kerja', 'Kiki', 'new');
const b = app.createAccount('Akun Pribadi', '', 'active');

check('F01-H1 tambah akun', () => assert.strictEqual(app.listAccounts().length, 2));
check('F01-E3 nama 61 karakter ditolak', () => throws('x', () => app.createAccount('x'.repeat(61), '', 'new')));
check('F01-N1 nama duplikat beda huruf ditolak', () => throws('x', () => app.createAccount('akun kerja', '', 'new')));
check('F01-N2 nama terdeteksi 61 karakter ditolak', () => throws('x', () => app.createAccount('Akun Baru', 'y'.repeat(61), 'new')));
check('F01-E2 nama hanya spasi ditolak', () => throws('x', () => app.createAccount('   ', '', 'new')));
check('F03-N1 sync tanpa input melempar error', () => throws('x', () => app.syncQuota(a.id)));
check('F03-E3 persen desimal ditolak', () => throws('x', () => app.syncQuotaManual(a.id, { weeklyPercentUsed: 62.5, additionalPercentUsed: 10 })));
check('F03-E4 tanggal reset tidak valid ditolak', () => throws('x', () => app.syncQuotaManual(a.id, { weeklyPercentUsed: 10, additionalPercentUsed: 10, weeklyResetAt: 'bukan-tanggal' })));
check('F03-H1 sync manual berhasil', () => {
  const q = app.syncQuotaManual(a.id, { weeklyPercentUsed: 62, additionalPercentUsed: 18, additionalRemaining: 820, weeklyResetAt: '2026-12-14', additionalPermanent: true });
  assert.strictEqual(q.weeklyPercentUsed, 62);
  assert.strictEqual(q.additionalRemaining, 820);
  assert.ok(q.lastSyncAt);
});
check('F03-N2 sync akun yang sudah dihapus ditolak', () => {
  const c = app.createAccount('Akun Hapus', '', 'new');
  app.deleteAccount(c.id);
  throws('x', () => app.syncQuotaManual(c.id, { weeklyPercentUsed: 10, additionalPercentUsed: 10 }));
});
check('F04-N3 buka notifikasi yang tidak ada ditolak', () => throws('x', () => app.openNotification('notif-tidak-ada')));
check('F05-N1 rename akun yang sudah dihapus ditolak', () => throws('x', () => app.renameAccount('acc-tidak-ada', 'Baru')));
check('F05-N2 reset sesi akun yang sudah dihapus ditolak', () => throws('x', () => app.resetSession('acc-tidak-ada')));
check('F06-E2 file lebih dari 10 MB ditolak', () => throws('x', () => app.stageUpload(a.id, { name: 'besar.zip', size: 11 * 1024 * 1024 })));
check('F06-E3 file .exe ditolak', () => throws('x', () => app.stageUpload(a.id, { name: 'jahat.exe', size: 100 })));
check('F06-E4 file tanpa ekstensi ditolak', () => throws('x', () => app.stageUpload(a.id, { name: 'README', size: 100 })));
check('F06-N1 catatan lebih dari 5000 karakter ditolak', () => throws('x', () => app.setAccountNotes(a.id, 'x'.repeat(5001))));
check('F06-N3 judul tugas lebih dari 120 karakter ditolak', () => throws('x', () => app.addTask(a.id, 'x'.repeat(121), null)));
check('X-H1 LRU cap 3 sesi warm', () => {
  const c = app.createAccount('Akun C', '', 'new');
  const d = app.createAccount('Akun D', '', 'new');
  app.activateAccount(a.id);
  app.activateAccount(b.id);
  app.activateAccount(c.id);
  app.activateAccount(d.id);
  assert.strictEqual(app.listSessions().filter((s) => s.warm).length, 3);
  assert.strictEqual(app.listSessions().some((s) => s.accountId === a.id), false);
});
check('X-H2 persistensi save lalu load ulang', () => {
  app.saveStore();
  const loaded = app.loadStore();
  assert.strictEqual(loaded.accounts.length, 4);
  assert.strictEqual(loaded.accounts.find((x) => x.id === a.id).quotaWeeklyPercentUsed, 62);
});
check('X-E1 data rusak total jatuh ke state kosong tanpa crash', () => {
  global.localStorage.setItem('akunlapis-v1', '{bukan json');
  const loaded = app.loadStore();
  assert.deepStrictEqual(loaded.accounts, []);
});
check('X-E2 baris akun rusak dibuang', () => {
  global.localStorage.setItem('akunlapis-v1', JSON.stringify({ version: 1, accounts: [{ displayName: 'Tanpa ID' }, { id: 'acc-ok', displayName: 'Akun OK' }], tasks: [], notifications: [], sessions: [], downloads: [], notes: {}, activity: [], switcherPos: { x: null, y: null }, activeAccountId: null }));
  const loaded = app.loadStore();
  assert.strictEqual(loaded.accounts.length, 1);
  assert.strictEqual(loaded.accounts[0].id, 'acc-ok');
});

check('ERR-1 log error dibatasi 20 entri, terbaru dulu', () => {
  app.clearErrorLog();
  for (let i = 0; i < 25; i++) app.recordError('Error ' + i, 'test');
  const log = app.listErrorLog();
  assert.strictEqual(log.length, 20);
  assert.strictEqual(log[0].message, 'Error 24');
});
check('ERR-2 log error rusak jatuh ke kosong tanpa crash', () => {
  global.localStorage.setItem('akunlapis-errors-v1', '{bukan json');
  assert.deepStrictEqual(app.listErrorLog(), []);
});
check('ERR-3 hapus log error mengosongkan', () => {
  app.recordError('Error hapus', 'test');
  app.clearErrorLog();
  assert.deepStrictEqual(app.listErrorLog(), []);
});

console.log(`\nSmoke test: ${passed} lulus, ${failed} gagal`);
process.exit(failed ? 1 : 0);
