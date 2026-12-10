/* AkunLapis - aplikasi web.
   Lapisan data persisten di localStorage, key berversi akunlapis-v1.
   Aplikasi mulai KOSONG. Tidak ada data contoh otomatis, tidak ada angka
   yang dikarang, tidak ada pemanggilan ke situs target di sini.
   Satu-satunya tautan keluar adalah tombol buka situs kerja di tab baru
   di layar workspace. Tidak ada iframe. */
'use strict';

/* Tautan keluar ke situs kerja. Bukan embed, bukan fetch, bukan iframe. */
var EXTERNAL_SITE_URL = 'https://muse.ai';

var STORAGE_KEY = 'akunlapis-v1';
var ERROR_LOG_KEY = 'akunlapis-errors-v1';
var MAX_ERROR_LOG = 20;
var MAX_WARM = 3;
var MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
var ALLOWED_UPLOAD_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt', 'md', 'csv', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip'];

function emptyStore() {
  return {
    version: 1,
    accounts: [],
    tasks: [],
    notifications: [],
    sessions: [],
    downloads: [],
    notes: {},
    activity: [],
    switcherPos: { right: null, bottom: null },
    activeAccountId: null
  };
}

function isArray(value) { return Object.prototype.toString.call(value) === '[object Array]'; }

function loadStore() {
  try {
    if (typeof localStorage === 'undefined') return emptyStore();
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return emptyStore();
    var store = emptyStore();
    if (isArray(parsed.accounts)) store.accounts = parsed.accounts.filter(function (a) { return a && typeof a.id === 'string' && typeof a.displayName === 'string'; });
    if (isArray(parsed.tasks)) store.tasks = parsed.tasks.filter(function (t) { return t && typeof t.id === 'string' && typeof t.accountId === 'string'; });
    if (isArray(parsed.notifications)) store.notifications = parsed.notifications.filter(function (n) { return n && typeof n.id === 'string' && typeof n.accountId === 'string'; });
    if (isArray(parsed.sessions)) store.sessions = parsed.sessions.filter(function (s) { return s && typeof s.id === 'string' && typeof s.accountId === 'string'; });
    if (isArray(parsed.downloads)) store.downloads = parsed.downloads.filter(function (d) { return d && typeof d.name === 'string'; });
    if (isArray(parsed.activity)) store.activity = parsed.activity.filter(function (a) { return a && typeof a.date === 'string' && typeof a.count === 'number'; });
    if (parsed.notes && typeof parsed.notes === 'object') store.notes = parsed.notes;
    if (parsed.switcherPos && typeof parsed.switcherPos === 'object') {
      /* Posisi disimpan sebagai jarak dari tepi kanan/bawah viewport.
         Data lama berbentuk {x, y} (kiri/atas) tidak dipakai lagi karena
         posisi atas membuat panel meluber ke bawah viewport. */
      var sp = parsed.switcherPos;
      store.switcherPos = {
        right: typeof sp.right === 'number' ? sp.right : null,
        bottom: typeof sp.bottom === 'number' ? sp.bottom : null,
      };
    }
    if (typeof parsed.activeAccountId === 'string' || parsed.activeAccountId === null) store.activeAccountId = parsed.activeAccountId;
    return store;
  } catch (e) {
    return emptyStore();
  }
}

function saveStore() {
  try {
    if (typeof localStorage === 'undefined') return false;
    var data = {
      version: 1,
      accounts: state.accounts,
      tasks: state.tasks,
      notifications: state.notifications,
      sessions: state.sessions,
      downloads: state.downloads,
      notes: state.notes,
      activity: state.activity,
      switcherPos: state.switcherPos,
      activeAccountId: state.activeAccountId
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

function storageSizeKb() {
  try {
    if (typeof localStorage === 'undefined') return null;
    var raw = localStorage.getItem(STORAGE_KEY) || '';
    return Math.round(raw.length / 1024 * 10) / 10;
  } catch (e) {
    return null;
  }
}

/* Log error lokal saja: maksimal 20 entri terakhir, tersimpan di
   localStorage browser ini (key akunlapis-errors-v1), tidak pernah
   dikirim ke server mana pun. Bukan Sentry dan bukan analytics. */
function loadErrorLog() {
  try {
    if (typeof localStorage === 'undefined') return [];
    var raw = localStorage.getItem(ERROR_LOG_KEY);
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    if (!isArray(parsed)) return [];
    return parsed.filter(function (e) { return e && typeof e.message === 'string' && typeof e.time === 'string'; }).slice(0, MAX_ERROR_LOG);
  } catch (e) {
    return [];
  }
}

function recordError(message, source) {
  try {
    var clean = String(message == null ? 'Error tidak diketahui' : message).slice(0, 300);
    var entries = loadErrorLog();
    entries.unshift({ message: clean, source: String(source || '').slice(0, 200), time: new Date().toISOString() });
    if (typeof localStorage !== 'undefined') localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(entries.slice(0, MAX_ERROR_LOG)));
    return entries.slice(0, MAX_ERROR_LOG);
  } catch (e) {
    return [];
  }
}

function listErrorLog() { return loadErrorLog(); }

function clearErrorLog() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(ERROR_LOG_KEY);
  } catch (e) { /* abaikan: log sudah tidak bisa dihapus pun tetap lokal */ }
  return [];
}

function todayKey() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function recordActivity() {
  var key = todayKey();
  var entry = state.activity.find(function (a) { return a.date === key; });
  if (entry) entry.count += 1;
  else state.activity.push({ date: key, count: 1 });
  if (state.activity.length > 30) state.activity = state.activity.slice(-30);
}

var loaded = loadStore();

var state = {
  accounts: loaded.accounts,
  tasks: loaded.tasks,
  notifications: loaded.notifications,
  sessions: loaded.sessions,
  downloads: loaded.downloads,
  notes: loaded.notes,
  activity: loaded.activity,
  switcherPos: loaded.switcherPos,
  activeAccountId: loaded.activeAccountId,
  filter: 'all',
  loading: false,
  error: null,
  pendingError: null,
  quickMode: 'chat',
  switcherOpen: false
};

function persist() {
  recordActivity();
  saveStore();
}

function newId(prefix) {
  return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function unreadCountFor(accountId) {
  return state.notifications.filter(function (n) { return n.accountId === accountId && !n.read; }).length;
}

function approvalsCountFor(accountId) {
  return state.notifications.filter(function (n) { return n.accountId === accountId && n.type === 'approval' && !n.read; }).length;
}

function addNotification(accountId, type, title, body) {
  var notif = {
    id: newId('notif'),
    accountId: accountId,
    type: type === 'approval' ? 'approval' : 'message',
    title: title,
    body: body,
    time: new Date().toISOString(),
    read: false
  };
  state.notifications.unshift(notif);
  return notif;
}

/* ---------- Validasi ---------- */

function validateAccountName(name, excludeId) {
  var clean = String(name || '').trim();
  if (!clean) throw new Error('Isi dulu nama akunnya.');
  if (clean.length > 60) throw new Error('Nama akun maksimal 60 karakter.');
  var exists = state.accounts.some(function (a) {
    return a.id !== excludeId && a.displayName.toLowerCase() === clean.toLowerCase();
  });
  if (exists) throw new Error('Nama itu sudah dipakai. Coba nama lain.');
  return clean;
}

function validatePercent(value, label) {
  if (value === '' || value === null || value === undefined) throw new Error(label + ' wajib diisi.');
  var n = Number(value);
  if (!isFinite(n) || Math.floor(n) !== n) throw new Error(label + ' harus bilangan bulat.');
  if (n < 0 || n > 100) throw new Error(label + ' harus 0 sampai 100.');
  return n;
}

function validateResetDate(value) {
  if (!value) return null;
  var d = new Date(value);
  if (isNaN(d.getTime())) throw new Error('Tanggal reset tidak valid.');
  return d.toISOString();
}

/* ---------- Lapisan data, tanda tangan sama seperti API di architecture.md ---------- */

function listAccounts(filter) {
  if (!filter || filter === 'all') return state.accounts.slice();
  if (filter === 'active') return state.accounts.filter(function (a) { return a.status === 'active'; });
  if (filter === 'new') return state.accounts.filter(function (a) { return a.status === 'new'; });
  return state.accounts.slice();
}

function getAccount(id) {
  return state.accounts.find(function (a) { return a.id === id; }) || null;
}

function createAccount(displayName, detectedName, status) {
  var name = validateAccountName(displayName, null);
  var detected = String(detectedName || '').trim();
  if (detected.length > 60) throw new Error('Nama terdeteksi maksimal 60 karakter.');
  var account = {
    id: newId('acc'),
    displayName: name,
    detectedName: detected,
    status: status === 'active' ? 'active' : 'new',
    cookieStored: false,
    ramActive: false,
    vmState: 'unknown',
    vmName: '',
    expired: false,
    unreadCount: 0,
    pendingApprovalsCount: 0,
    quotaWeeklyPercentUsed: null,
    quotaWeeklyResetAt: null,
    quotaAdditionalPercentUsed: null,
    quotaAdditionalRemaining: null,
    quotaAdditionalPermanent: false,
    lastSyncAt: null
  };
  state.accounts.push(account);
  addNotification(account.id, 'message', 'Akun ditambah', 'Akun ' + name + ' ditambah.');
  persist();
  return account;
}

function renameAccount(id, displayName) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  account.displayName = validateAccountName(displayName, id);
  persist();
  return account;
}

function setDetectedName(id, detectedName) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  var detected = String(detectedName || '').trim();
  if (detected.length > 60) throw new Error('Nama terdeteksi maksimal 60 karakter.');
  account.detectedName = detected;
  persist();
  return account;
}

function deleteAccount(id) {
  var account = getAccount(id);
  if (!account) return false;
  state.accounts = state.accounts.filter(function (a) { return a.id !== id; });
  state.sessions = state.sessions.filter(function (s) { return s.accountId !== id; });
  state.tasks = state.tasks.filter(function (t) { return t.accountId !== id; });
  state.notifications = state.notifications.filter(function (n) { return n.accountId !== id; });
  delete state.notes[id];
  if (state.activeAccountId === id) state.activeAccountId = state.accounts.length ? state.accounts[0].id : null;
  persist();
  return true;
}

function resetSession(id) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  account.cookieStored = false;
  account.ramActive = false;
  account.vmState = 'unknown';
  account.vmName = '';
  account.status = 'new';
  account.expired = false;
  state.sessions = state.sessions.filter(function (s) { return s.accountId !== id; });
  addNotification(id, 'message', 'Sesi di-reset', 'Sesi akun ' + account.displayName + ' di-reset.');
  persist();
  return account;
}

function markExpired(id) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  account.expired = true;
  account.vmState = 'expired';
  account.ramActive = false;
  state.sessions = state.sessions.filter(function (s) { return s.accountId !== id; });
  addNotification(id, 'approval', 'Sesi kedaluwarsa', 'Sesi akun ' + account.displayName + ' ditandai kedaluwarsa.');
  persist();
  return account;
}

function markLoggedIn(id) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  account.cookieStored = true;
  persist();
  return account;
}

function activateAccount(id) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  if (account.expired) throw new Error('Sesi akun ini sudah kedaluwarsa. Reset sesi, lalu login lagi.');
  state.activeAccountId = id;
  account.ramActive = true;
  account.status = 'active';
  account.vmState = 'live';
  warmSession(id);
  persist();
  return getWorkspace(id);
}

function getWorkspace(id) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  var session = state.sessions.find(function (s) { return s.accountId === id; }) || null;
  return { account: account, session: session };
}

function warmSession(accountId) {
  var existing = state.sessions.find(function (s) { return s.accountId === accountId; });
  if (existing) {
    existing.warm = true;
    existing.lastActiveAt = new Date().toISOString();
    state.sessions = state.sessions.filter(function (s) { return s.accountId !== accountId; });
    state.sessions.push(existing);
    saveStore();
    return existing;
  }
  var session = {
    id: newId('sess'),
    accountId: accountId,
    warm: true,
    currentUrl: 'workspace',
    floatingSwitcherRight: state.switcherPos.right,
    floatingSwitcherBottom: state.switcherPos.bottom,
    lastActiveAt: new Date().toISOString()
  };
  state.sessions.push(session);
  while (state.sessions.filter(function (s) { return s.warm; }).length > MAX_WARM) {
    var oldest = state.sessions.find(function (s) { return s.warm; });
    state.sessions = state.sessions.filter(function (s) { return s.id !== oldest.id; });
  }
  saveStore();
  return session;
}

function listSessions() { return state.sessions.slice(); }

function closeSession(id) {
  state.sessions = state.sessions.filter(function (s) { return s.id !== id; });
  persist();
  return true;
}

function syncQuotaManual(id, input) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  if (account.expired) throw new Error('Sync kuota gagal. Sesi kedaluwarsa.');
  if (!input) throw new Error('Isi dulu angka kuota dari situs kerja, baru simpan.');
  var weekly = validatePercent(input.weeklyPercentUsed, 'Kuota Weekly');
  var additional = validatePercent(input.additionalPercentUsed, 'Token Tambahan');
  var remaining = null;
  if (input.additionalRemaining !== '' && input.additionalRemaining !== null && input.additionalRemaining !== undefined) {
    remaining = Number(input.additionalRemaining);
    if (!isFinite(remaining) || remaining < 0) throw new Error('Sisa token harus angka 0 atau lebih.');
  }
  var resetAt = validateResetDate(input.weeklyResetAt);
  account.quotaWeeklyPercentUsed = weekly;
  account.quotaAdditionalPercentUsed = additional;
  account.quotaAdditionalRemaining = remaining;
  account.quotaWeeklyResetAt = resetAt;
  account.quotaAdditionalPermanent = Boolean(input.additionalPermanent);
  account.lastSyncAt = new Date().toISOString();
  addNotification(id, 'message', 'Kuota disinkronkan', 'Kuota akun ' + account.displayName + ' diperbarui dari input manual.');
  persist();
  return getQuota(id);
}

function syncQuota(id) {
  throw new Error('Sync kuota butuh input manual dari situs kerja. Buka form sync kuota.');
}

function getQuota(id) {
  var account = getAccount(id);
  if (!account) throw new Error('Akun tidak ditemukan.');
  return {
    weeklyPercentUsed: account.quotaWeeklyPercentUsed,
    weeklyResetAt: account.quotaWeeklyResetAt,
    additionalPercentUsed: account.quotaAdditionalPercentUsed,
    additionalRemaining: account.quotaAdditionalRemaining,
    additionalPermanent: account.quotaAdditionalPermanent,
    lastSyncAt: account.lastSyncAt
  };
}

function getMonitor() {
  var heapMb = null;
  try {
    if (typeof performance !== 'undefined' && performance.memory && typeof performance.memory.usedJSHeapSize === 'number') {
      heapMb = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
    }
  } catch (e) { heapMb = null; }
  var deviceRamMb = null;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.deviceMemory === 'number') deviceRamMb = navigator.deviceMemory * 1024;
  } catch (e) { deviceRamMb = null; }
  var days = [];
  for (var i = 6; i >= 0; i--) {
    var d = new Date();
    d.setDate(d.getDate() - i);
    var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var entry = state.activity.find(function (a) { return a.date === key; });
    days.push({ date: key, label: d.toLocaleDateString('id-ID', { weekday: 'short' }), count: entry ? entry.count : 0 });
  }
  return {
    heapMb: heapMb,
    deviceRamMb: deviceRamMb,
    profileStorageKb: storageSizeKb(),
    webviewVersion: null,
    probeStatus: 'not-run',
    probeLatencyMs: null,
    activity7Days: days,
    accountsCount: state.accounts.length,
    warmSessions: state.sessions.filter(function (s) { return s.warm; }).length
  };
}

function getOps() {
  var live = state.accounts.filter(function (a) { return a.vmState === 'live' && !a.expired; }).length;
  var unread = state.notifications.filter(function (n) { return !n.read; }).length;
  var approvals = state.notifications.filter(function (n) { return n.type === 'approval' && !n.read; }).length;
  var expired = state.accounts.filter(function (a) { return a.expired; }).length;
  return { vmLive: live, totalUnread: unread, totalApprovals: approvals, expiredAccounts: expired };
}

function getTelemetry(id) { return getMonitor(); }

function listTasks(accountId) {
  if (!accountId) return state.tasks.slice();
  return state.tasks.filter(function (t) { return t.accountId === accountId; });
}

function addTask(accountId, title, dueAt) {
  var account = getAccount(accountId);
  if (!account) throw new Error('Akun tidak ditemukan.');
  var clean = String(title || '').trim();
  if (!clean) throw new Error('Judul tugas wajib diisi.');
  if (clean.length > 120) throw new Error('Judul tugas maksimal 120 karakter.');
  var due = null;
  if (dueAt) {
    var d = new Date(dueAt);
    if (isNaN(d.getTime())) throw new Error('Tanggal tugas tidak valid.');
    due = d.toISOString();
  }
  var task = { id: newId('task'), accountId: accountId, title: clean, status: 'pending', dueAt: due };
  state.tasks.push(task);
  persist();
  return task;
}

function updateTaskStatus(id, status) {
  var task = state.tasks.find(function (t) { return t.id === id; });
  if (!task) throw new Error('Tugas tidak ditemukan.');
  if (status !== 'pending' && status !== 'done' && status !== 'cancelled') throw new Error('Status tugas tidak valid.');
  task.status = status;
  persist();
  return task;
}

function deleteTask(id) {
  var before = state.tasks.length;
  state.tasks = state.tasks.filter(function (t) { return t.id !== id; });
  if (state.tasks.length === before) throw new Error('Tugas tidak ditemukan.');
  persist();
  return true;
}

function listNotifications() { return state.notifications.slice(); }

function markNotificationRead(id) {
  var notif = state.notifications.find(function (n) { return n.id === id; });
  if (!notif) throw new Error('Notifikasi tidak ditemukan.');
  notif.read = true;
  persist();
  return notif;
}

function deleteNotification(id) {
  var before = state.notifications.length;
  state.notifications = state.notifications.filter(function (n) { return n.id !== id; });
  if (state.notifications.length === before) throw new Error('Notifikasi tidak ditemukan.');
  persist();
  return true;
}

function openNotification(id) {
  var notif = state.notifications.find(function (n) { return n.id === id; });
  if (!notif) throw new Error('Notifikasi tidak ditemukan.');
  notif.read = true;
  persist();
  return notif.accountId;
}

function getAccountNotes(accountId) {
  return state.notes[accountId] || '';
}

function setAccountNotes(accountId, text) {
  var account = getAccount(accountId);
  if (!account) throw new Error('Akun tidak ditemukan.');
  var clean = String(text || '');
  if (clean.length > 5000) throw new Error('Catatan maksimal 5000 karakter.');
  state.notes[accountId] = clean;
  persist();
  return clean;
}

function stageUpload(accountId, file) {
  if (!file) throw new Error('Pilih file dulu.');
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('File ini lebih dari 10 MB. Pilih file yang lebih kecil.');
  var name = String(file.name || '');
  var ext = name.split('.').pop().toLowerCase();
  if (ALLOWED_UPLOAD_EXTENSIONS.indexOf(ext) === -1) throw new Error('Tipe file tidak diizinkan. Yang diizinkan: ' + ALLOWED_UPLOAD_EXTENSIONS.join(', ') + '.');
  var item = { name: name, size: file.size, accountId: accountId, stagedAt: new Date().toISOString() };
  state.downloads.push(item);
  persist();
  return item;
}

function listDownloads(accountId) {
  if (!accountId) return state.downloads.slice();
  return state.downloads.filter(function (d) { return d.accountId === accountId; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    STORAGE_KEY: STORAGE_KEY,
    state: state,
    loadStore: loadStore,
    saveStore: saveStore,
    emptyStore: emptyStore,
    listAccounts: listAccounts,
    getAccount: getAccount,
    createAccount: createAccount,
    renameAccount: renameAccount,
    setDetectedName: setDetectedName,
    deleteAccount: deleteAccount,
    resetSession: resetSession,
    markExpired: markExpired,
    markLoggedIn: markLoggedIn,
    activateAccount: activateAccount,
    getWorkspace: getWorkspace,
    warmSession: warmSession,
    listSessions: listSessions,
    closeSession: closeSession,
    syncQuotaManual: syncQuotaManual,
    syncQuota: syncQuota,
    getQuota: getQuota,
    getMonitor: getMonitor,
    getOps: getOps,
    listTasks: listTasks,
    addTask: addTask,
    updateTaskStatus: updateTaskStatus,
    deleteTask: deleteTask,
    listNotifications: listNotifications,
    markNotificationRead: markNotificationRead,
    deleteNotification: deleteNotification,
    openNotification: openNotification,
    getAccountNotes: getAccountNotes,
    setAccountNotes: setAccountNotes,
    stageUpload: stageUpload,
    listDownloads: listDownloads,
    ERROR_LOG_KEY: ERROR_LOG_KEY,
    recordError: recordError,
    listErrorLog: listErrorLog,
    clearErrorLog: clearErrorLog
  };
}

/* ---------- Util dan rendering ---------- */

var HAS_DOM = typeof document !== 'undefined' && typeof window !== 'undefined';
var view = HAS_DOM ? document.getElementById('view') : null;
var toastEl = HAS_DOM ? document.getElementById('toast') : null;
var navBadge = HAS_DOM ? document.getElementById('nav-badge') : null;
var toastTimer = null;

function esc(text) {
  return String(text == null ? '' : text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showToast(message, isError) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.toggle('error', Boolean(isError));
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3500);
}

function formatDate(value) {
  if (!value) return 'Belum pernah';
  try { return new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return value; }
}

function formatReset(value) {
  if (!value) return 'Belum diisi';
  try { return new Date(value).toLocaleDateString('id-ID', { dateStyle: 'medium' }); } catch (e) { return value; }
}

function formatPercent(value) {
  if (value === null || value === undefined) return 'Belum diisi';
  return value + '% terpakai';
}

function quotaClass(percent) {
  if (percent === null || percent === undefined) return 'bar';
  if (percent >= 95) return 'bar full';
  if (percent >= 80) return 'bar high';
  return 'bar';
}

function quotaBar(label, percent, extra, variant) {
  var shown = percent === null || percent === undefined ? 0 : percent;
  var cls = quotaClass(percent) + (variant === 'additional' ? ' additional' : '');
  return '<div class="quota"><label><span>' + esc(label) + '</span><span>' + esc(formatPercent(percent)) + '</span></label>' +
    '<div class="' + cls + '" role="progressbar" aria-valuenow="' + shown + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(label) + ' ' + esc(formatPercent(percent)) + '"><span style="width:' + shown + '%"></span></div>' +
    '<p class="muted">' + esc(extra) + '</p></div>';
}

function vmPill(account) {
  if (account.expired || account.vmState === 'expired') return '<span class="pill expired" role="status">Sesi kedaluwarsa</span>';
  if (account.vmState === 'live') return '<span class="pill" role="status">Sesi aktif' + (account.vmName ? ' — ' + esc(account.vmName) : '') + '</span>';
  return '<span class="pill unknown" role="status">Status tidak diketahui</span>';
}

function updateNavBadge() {
  if (!navBadge) return;
  var unread = state.notifications.filter(function (n) { return !n.read; }).length;
  navBadge.textContent = String(unread);
  navBadge.hidden = unread === 0;
}

function accountCard(account) {
  var sub = account.detectedName ? esc(account.detectedName) : 'Nama terdeteksi belum diisi';
  var unread = unreadCountFor(account.id);
  var approvals = approvalsCountFor(account.id);
  return '<article class="card' + (account.expired ? ' expired' : '') + '" aria-label="Akun ' + esc(account.displayName) + '">' +
    '<div class="row"><div><h3>' + esc(account.displayName) + '</h3><p class="muted">' + sub + '</p></div>' + vmPill(account) + '</div>' +
    '<p>Cookie tersimpan: ' + (account.cookieStored ? 'Ya' : 'Tidak') + ' · RAM aktif: ' + (account.ramActive ? 'Ya' : 'Tidak') +
    (unread ? ' · <span class="badge">' + unread + ' belum dibaca</span>' : '') +
    (approvals ? ' · <span class="badge badge-warning">' + approvals + ' approval</span>' : '') + '</p>' +
    quotaBar('Kuota Weekly', account.quotaWeeklyPercentUsed, 'Reset ' + formatReset(account.quotaWeeklyResetAt), 'weekly') +
    quotaBar('Token Tambahan', account.quotaAdditionalPercentUsed, account.quotaAdditionalRemaining === null || account.quotaAdditionalRemaining === undefined ? 'Sisa token belum diisi' : 'Sisa ' + account.quotaAdditionalRemaining + ' token' + (account.quotaAdditionalPermanent ? ', tidak kedaluwarsa' : ''), 'additional') +
    '<p class="muted">Sync terakhir: ' + formatDate(account.lastSyncAt) + '</p>' +
    '<div class="account-actions">' +
    '<button class="btn btn-primary btn-small" data-open-workspace="' + esc(account.id) + '">Buka workspace</button>' +
    '<button class="btn btn-small" data-rename="' + esc(account.id) + '">Ganti nama</button>' +
    '<button class="btn btn-small" data-reset="' + esc(account.id) + '">Reset sesi</button>' +
    '<button class="btn btn-small" data-sync="' + esc(account.id) + '">Sync kuota</button>' +
    '<button class="btn btn-small" data-expire="' + esc(account.id) + '">Tandai kedaluwarsa</button>' +
    '<button class="btn btn-danger btn-small" data-delete="' + esc(account.id) + '">Hapus</button>' +
    '</div></article>';
}

function skeleton() {
  return '<div aria-label="Memuat konten"><div class="skeleton" style="width:60%"></div><div class="skeleton"></div><div class="skeleton" style="width:80%"></div><p class="muted">Memuat…</p></div>';
}

function renderAccounts() {
  var accounts = listAccounts(state.filter);
  var filterLabel = state.filter === 'all' ? 'Semua' : state.filter === 'active' ? 'Aktif' : 'Baru';
  var html = '<h2>Akun</h2><p class="muted">Daftar profil. Pilih kartu untuk membuka workspace akun itu. Data tersimpan di browser ini dan tetap ada setelah refresh.</p>' +
    '<div class="filters" role="group" aria-label="Filter akun">' +
    ['all', 'active', 'new'].map(function (f) {
      var label = f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : 'Baru';
      return '<button class="chip" data-filter="' + f + '" aria-pressed="' + String(state.filter === f) + '">' + label + '</button>';
    }).join('') + '</div>' +
    '<p class="muted">Filter aktif: ' + filterLabel + ' · ' + accounts.length + ' akun</p>';
  if (state.error) html += '<div class="error-box" role="alert">' + esc(state.error) + '</div>';
  if (!state.accounts.length) {
    html += '<div class="card"><h3>Belum ada akun di sini.</h3><p>Tambah akun pertama Anda. Datanya tersimpan di browser ini saja.</p>' +
      '<button class="btn btn-primary" data-open-sheet="1">Tambah akun pertama</button></div>';
  } else if (!accounts.length) {
    html += '<div class="card"><h3>Belum ada akun</h3><p>Belum ada akun untuk filter ini. Tambah akun pertama untuk mulai.</p>' +
      '<button class="btn btn-primary" data-open-sheet="1">Tambah akun</button></div>';
  } else {
    html += '<p><button class="btn btn-primary" data-open-sheet="1">Tambah akun</button></p>' +
      '<div class="account-grid">' + accounts.map(accountCard).join('') + '</div>';
  }
  html += '<div class="card"><h3>Notifikasi terbaru</h3>' + notificationList(true) + '</div>';
  view.innerHTML = html;
}

function renderMonitor() {
  var m = getMonitor();
  var ops = getOps();
  var maxActivity = Math.max.apply(null, m.activity7Days.map(function (d) { return d.count; }).concat([1]));
  var html = '<h2>Monitor</h2><p class="muted">Ringkasan dari data yang benar-benar tersimpan di aplikasi ini. Tidak ada angka yang dikarang.</p>';
  if (state.error) html += '<div class="error-box" role="alert">' + esc(state.error) + '</div>';
  html += '<div class="stats">' +
    '<div class="stat"><span>Heap JS dipakai</span><strong>' + (m.heapMb === null ? 'Tidak tersedia' : m.heapMb + ' MB') + '</strong></div>' +
    '<div class="stat"><span>RAM perangkat</span><strong>' + (m.deviceRamMb === null ? 'Tidak tersedia' : m.deviceRamMb + ' MB') + '</strong></div>' +
    '<div class="stat"><span>Data tersimpan</span><strong>' + (m.profileStorageKb === null ? 'Tidak tersedia' : m.profileStorageKb + ' KB') + '</strong></div>' +
    '<div class="stat"><span>WebView</span><strong>Tidak berlaku di web</strong></div></div>' +
    '<div class="card"><h3>Probe situs kerja</h3><p>Tidak dijalankan. Aplikasi ini tidak memanggil situs kerja, jadi tidak ada status atau latensi yang bisa dilaporkan.</p></div>' +
    '<div class="card"><h3>Log error lokal</h3><p class="muted">Maksimal 20 error terakhir, tersimpan di browser ini saja dan tidak dikirim ke mana pun. Ini bukan Sentry dan bukan error tracking eksternal.</p>' +
    (function () {
      var log = listErrorLog();
      if (!log.length) return '<p>Belum ada error tercatat.</p>';
      return '<ul class="task-list">' + log.map(function (e) {
        return '<li>' + esc(e.message) + (e.source ? ' — ' + esc(e.source) : '') + '<br><span class="muted">' + formatDate(e.time) + '</span></li>';
      }).join('') + '</ul>';
    })() +
    '<p><button class="btn btn-small" data-clear-error-log="1">Hapus log error</button></p></div>' +
    '<div class="card"><h3>Aktivitas 7 hari</h3><p class="muted">Jumlah aksi yang Anda lakukan di aplikasi ini per hari. Hari tanpa aksi tercatat 0.</p><div class="chart" role="img" aria-label="Grafik aktivitas 7 hari">' +
    m.activity7Days.map(function (d) {
      return '<div style="height:' + Math.round(d.count / maxActivity * 100) + '%" title="' + d.label + ': ' + d.count + '"></div>';
    }).join('') + '</div><div class="chart">' + m.activity7Days.map(function (d) { return '<span>' + d.label + '</span>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>Ringkasan Ops</h3><div class="stats">' +
    '<div class="stat"><span>Sesi aktif</span><strong>' + ops.vmLive + '</strong></div>' +
    '<div class="stat"><span>Pesan belum dibaca</span><strong>' + ops.totalUnread + '</strong></div>' +
    '<div class="stat"><span>Approval tertunda</span><strong>' + ops.totalApprovals + '</strong></div>' +
    '<div class="stat"><span>Akun kedaluwarsa</span><strong>' + ops.expiredAccounts + '</strong></div></div>' +
    '<h3>Scheduled tasks</h3>' +
    '<form id="task-form"><div class="field"><label for="task-account">Akun</label><select id="task-account" name="task-account">' +
    state.accounts.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.displayName) + '</option>'; }).join('') +
    '</select></div><div class="field"><label for="task-title">Judul tugas</label><input id="task-title" name="task-title" type="text" maxlength="120"></div>' +
    '<div class="field"><label for="task-due">Jatuh tempo (opsional)</label><input id="task-due" name="task-due" type="date"></div>' +
    '<p class="field-error" id="task-error" hidden></p><button class="btn btn-primary btn-small" type="submit">Tambah tugas</button></form>' +
    '<ul class="task-list">' +
    (state.tasks.length ? state.tasks.map(function (t) {
      var acc = getAccount(t.accountId);
      return '<li><label><input type="checkbox" data-task="' + t.id + '"' + (t.status === 'done' ? ' checked' : '') + '> ' + esc(t.title) + ' — ' + esc(acc ? acc.displayName : 'Akun dihapus') + ' (' + t.status + (t.dueAt ? ', jatuh tempo ' + formatReset(t.dueAt) : '') + ')</label> <button class="btn btn-small" data-delete-task="' + t.id + '">Hapus</button></li>';
    }).join('') : '<li>Belum ada scheduled task. Tambah tugas pertama di atas.</li>') + '</ul></div>';
  if (!state.accounts.length) {
    html += '<div class="card"><h3>Belum ada akun</h3><p>Kuota per akun muncul setelah Anda menambah akun.</p></div>';
  } else {
    html += '<div class="card"><h3>Kuota per akun</h3>' + state.accounts.map(function (a) {
      return '<h3>' + esc(a.displayName) + '</h3>' + quotaBar('Kuota Weekly', a.quotaWeeklyPercentUsed, 'Reset ' + formatReset(a.quotaWeeklyResetAt), 'weekly') +
        quotaBar('Token Tambahan', a.quotaAdditionalPercentUsed, a.quotaAdditionalRemaining === null || a.quotaAdditionalRemaining === undefined ? 'Sisa token belum diisi' : 'Sisa ' + a.quotaAdditionalRemaining + ' token', 'additional') +
        '<p class="muted">Sync terakhir: ' + formatDate(a.lastSyncAt) + '</p>' +
        '<button class="btn btn-small" data-sync="' + esc(a.id) + '">Sync kuota</button>';
    }).join('') + '</div>';
  }
  view.innerHTML = html;
  var taskForm = document.getElementById('task-form');
  if (taskForm) {
    taskForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var errEl = document.getElementById('task-error');
      try {
        addTask(document.getElementById('task-account').value, document.getElementById('task-title').value, document.getElementById('task-due').value);
        showToast('Tugas ditambah.');
        route();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });
  }
}

function renderSessions() {
  var sessions = listSessions();
  var html = '<h2>Sesi</h2><p class="muted">Tab warm di RAM. Batas LRU: maksimal ' + MAX_WARM + ' sesi warm. Sesi paling lama tidak aktif dikeluarkan saat batas tercapai.</p>';
  if (!sessions.length) {
    html += '<div class="card"><h3>Belum ada sesi warm</h3><p>Buka workspace sebuah akun untuk membuat sesi warm pertama.</p><a class="btn btn-primary" href="#/akun">Lihat akun</a></div>';
  } else {
    html += sessions.map(function (s) {
      var acc = getAccount(s.accountId);
      return '<div class="card"><h3>' + esc(acc ? acc.displayName : 'Akun dihapus') + '</h3><p>Sesi warm · Terakhir aktif ' + formatDate(s.lastActiveAt) + '</p>' +
        '<div class="account-actions"><button class="btn btn-small" data-open-workspace="' + esc(s.accountId) + '">Buka</button>' +
        '<button class="btn btn-danger btn-small" data-close-session="' + esc(s.id) + '">Tutup sesi</button></div></div>';
    }).join('');
  }
  html += '<div class="card"><h3>Profil dengan cookie tersimpan</h3><ul class="task-list">' +
    (state.accounts.filter(function (a) { return a.cookieStored; }).map(function (a) { return '<li>' + esc(a.displayName) + '</li>'; }).join('') || '<li>Belum ada profil dengan cookie tersimpan. Tandai sudah login di workspace setelah Anda login di situs kerja.</li>') + '</ul></div>';
  view.innerHTML = html;
}

function notificationList(short) {
  var list = listNotifications();
  if (short) list = list.slice(0, 3);
  if (!list.length) return '<p>Belum ada notifikasi. Notifikasi hanya muncul dari aksi nyata di aplikasi ini, misalnya akun ditambah atau kuota disinkronkan.</p>';
  return '<ul class="notif-list">' + list.map(function (n) {
    var acc = getAccount(n.accountId);
    return '<li><strong>' + esc(n.title) + '</strong> — ' + esc(n.body) + '<br><span class="muted">' + esc(acc ? acc.displayName : 'Akun dihapus') + ' · ' + formatDate(n.time) + ' · ' + (n.read ? 'Sudah dibaca' : 'Belum dibaca') + '</span><br>' +
      '<button class="btn btn-small" data-open-notif="' + esc(n.id) + '"' + (acc ? '' : ' disabled') + '>Buka akun terkait</button> ' +
      '<button class="btn btn-small" data-read-notif="' + esc(n.id) + '">Tandai dibaca</button> ' +
      '<button class="btn btn-small" data-delete-notif="' + esc(n.id) + '">Hapus</button></li>';
  }).join('') + '</ul>';
}

function renderNotifications() {
  var html = '<h2>Notifikasi</h2><p class="muted">Daftar di dalam aplikasi. Notifikasi sistem hanya dipakai bila Anda memberi izin di browser.</p>' +
    '<button class="btn btn-small" data-request-notif="1">Minta izin notifikasi browser</button>' +
    '<div class="card">' + notificationList(false) + '</div>';
  view.innerHTML = html;
}

function renderWorkspace(accountId) {
  var account = getAccount(accountId);
  if (!account) {
    view.innerHTML = '<div class="error-box" role="alert">Akun tidak ditemukan.</div><p><a class="btn btn-primary" href="#/akun">Kembali ke Akun</a></p>';
    return;
  }
  var html = '<h2>Workspace — ' + esc(account.displayName) + '</h2>' + vmPill(account);
  if (account.expired) {
    html += '<div class="error-box" role="alert">Sesi kedaluwarsa. Workspace tidak bisa dibuka sampai sesi di-reset.</div>' +
      '<button class="btn btn-primary" data-reset="' + esc(account.id) + '">Reset sesi</button> <a class="btn" href="#/akun">Kembali</a>';
    view.innerHTML = html;
    return;
  }
  html += '<div class="notice"><strong>Catatan jujur:</strong> situs kerja tidak bisa di-embed di iframe karena lintas origin diblokir, dan isolasi cookie per profil tidak bisa direplikasi di web. Buka situs kerja di tab baru, lalu kembali ke sini untuk mencatat file dan tugas. Status login di bawah hanya tercatat setelah Anda menandainya sendiri.</div>' +
    '<div class="quickbar" role="group" aria-label="Quick bar">' +
    ['chat', 'search', 'settings'].map(function (mode) {
      var label = mode === 'chat' ? 'Chats' : mode === 'search' ? 'Search' : 'Settings';
      return '<button class="chip" data-quick="' + mode + '" aria-pressed="' + String(state.quickMode === mode) + '">' + label + '</button>';
    }).join('') +
    '<a class="btn btn-primary btn-small" href="' + EXTERNAL_SITE_URL + '" target="_blank" rel="noopener noreferrer">Buka situs kerja di tab baru</a></div>' +
    '<div class="sim-area" aria-label="Area kerja"><h3>Area kerja — ' + (state.quickMode === 'chat' ? 'Chats' : state.quickMode === 'search' ? 'Search' : 'Settings') + '</h3>' +
    '<p>Bagian ini adalah area kerja akun ' + esc(account.displayName) + '. Isi situs kerja ada di tab baru, bukan di sini.</p>' +
    '<p class="muted">Cookie tersimpan: ' + (account.cookieStored ? 'Ya, sudah ditandai login' : 'Belum ditandai') + '</p>' +
    '<button class="btn btn-small" data-mark-login="' + esc(account.id) + '">Tandai sudah login di situs kerja</button></div>' +
    '<div class="card"><h3>Catatan akun</h3><label for="workspace-notes">Catatan untuk akun ini, tersimpan di browser ini</label>' +
    '<textarea id="workspace-notes" rows="4" maxlength="5000" style="width:100%">' + esc(getAccountNotes(account.id)) + '</textarea><br><br>' +
    '<button class="btn btn-small" data-save-notes="' + esc(account.id) + '">Simpan catatan</button></div>' +
    '<div class="card"><h3>Tugas akun ini</h3><ul class="task-list">' +
    (listTasks(account.id).map(function (t) {
      return '<li><label><input type="checkbox" data-task="' + t.id + '"' + (t.status === 'done' ? ' checked' : '') + '> ' + esc(t.title) + ' (' + t.status + ')</label></li>';
    }).join('') || '<li>Belum ada tugas untuk akun ini. Tambah tugas di halaman Monitor.</li>') + '</ul></div>' +
    '<div class="card"><h3>Upload file (staging, maks 10 MB)</h3><label for="file-input">Pilih file</label><input id="file-input" type="file" accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.md,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"><br><br>' +
    '<button class="btn btn-small" data-stage-upload="1">Simpan sebagai staging</button>' +
    '<h3>Unduhan yang di-staging</h3><ul class="task-list">' +
    (listDownloads(account.id).map(function (d) { return '<li>' + esc(d.name) + ' — ' + d.size + ' byte</li>'; }).join('') || '<li>Belum ada file.</li>') + '</ul></div>' +
    '<button class="btn" data-back="1">Kembali</button>';
  view.innerHTML = html;
  initSwitcher(account);
}

function initSwitcher(account) {
  var old = document.querySelector('.switcher');
  if (old) old.remove();
  /* Switcher baru selalu mulai tertutup. Tanpa ini, state.switcherOpen
     dari switcher lama yang sudah dihapus tetap true, sehingga klik
     pertama pada switcher baru justru menutup panel yang sudah tertutup. */
  state.switcherOpen = false;
  var wrap = document.createElement('div');
  wrap.className = 'switcher';
  /* Pulihkan posisi sebagai jarak dari tepi kanan/bawah, supaya panel
     selalu tumbuh ke atas dari tepi bawah switcher dan tidak pernah
     meluber ke bawah viewport saat jumlah akun bertambah. */
  if (state.switcherPos.right !== null) { wrap.style.left = 'auto'; wrap.style.right = state.switcherPos.right + 'px'; }
  if (state.switcherPos.bottom !== null) { wrap.style.top = 'auto'; wrap.style.bottom = state.switcherPos.bottom + 'px'; }
  wrap.innerHTML = '<div class="switcher-panel" id="switcher-panel" hidden><h3>Ganti akun</h3>' +
    state.accounts.map(function (a) {
      return '<button class="btn btn-small" data-switch-account="' + esc(a.id) + '"' + (a.id === account.id ? ' disabled' : '') + '>' + esc(a.displayName) + (a.id === account.id ? ' (aktif)' : '') + '</button>';
    }).join('') +
    '<button class="btn btn-small" data-open-sheet="1">Tambah akun</button></div>' +
    '<button class="btn btn-primary" id="switcher-toggle" aria-expanded="false" aria-label="Ganti akun, akun aktif ' + esc(account.displayName) + '">' + esc(account.displayName.charAt(0).toUpperCase()) + '</button>';
  /* Masukkan switcher ke dalam <main> supaya kontennya berada di dalam
     landmark dan lolos aturan axe "region". Position fixed tetap relatif
     ke viewport karena <main> tidak punya transform. */
  document.getElementById('main').appendChild(wrap);
  var toggle = wrap.querySelector('#switcher-toggle');
  var panel = wrap.querySelector('#switcher-panel');
  toggle.addEventListener('click', function () {
    state.switcherOpen = !state.switcherOpen;
    panel.hidden = !state.switcherOpen;
    toggle.setAttribute('aria-expanded', String(state.switcherOpen));
  });
  var drag = null;
  toggle.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; });
  toggle.addEventListener('pointermove', function (e) {
    if (!drag) return;
    wrap.style.left = (wrap.offsetLeft + e.clientX - drag.x) + 'px';
    wrap.style.top = (wrap.offsetTop + e.clientY - drag.y) + 'px';
    wrap.style.right = 'auto'; wrap.style.bottom = 'auto';
    drag = { x: e.clientX, y: e.clientY };
  });
  toggle.addEventListener('pointerup', function () {
    if (drag) {
      var r = wrap.getBoundingClientRect();
      state.switcherPos = {
        right: Math.round(window.innerWidth - r.right),
        bottom: Math.round(window.innerHeight - r.bottom),
      };
      saveStore(); drag = null;
    }
  });
}

function clearSwitcher() {
  var old = document.querySelector('.switcher');
  if (old) old.remove();
}

/* ---------- Routing ---------- */

function setNav(routeName) {
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    a.setAttribute('aria-current', a.getAttribute('data-nav') === routeName ? 'page' : 'false');
  });
}

function route() {
  var hash = location.hash || '#/akun';
  var parts = hash.replace(/^#\//, '').split('/');
  var page = parts[0] || 'akun';
  clearSwitcher();
  state.error = state.pendingError || null;
  state.pendingError = null;
  view.innerHTML = skeleton();
  setTimeout(function () {
    if (page === 'akun') { setNav('akun'); renderAccounts(); }
    else if (page === 'monitor') { setNav('monitor'); renderMonitor(); }
    else if (page === 'sesi') { setNav('sesi'); renderSessions(); }
    else if (page === 'notifikasi') { setNav('notifikasi'); renderNotifications(); }
    else if (page === 'workspace' && parts[1]) {
      setNav('akun');
      /* Aktifkan akun yang ditampilkan, supaya akun aktif, sesi warm,
         quick-bar, dan upload selalu milik workspace ini, bukan milik
         akun yang terakhir dibuka lewat tombol lain. Tanpa ini, workspace
         yang dibuka lewat deep-link notifikasi memakai akun aktif lama. */
      try { activateAccount(parts[1]); } catch (e) { /* renderWorkspace menampilkan state error-nya */ }
      renderWorkspace(parts[1]);
    }
    else { setNav('akun'); renderAccounts(); }
    updateNavBadge();
    document.getElementById('main').focus();
  }, 180);
}

if (HAS_DOM) {
  /* Penangkap error lokal saja: catat ke log lokal, jangan kirim ke mana pun. */
  window.addEventListener('error', function (e) {
    recordError(e && e.message ? e.message : 'Error tidak diketahui', e && e.filename ? e.filename : '');
  });
  window.addEventListener('unhandledrejection', function (e) {
    var reason = e && e.reason ? (e.reason.message || String(e.reason)) : 'Promise ditolak tanpa alasan';
    recordError(reason, 'unhandledrejection');
  });

  window.addEventListener('hashchange', route);

  var sheet = document.getElementById('account-sheet');
  var accountForm = document.getElementById('account-form');
  var nameInput = document.getElementById('account-name');
  var detectedInput = document.getElementById('detected-name');
  var statusInput = document.getElementById('account-status');
  var nameError = document.getElementById('name-error');
  var editingId = null;

  var quotaSheet = document.getElementById('quota-sheet');
  var quotaForm = document.getElementById('quota-form');
  var quotaError = document.getElementById('quota-error');
  var syncAccountId = null;

  function openSheet(editId) {
    editingId = editId || null;
    var account = editId ? getAccount(editId) : null;
    document.getElementById('sheet-title').textContent = account ? 'Ganti nama akun' : 'Tambah akun';
    nameInput.value = account ? account.displayName : '';
    detectedInput.value = account ? account.detectedName : '';
    statusInput.value = account ? account.status : 'new';
    nameError.hidden = true;
    if (typeof sheet.showModal === 'function') sheet.showModal();
    nameInput.focus();
  }

  function openQuotaSheet(accountId) {
    var account = getAccount(accountId);
    if (!account) return;
    syncAccountId = accountId;
    document.getElementById('quota-title').textContent = 'Sync kuota — ' + account.displayName;
    document.getElementById('quota-weekly').value = account.quotaWeeklyPercentUsed === null || account.quotaWeeklyPercentUsed === undefined ? '' : account.quotaWeeklyPercentUsed;
    document.getElementById('quota-additional').value = account.quotaAdditionalPercentUsed === null || account.quotaAdditionalPercentUsed === undefined ? '' : account.quotaAdditionalPercentUsed;
    document.getElementById('quota-remaining').value = account.quotaAdditionalRemaining === null || account.quotaAdditionalRemaining === undefined ? '' : account.quotaAdditionalRemaining;
    document.getElementById('quota-reset').value = account.quotaWeeklyResetAt ? new Date(account.quotaWeeklyResetAt).toISOString().slice(0, 10) : '';
    document.getElementById('quota-permanent').checked = Boolean(account.quotaAdditionalPermanent);
    quotaError.hidden = true;
    if (typeof quotaSheet.showModal === 'function') quotaSheet.showModal();
  }

  document.getElementById('sheet-cancel').addEventListener('click', function () { sheet.close(); });
  document.getElementById('quota-cancel').addEventListener('click', function () { quotaSheet.close(); });

  accountForm.addEventListener('submit', function (e) {
    e.preventDefault();
    nameError.hidden = true;
    try {
      if (editingId) {
        renameAccount(editingId, nameInput.value);
        if (detectedInput.value.trim()) setDetectedName(editingId, detectedInput.value);
        showToast('Nama akun diubah.');
      } else {
        var account = createAccount(nameInput.value, detectedInput.value, statusInput.value);
        showToast('Akun ' + account.displayName + ' ditambah.');
      }
      sheet.close();
      route();
    } catch (err) {
      nameError.hidden = false;
      nameError.textContent = err.message;
      nameInput.focus();
    }
  });

  quotaForm.addEventListener('submit', function (e) {
    e.preventDefault();
    quotaError.hidden = true;
    try {
      syncQuotaManual(syncAccountId, {
        weeklyPercentUsed: document.getElementById('quota-weekly').value,
        additionalPercentUsed: document.getElementById('quota-additional').value,
        additionalRemaining: document.getElementById('quota-remaining').value,
        weeklyResetAt: document.getElementById('quota-reset').value,
        additionalPermanent: document.getElementById('quota-permanent').checked
      });
      showToast('Kuota tersimpan dari angka yang Anda isi.');
      quotaSheet.close();
      route();
    } catch (err) {
      quotaError.hidden = false;
      quotaError.textContent = err.message;
    }
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-filter],[data-open-sheet],[data-open-workspace],[data-rename],[data-reset],[data-sync],[data-expire],[data-delete],[data-close-session],[data-open-notif],[data-read-notif],[data-delete-notif],[data-delete-task],[data-switch-account],[data-quick],[data-back],[data-stage-upload],[data-request-notif],[data-mark-login],[data-save-notes],[data-clear-error-log]');
    if (!t) return;
    if (t.hasAttribute('data-clear-error-log')) { clearErrorLog(); showToast('Log error dihapus.'); route(); return; }
    if (t.hasAttribute('data-filter')) { state.filter = t.getAttribute('data-filter'); renderAccounts(); return; }
    if (t.hasAttribute('data-open-sheet')) { openSheet(null); return; }
    if (t.hasAttribute('data-open-workspace')) {
      try { activateAccount(t.getAttribute('data-open-workspace')); location.hash = '#/workspace/' + t.getAttribute('data-open-workspace'); }
      catch (err) { state.error = err.message; showToast(err.message, true); renderAccounts(); }
      return;
    }
    if (t.hasAttribute('data-rename')) { openSheet(t.getAttribute('data-rename')); return; }
    if (t.hasAttribute('data-reset')) {
      try { resetSession(t.getAttribute('data-reset')); showToast('Sesi di-reset. Akun perlu login ulang.'); route(); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-sync')) { openQuotaSheet(t.getAttribute('data-sync')); return; }
    if (t.hasAttribute('data-expire')) {
      try { markExpired(t.getAttribute('data-expire')); showToast('Sesi ditandai kedaluwarsa.'); route(); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-delete')) {
      var id = t.getAttribute('data-delete');
      var acc = getAccount(id);
      if (acc && window.confirm('Hapus akun ' + acc.displayName + '? Akun, sesi, tugas, dan catatannya ikut terhapus dan tidak bisa dikembalikan.')) {
        deleteAccount(id);
        showToast('Akun dihapus.');
        route();
      }
      return;
    }
    if (t.hasAttribute('data-close-session')) { closeSession(t.getAttribute('data-close-session')); showToast('Sesi ditutup.'); route(); return; }
    if (t.hasAttribute('data-open-notif')) {
      try {
        var accountId = openNotification(t.getAttribute('data-open-notif'));
        location.hash = '#/workspace/' + accountId;
      } catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-read-notif')) {
      try { markNotificationRead(t.getAttribute('data-read-notif')); showToast('Notifikasi ditandai dibaca.'); route(); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-delete-notif')) {
      try { deleteNotification(t.getAttribute('data-delete-notif')); showToast('Notifikasi dihapus.'); route(); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-delete-task')) {
      try { deleteTask(t.getAttribute('data-delete-task')); showToast('Tugas dihapus.'); route(); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-switch-account')) {
      try { activateAccount(t.getAttribute('data-switch-account')); location.hash = '#/workspace/' + t.getAttribute('data-switch-account'); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-quick')) { state.quickMode = t.getAttribute('data-quick'); renderWorkspace(state.activeAccountId); return; }
    if (t.hasAttribute('data-back')) { window.history.back(); return; }
    if (t.hasAttribute('data-mark-login')) {
      try { markLoggedIn(t.getAttribute('data-mark-login')); showToast('Ditandai sudah login.'); route(); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-save-notes')) {
      var notesEl = document.getElementById('workspace-notes');
      try { setAccountNotes(t.getAttribute('data-save-notes'), notesEl ? notesEl.value : ''); showToast('Catatan disimpan.'); }
      catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-stage-upload')) {
      var input = document.getElementById('file-input');
      try {
        var item = stageUpload(state.activeAccountId, input && input.files ? input.files[0] : null);
        showToast('File ' + item.name + ' disimpan sebagai staging.');
        renderWorkspace(state.activeAccountId);
      } catch (err) { showToast(err.message, true); }
      return;
    }
    if (t.hasAttribute('data-request-notif')) {
      if ('Notification' in window) {
        window.Notification.requestPermission().then(function (p) { showToast('Izin notifikasi: ' + p + '.'); });
      } else { showToast('Browser ini tidak mendukung Notification API.', true); }
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target.closest('[data-task]');
    if (!t) return;
    try {
      updateTaskStatus(t.getAttribute('data-task'), t.checked ? 'done' : 'pending');
      showToast('Tugas diperbarui.');
    } catch (err) { showToast(err.message, true); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet.open) sheet.close();
    if (e.key === 'Escape' && quotaSheet.open) quotaSheet.close();
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
      var idx = chips.indexOf(document.activeElement);
      if (idx >= 0) {
        var next = e.key === 'ArrowRight' ? (idx + 1) % chips.length : (idx - 1 + chips.length) % chips.length;
        chips[next].focus();
      }
    }
  });

  updateNavBadge();
  route();
}
