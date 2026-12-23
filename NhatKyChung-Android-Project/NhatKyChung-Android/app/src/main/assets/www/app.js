const MOODS = [
  { key: 'peaceful', emoji: '🌿', label: 'Bình yên' },
  { key: 'happy', emoji: '☀️', label: 'Vui vẻ' },
  { key: 'loved', emoji: '🥰', label: 'Đang yêu' },
  { key: 'missing', emoji: '💌', label: 'Nhớ nhung' },
  { key: 'cozy', emoji: '☕', label: 'Ấm áp' },
  { key: 'thoughtful', emoji: '💭', label: 'Suy tư' },
  { key: 'excited', emoji: '✨', label: 'Hào hứng' },
  { key: 'grateful', emoji: '🫂', label: 'Biết ơn' },
  { key: 'shy', emoji: '😊', label: 'Ngại ngùng' },
  { key: 'proud', emoji: '🌟', label: 'Tự hào' },
  { key: 'playful', emoji: '😜', label: 'Tinh nghịch' },
  { key: 'healing', emoji: '🌈', label: 'Chữa lành' },
  { key: 'anxious', emoji: '🥺', label: 'Lo lắng' },
  { key: 'melancholy', emoji: '🌧️', label: 'Trầm lắng' },
  { key: 'sleepy', emoji: '🌙', label: 'Buồn ngủ' },
  { key: 'tired', emoji: '😴', label: 'Mệt mỏi' },
];

const WEATHERS = [
  { key: 'sunny', emoji: '☀️', label: 'Nắng đẹp' },
  { key: 'partly', emoji: '⛅', label: 'Nhiều mây' },
  { key: 'rainy', emoji: '🌧️', label: 'Mưa rào' },
  { key: 'drizzle', emoji: '🌦️', label: 'Mưa phùn' },
  { key: 'storm', emoji: '⛈️', label: 'Giông bão' },
  { key: 'windy', emoji: '🌬️', label: 'Gió mát' },
  { key: 'foggy', emoji: '🌫️', label: 'Sương mù' },
  { key: 'cold', emoji: '🥶', label: 'Se lạnh' },
  { key: 'hot', emoji: '🥵', label: 'Nóng bức' },
  { key: 'night', emoji: '🌌', label: 'Đêm sao' },
];

const LOCATION_PRESETS = [
  '🏠 Ở nhà',
  '☕ Quán cà phê',
  '🏫 Trường học',
  '🏢 Chỗ làm',
  '🏖️ Biển',
  '🛣️ Trên đường',
  '🍜 Đi ăn',
];

const THEMES = [
  { key: 'cream', name: 'Kem Ấm', swatches: ['#f7f2ea', '#fffdf9', '#c06c5b', '#4f7a65'] },
  { key: 'matcha', name: 'Trà Xanh', swatches: ['#eef4ec', '#fcfef9', '#4d7c5c', '#3d6b52'] },
  { key: 'rose', name: 'Hoàng Hôn Hồng', swatches: ['#f9eff0', '#fffafa', '#c45c72', '#6a7d6d'] },
  { key: 'lavender', name: 'Oải Hương', swatches: ['#f2eff8', '#fdfcff', '#7a5ea8', '#4f7a6d'] },
  { key: 'night', name: 'Đêm Yên Bình', swatches: ['#16141b', '#211d28', '#e09f6d', '#7bb89a'] },
];

const DEFAULT_POST_STYLE = { paper: 'default', font: 'lora', align: 'left', accent: '' };
const REACTION_EMOJIS = ['❤️', '🤗', '✨', '🥹', '😂'];

const STORAGE_SOUND_KEY = 'shared_diary_sound_v1';
const STORAGE_PAPER_SOUND_KEY = 'shared_diary_paper_sound_v1';
const STORAGE_THEME_KEY = 'shared_diary_theme_v1';
const STORAGE_PENDING_CLAIM_KEY = 'shared_diary_pending_claim_v1';
const STORAGE_AVATAR_KEY = 'shared_diary_avatar_v1';

const CFG = window.DIARY_CONFIG || {};
const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
  realtime: {
    params: { eventsPerSecond: 10 },
  },
});

const state = {
  session: null,
  user: null,
  profile: { name: 'Người viết', color: '#C06C5B', avatarUrl: '' },
  memberAvatars: new Map(),
  theme: localStorage.getItem(STORAGE_THEME_KEY) || 'cream',
  soundEnabled: localStorage.getItem(STORAGE_SOUND_KEY) !== 'false',
  paperSoundEnabled: localStorage.getItem(STORAGE_PAPER_SOUND_KEY) !== 'false',
  entries: [],
  presence: [],
  peerDrafts: new Map(),
  selectedMood: MOODS[0],
  selectedWeather: null,
  selectedTemp: '',
  selectedMusic: { type: 'none' },
  postStyle: { ...DEFAULT_POST_STYLE },
  uploadedImages: [],
  editingId: null,
  search: '',
  authorFilter: 'all',
  moodFilter: 'all',
  weatherFilter: 'all',
  composerCollapsed: false,
  isWriting: false,
  lastCommentCountById: new Map(),
  supportsExtraColumns: true,
  activeAuthTab: 'login',
};

let channel = null;
let typingTimer = null;
let toastTimer = null;
let isBootingApp = false;
let cameraStream = null;
let cameraFacingMode = 'environment';
let capturedBlob = null;
let musicSearchItems = [];
let expandedEmbedIds = new Set();
const splashStartedAt = Date.now();

// DOM refs
const splashScreen = document.getElementById('splashScreen');
const splashStatusText = document.getElementById('splashStatusText');
const authScreen = document.getElementById('authScreen');
const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const authForm = document.getElementById('authForm');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const registerForm = document.getElementById('registerForm');
const regDisplayName = document.getElementById('regDisplayName');
const regEmail = document.getElementById('regEmail');
const regPassword = document.getElementById('regPassword');
const regInviteCode = document.getElementById('regInviteCode');
const regSubmitBtn = document.getElementById('regSubmitBtn');
const oauthDividerLabel = document.getElementById('oauthDividerLabel');
const authErrorBox = document.getElementById('authErrorBox');
const authInfoBox = document.getElementById('authInfoBox');
const claimScreen = document.getElementById('claimScreen');
const claimSubtitle = document.getElementById('claimSubtitle');
const claimErrorBox = document.getElementById('claimErrorBox');
const claimForm = document.getElementById('claimForm');
const claimDisplayName = document.getElementById('claimDisplayName');
const claimInviteCode = document.getElementById('claimInviteCode');
const claimSubmitBtn = document.getElementById('claimSubmitBtn');
const claimLogoutBtn = document.getElementById('claimLogoutBtn');
const appShell = document.getElementById('appShell');

const connDot = document.getElementById('connDot');
const connText = document.getElementById('connText');
const presenceBar = document.getElementById('presenceBar');
const themeBtn = document.getElementById('themeBtn');
const themeModal = document.getElementById('themeModal');
const closeThemeModalBtn = document.getElementById('closeThemeModalBtn');
const themeGrid = document.getElementById('themeGrid');
const refreshBtn = document.getElementById('refreshBtn');
const settingsPaperToggle = document.getElementById('settingsPaperToggle');
const settingsSoundToggle = document.getElementById('settingsSoundToggle');
const settingsNotifyDesc = document.getElementById('settingsNotifyDesc');
const testPushBtn = document.getElementById('testPushBtn');

const profileBtn = document.getElementById('profileBtn');
const myAvatar = document.getElementById('myAvatar');
const myNameLabel = document.getElementById('myNameLabel');
const profilePanel = document.getElementById('profilePanel');
const closeProfileBtn = document.getElementById('closeProfileBtn');
const profileForm = document.getElementById('profileForm');
const nameInput = document.getElementById('nameInput');
const colorPicker = document.getElementById('colorPicker');
const accountEmailLabel = document.getElementById('accountEmailLabel');
const logoutBtn = document.getElementById('logoutBtn');
const avatarPreview = document.getElementById('avatarPreview');
const avatarPickBtn = document.getElementById('avatarPickBtn');
const avatarInput = document.getElementById('avatarInput');
const avatarRemoveBtn = document.getElementById('avatarRemoveBtn');


const livePeerContainer = document.getElementById('livePeerContainer');
const composerTitleHeading = document.getElementById('composerTitleHeading');
const todaySubtitle = document.getElementById('todaySubtitle');
const toggleComposerBtn = document.getElementById('toggleComposerBtn');
const diaryForm = document.getElementById('diaryForm');
const entryTitle = document.getElementById('entryTitle');
const entryTemp = document.getElementById('entryTemp');
const autoWeatherBtn = document.getElementById('autoWeatherBtn');
const weatherPills = document.getElementById('weatherPills');
const entryLocation = document.getElementById('entryLocation');
const autoLocationBtn = document.getElementById('autoLocationBtn');
const locationPresets = document.getElementById('locationPresets');
const moodPills = document.getElementById('moodPills');
const entryContent = document.getElementById('entryContent');

const composerTagsStrip = document.getElementById('composerTagsStrip');
const previewMusicBtn = document.getElementById('previewMusicBtn');
const musicSearchInput = document.getElementById('musicSearchInput');
const musicSearchBtn = document.getElementById('musicSearchBtn');
const musicSearchResults = document.getElementById('musicSearchResults');
const musicPresetPills = document.getElementById('musicPresetPills');
const musicUrlInput = document.getElementById('musicUrlInput');
const musicSelectedLabel = document.getElementById('musicSelectedLabel');

const customPostPanel = document.getElementById('drawer-style');
const resetStyleBtn = document.getElementById('resetStyleBtn');
const stylePaperSelect = document.getElementById('stylePaperSelect');
const styleFontSelect = document.getElementById('styleFontSelect');
const postAccentPicker = document.getElementById('postAccentPicker');

const imageInput = document.getElementById('imageInput');
const openCameraBtn = document.getElementById('openCameraBtn');
const cameraFallbackInput = document.getElementById('cameraFallbackInput');
const imagePreviewGrid = document.getElementById('imagePreviewGrid');
const livePreviewToggle = document.getElementById('livePreviewToggle');
const paperSoundToggle = document.getElementById('paperSoundToggle');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const submitEntryBtn = document.getElementById('submitEntryBtn');

const cameraModal = document.getElementById('cameraModal');
const closeCameraModalBtn = document.getElementById('closeCameraModalBtn');
const cameraErrorBox = document.getElementById('cameraErrorBox');
const cameraVideo = document.getElementById('cameraVideo');
const cameraPreviewImg = document.getElementById('cameraPreviewImg');
const cameraCanvas = document.getElementById('cameraCanvas');
const switchCameraBtn = document.getElementById('switchCameraBtn');
const capturePhotoBtn = document.getElementById('capturePhotoBtn');
const retakePhotoBtn = document.getElementById('retakePhotoBtn');
const usePhotoBtn = document.getElementById('usePhotoBtn');
const nativeCameraBtn = document.getElementById('nativeCameraBtn');

const searchInput = document.getElementById('searchInput');
const toggleFilterBtn = document.getElementById('toggleFilterBtn');
const filterDrawer = document.getElementById('filterDrawer');
const authorFilter = document.getElementById('authorFilter');
const moodFilter = document.getElementById('moodFilter');
const weatherFilter = document.getElementById('weatherFilter');
const timeline = document.getElementById('timeline');

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const toastEl = document.getElementById('toast');

function getAndroidBridge() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.DiaryBridge;
}

function isAndroidNativeApp() {
  return Boolean(getAndroidBridge()) || navigator.userAgent.includes('SharedDiaryApp');
}

function isDesktopApp() {
  return Boolean(window.desktopApp && window.desktopApp.isDesktop);
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}
window.showDiaryToast = showToast;

function setBoxMessage(el, msg) {
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.classList.remove('hidden');
}

function setAuthError(msg) {
  setBoxMessage(authInfoBox, '');
  setBoxMessage(authErrorBox, msg);
}

function setAuthInfo(msg) {
  setBoxMessage(authErrorBox, '');
  setBoxMessage(authInfoBox, msg);
}

function setClaimError(msg) {
  setBoxMessage(claimErrorBox, msg);
}

function setAuthTab(tab) {
  state.activeAuthTab = tab;
  const isLogin = tab === 'login';
  tabLoginBtn.classList.toggle('active', isLogin);
  tabRegisterBtn.classList.toggle('active', !isLogin);
  authForm.classList.toggle('hidden', !isLogin);
  registerForm.classList.toggle('hidden', isLogin);
  oauthDividerLabel.textContent = isLogin
    ? 'hoặc đăng nhập nhanh với'
    : 'hoặc đăng ký nhanh với';
  setBoxMessage(authErrorBox, '');
  setBoxMessage(authInfoBox, '');
}

function savePendingClaim(data) {
  try {
    localStorage.setItem(STORAGE_PENDING_CLAIM_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

function loadPendingClaim() {
  try {
    const raw = localStorage.getItem(STORAGE_PENDING_CLAIM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearPendingClaim() {
  try {
    localStorage.removeItem(STORAGE_PENDING_CLAIM_KEY);
  } catch {
    // ignore
  }
}

function mapClaimError(err) {
  const msg = String((err && err.message) || err || '');
  if (msg.includes('INVALID_CODE')) return 'Mã ghép đôi chưa đúng. Vui lòng kiểm tra lại (dạng NK-XXXX-XXXX).';
  if (msg.includes('DIARY_FULL')) return 'Sổ nhật ký này đã đủ 2 thành viên rồi.';
  if (msg.includes('NOT_AUTHENTICATED')) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  if (msg.includes('INVITE_NOT_CONFIGURED')) return 'Hệ thống chưa cấu hình mã ghép đôi.';
  return msg || 'Không thể kích hoạt sổ nhật ký. Vui lòng thử lại.';
}

async function hideSplashGracefully() {
  const elapsed = Date.now() - splashStartedAt;
  const remain = Math.max(0, 2200 - elapsed);
  if (remain > 0) {
    await new Promise((r) => setTimeout(r, remain));
  }
  splashScreen.classList.add('fade-out');
}

function showView(view) {
  authScreen.classList.toggle('hidden', view !== 'auth');
  claimScreen.classList.toggle('hidden', view !== 'claim');
  appShell.classList.toggle('hidden', view !== 'app');
  if (view === 'loading') {
    splashScreen.classList.remove('fade-out');
  } else {
    hideSplashGracefully();
  }
}

function applyTheme(themeKey) {
  const valid = THEMES.some((t) => t.key === themeKey) ? themeKey : 'cream';
  state.theme = valid;
  document.documentElement.setAttribute('data-theme', valid);
  localStorage.setItem(STORAGE_THEME_KEY, valid);
  renderThemeGrid();
}

function renderThemeGrid() {
  if (!themeGrid) return;
  themeGrid.innerHTML = THEMES.map(
    (t) => `
    <button type="button" class="theme-card ${state.theme === t.key ? 'active' : ''}" data-pick-theme="${t.key}">
      <div class="theme-swatches">
        ${t.swatches.map((c) => `<span style="background:${c}"></span>`).join('')}
      </div>
      <div class="theme-name">${escapeHtml(t.name)}</div>
    </button>
  `
  ).join('');
}

function playSoftChime() {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
  } catch {
    // ignore
  }
}

function notifyUser(title, body) {
  playSoftChime();
  showToast(title);
  if (isDesktopApp()) {
    window.desktopApp.notify({ title, body });
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeId() {
  if (window.crypto && window.crypto.randomUUID) {
    return `${Date.now()}-${window.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function getInitial(name) {
  const clean = (name || '?').trim();
  return clean ? clean[0].toUpperCase() : '?';
}

function avatarHtml(name, color, url) {
  const bg = escapeHtml(color || '#c06c5b');
  if (url) {
    return `<span class="avatar-dot has-img" style="background:${bg}"><img src="${escapeHtml(url)}" alt="" loading="lazy" /></span>`;
  }
  return `<span class="avatar-dot" style="background:${bg}">${escapeHtml(getInitial(name))}</span>`;
}

function avatarUrlFor(userId, name) {
  if (state.user && userId && userId === state.user.id) return state.profile.avatarUrl || '';
  if (!userId && name === state.profile.name) return state.profile.avatarUrl || '';
  return (userId && state.memberAvatars.get(userId)) || '';
}

function formatDateHeading(isoStr) {
  const d = new Date(isoStr);
  const now = new Date();
  const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const full = d.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  if (sameDay(d, now)) return `Hôm nay — ${full}`;
  if (sameDay(d, yesterday)) return `Hôm qua — ${full}`;
  return full.charAt(0).toUpperCase() + full.slice(1);
}

function formatDayKey(isoStr) {
  const d = new Date(isoStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatTime(isoStr) {
  return new Date(isoStr).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function rowToEntry(row) {
  if (!row) return null;
  const rawMood = row.mood && typeof row.mood === 'object' ? row.mood : MOODS[0];
  const meta = rawMood._meta && typeof rawMood._meta === 'object' ? rawMood._meta : {};
  const mood = {
    key: rawMood.key || MOODS[0].key,
    emoji: rawMood.emoji || MOODS[0].emoji,
    label: rawMood.label || MOODS[0].label,
  };
  const weather = row.weather || meta.weather || null;
  const music = row.music || meta.music || null;
  const postStyle = row.post_style || meta.postStyle || { ...DEFAULT_POST_STYLE };

  return {
    id: row.id,
    authorId: row.author_id || null,
    authorName: row.author_name || 'Ẩn danh',
    authorColor: row.author_color || '#C06C5B',
    title: row.title || '',
    content: row.content || '',
    mood,
    weather: weather && weather.key ? weather : null,
    music: music && music.type && music.type !== 'none' ? music : null,
    postStyle: { ...DEFAULT_POST_STYLE, ...(postStyle || {}) },
    location: row.location || '',
    images: Array.isArray(row.images) ? row.images : [],
    reactions: row.reactions && typeof row.reactions === 'object' ? row.reactions : {},
    comments: Array.isArray(row.comments) ? row.comments : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function isMissingColumnError(err) {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || '').toLowerCase();
  return code === 'PGRST204' || code === '42703' || msg.includes('weather') || msg.includes('post_style') || msg.includes('column');
}

function buildWritePayload(base, { mood, weather, music, postStyle }, useFallbackMeta) {
  const cleanMood = { key: mood.key, emoji: mood.emoji, label: mood.label };
  if (useFallbackMeta) {
    const _meta = {};
    if (weather) _meta.weather = weather;
    if (music && music.type !== 'none') _meta.music = music;
    if (postStyle) _meta.postStyle = postStyle;
    return { ...base, mood: Object.keys(_meta).length > 0 ? { ...cleanMood, _meta } : cleanMood };
  }
  return {
    ...base,
    mood: cleanMood,
    weather: weather || null,
    music: music && music.type !== 'none' ? music : null,
    post_style: postStyle || DEFAULT_POST_STYLE,
  };
}

async function persistEntryInsert(base, extras) {
  let attempt = await sb
    .from('diary_entries')
    .insert(buildWritePayload(base, extras, !state.supportsExtraColumns))
    .select('*')
    .single();
  if (attempt.error && state.supportsExtraColumns && isMissingColumnError(attempt.error)) {
    state.supportsExtraColumns = false;
    attempt = await sb
      .from('diary_entries')
      .insert(buildWritePayload(base, extras, true))
      .select('*')
      .single();
  }
  return attempt;
}

async function persistEntryUpdate(id, base, extras) {
  let attempt = await sb
    .from('diary_entries')
    .update(buildWritePayload(base, extras, !state.supportsExtraColumns))
    .eq('id', id)
    .select('*')
    .single();
  if (attempt.error && state.supportsExtraColumns && isMissingColumnError(attempt.error)) {
    state.supportsExtraColumns = false;
    attempt = await sb
      .from('diary_entries')
      .update(buildWritePayload(base, extras, true))
      .eq('id', id)
      .select('*')
      .single();
  }
  return attempt;
}

function isMyEntry(entry) {
  if (entry.authorId && state.user) {
    return entry.authorId === state.user.id;
  }
  return entry.authorName === state.profile.name;
}

function setConnectionUI(online, label) {
  connDot.className = `status-dot ${online ? 'online' : 'offline'}`;
  connText.textContent = label || (online ? 'Trực tuyến 24/7 (Supabase)' : 'Đang kết nối lại...');
}

function updatePlatformPushUI() {
  if (!settingsNotifyDesc) return;
  if (isAndroidNativeApp()) {
    settingsNotifyDesc.textContent = 'Thông báo nền Android đang bật 24/7';
  } else if (isDesktopApp()) {
    settingsNotifyDesc.textContent = 'Thu gọn xuống khay hệ thống khi đóng (X)';
  } else {
    settingsNotifyDesc.textContent = 'Đang đồng bộ trực tiếp qua Supabase';
  }
}

function renderProfileUI() {
  [myAvatar, avatarPreview].forEach((el) => {
    if (!el) return;
    el.style.background = state.profile.color;
    if (state.profile.avatarUrl) {
      el.classList.add('has-img');
      el.innerHTML = `<img src="${escapeHtml(state.profile.avatarUrl)}" alt="" />`;
    } else {
      el.classList.remove('has-img');
      el.textContent = getInitial(state.profile.name);
    }
  });
  if (avatarRemoveBtn) avatarRemoveBtn.classList.toggle('hidden', !state.profile.avatarUrl);
  myNameLabel.textContent = state.profile.name;
  nameInput.value = state.profile.name;
  accountEmailLabel.textContent = state.user ? `Tài khoản: ${state.user.email || state.user.id}` : '';

  colorPicker.querySelectorAll('.color-swatch').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.color === state.profile.color);
  });
}

function renderSoundUI() {
  if (settingsSoundToggle) settingsSoundToggle.checked = state.soundEnabled;
  if (settingsPaperToggle) settingsPaperToggle.checked = state.paperSoundEnabled;
  if (paperSoundToggle) paperSoundToggle.checked = state.paperSoundEnabled;
}

function renderComposerTagsStrip() {
  if (!composerTagsStrip) return;
  const chips = [];
  if (state.selectedMood) {
    chips.push(
      `<button type="button" class="tag-chip" data-open-drawer="mood">${escapeHtml(state.selectedMood.emoji)} ${escapeHtml(state.selectedMood.label)}</button>`
    );
  }
  if (state.selectedWeather) {
    const t = entryTemp.value.trim();
    chips.push(
      `<button type="button" class="tag-chip" data-open-drawer="weather">${escapeHtml(state.selectedWeather.emoji)} ${escapeHtml(state.selectedWeather.label)}${t ? ` · ${escapeHtml(t)}` : ''}<span class="tag-x" data-clear-tag="weather">✕</span></button>`
    );
  }
  const loc = entryLocation.value.trim();
  if (loc) {
    chips.push(
      `<button type="button" class="tag-chip" data-open-drawer="location">📍 ${escapeHtml(loc)}<span class="tag-x" data-clear-tag="location">✕</span></button>`
    );
  }
  if (state.selectedMusic && state.selectedMusic.type && state.selectedMusic.type !== 'none') {
    chips.push(
      `<button type="button" class="tag-chip" data-open-drawer="music">🎵 ${escapeHtml(state.selectedMusic.label || 'Nhạc đính kèm')}<span class="tag-x" data-clear-tag="music">✕</span></button>`
    );
  }
  if (
    state.postStyle.paper !== 'default' ||
    state.postStyle.font !== 'lora' ||
    state.postStyle.align !== 'left' ||
    state.postStyle.accent
  ) {
    chips.push(
      `<button type="button" class="tag-chip" data-open-drawer="style">✨ Đã tùy chỉnh giấy<span class="tag-x" data-clear-tag="style">✕</span></button>`
    );
  }
  composerTagsStrip.innerHTML = chips.join('');
}

let activeComposerDrawer = null;
function setComposerDrawer(name) {
  const next = activeComposerDrawer === name ? null : name;
  activeComposerDrawer = next;
  ['mood', 'weather', 'location', 'music', 'style'].forEach((key) => {
    const el = document.getElementById(`drawer-${key}`);
    if (el) el.classList.toggle('hidden', key !== next);
  });
  document.querySelectorAll('.tool-pill[data-drawer]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.drawer === next);
  });
}

function renderMoodControls() {
  moodPills.innerHTML = MOODS.map(
    (m) => `
    <button
      type="button"
      class="mood-pill ${state.selectedMood.key === m.key ? 'active' : ''}"
      data-mood="${m.key}"
    >${m.emoji} ${m.label}</button>
  `
  ).join('');

  const currentVal = moodFilter.value || 'all';
  moodFilter.innerHTML =
    '<option value="all">Mọi tâm trạng</option>' +
    MOODS.map((m) => `<option value="${m.key}">${m.emoji} ${m.label}</option>`).join('');
  moodFilter.value = currentVal;
}

function renderWeatherControls() {
  weatherPills.innerHTML = WEATHERS.map(
    (w) => `
    <button
      type="button"
      class="chip-btn ${state.selectedWeather && state.selectedWeather.key === w.key ? 'active' : ''}"
      data-weather="${w.key}"
    >${w.emoji} ${w.label}</button>
  `
  ).join('');

  const currentVal = weatherFilter.value || 'all';
  weatherFilter.innerHTML =
    '<option value="all">Mọi thời tiết</option>' +
    WEATHERS.map((w) => `<option value="${w.key}">${w.emoji} ${w.label}</option>`).join('');
  weatherFilter.value = currentVal;
}

function renderLocationPresets() {
  locationPresets.innerHTML = LOCATION_PRESETS.map(
    (p) => `<button type="button" class="chip-btn" data-loc-preset="${escapeHtml(p)}">${escapeHtml(p)}</button>`
  ).join('');
}

function renderMusicControls() {
  const tracks = (window.DiaryAudio && window.DiaryAudio.PRESET_TRACKS) || [];
  musicPresetPills.innerHTML = tracks
    .map((t) => {
      const active =
        (t.key === 'none' && (!state.selectedMusic || state.selectedMusic.type === 'none')) ||
        (state.selectedMusic && state.selectedMusic.type === 'preset' && state.selectedMusic.preset === t.key);
      return `<button type="button" class="chip-btn ${active ? 'active' : ''}" data-music-preset="${t.key}">${t.emoji} ${escapeHtml(t.label)}</button>`;
    })
    .join('');

  const m = state.selectedMusic;
  if (!m || m.type === 'none') {
    musicSelectedLabel.innerHTML = 'Chưa chọn nhạc. Hãy tìm tên bài hát ở trên, dán link YouTube/Spotify hoặc chọn nhạc không lời bên dưới.';
    previewMusicBtn.disabled = true;
    previewMusicBtn.textContent = '▶️ Nghe thử';
    return;
  }

  const isPlaying = window.DiaryAudio && window.DiaryAudio.getActivePlayerId() === 'composer-preview';
  const canInlinePlay = m.type === 'preset' || m.type === 'url' || m.type === 'upload';
  previewMusicBtn.disabled = !canInlinePlay;
  previewMusicBtn.textContent = isPlaying ? '⏹️ Dừng nghe' : '▶️ Nghe thử';

  const artHtml = m.artwork
    ? `<img class="music-cover-art ${isPlaying ? 'spinning' : ''}" src="${escapeHtml(m.artwork)}" alt="Bìa nhạc" />`
    : `<span style="font-size:1.4rem;">🎵</span>`;
  const subText =
    m.artist ? escapeHtml(m.artist) :
    m.type === 'youtube' ? 'YouTube (phát trực tiếp trong bài)' :
    m.type === 'spotify' ? 'Spotify (phát trực tiếp trong bài)' :
    m.type === 'preset' ? 'Nhạc nền không lời có sẵn' :
    'Nhạc trực tuyến';

  musicSelectedLabel.innerHTML = `
    <div class="music-selected-card">
      ${artHtml}
      <div class="music-meta">
        <div class="music-title">${escapeHtml(m.label || 'Nhạc đã chọn')}</div>
        <div class="music-sub">${subText}</div>
      </div>
      <button type="button" class="mini-action-btn" id="clearSelectedMusicBtn">✕ Bỏ</button>
    </div>
  `;
  const clearBtn = document.getElementById('clearSelectedMusicBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.selectedMusic = { type: 'none' };
      musicUrlInput.value = '';
      if (window.DiaryAudio && window.DiaryAudio.getActivePlayerId() === 'composer-preview') {
        window.DiaryAudio.stopMusic();
      }
      renderMusicControls();
      renderMusicSearchResults();
      renderComposerTagsStrip();
    });
  }
}

function renderMusicSearchResults() {
  if (!musicSearchResults) return;
  if (musicSearchItems.length === 0) {
    musicSearchResults.classList.add('hidden');
    musicSearchResults.innerHTML = '';
    return;
  }
  musicSearchResults.classList.remove('hidden');
  const activeId = window.DiaryAudio ? window.DiaryAudio.getActivePlayerId() : null;
  musicSearchResults.innerHTML = musicSearchItems
    .map((item, idx) => {
      const pid = `search-${idx}`;
      const isPlaying = activeId === pid;
      const isPicked = state.selectedMusic && state.selectedMusic.url === item.previewUrl;
      return `
      <div class="music-result-item ${isPicked ? 'selected' : ''}">
        <img class="music-cover-art ${isPlaying ? 'spinning' : ''}" src="${escapeHtml(item.artworkUrl)}" alt="" loading="lazy" />
        <div class="music-meta">
          <div class="music-title">${escapeHtml(item.trackName)}</div>
          <div class="music-sub">${escapeHtml(item.artistName)}${item.collectionName ? ` · ${escapeHtml(item.collectionName)}` : ''}</div>
        </div>
        <div class="music-result-actions">
          <button type="button" class="mini-action-btn" data-preview-search="${idx}">${isPlaying ? '⏸' : '▶'}</button>
          <button type="button" class="mini-action-btn" data-pick-search="${idx}" style="${isPicked ? 'background:var(--accent);color:#fff;border-color:var(--accent);' : ''}">${isPicked ? '✓ Đã gắn' : 'Gắn'}</button>
        </div>
      </div>
    `;
    })
    .join('');
}

function parseMusicLink(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!/^https?:\/\/.+/i.test(url)) return null;

  // YouTube (watch, youtu.be, shorts, music.youtube.com)
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch && ytMatch[1]) {
    const vid = ytMatch[1];
    return {
      type: 'youtube',
      videoId: vid,
      embedUrl: `https://www.youtube.com/embed/${vid}?autoplay=1`,
      url,
      label: '🎬 Bài hát từ YouTube',
      artist: 'Nhấn Phát để nghe trực tiếp trong nhật ký',
    };
  }

  // Spotify (track / album / playlist)
  const spMatch = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist)\/([a-zA-Z0-9]+)/i);
  if (spMatch && spMatch[1] && spMatch[2]) {
    const kind = spMatch[1].toLowerCase();
    const id = spMatch[2];
    return {
      type: 'spotify',
      embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`,
      url,
      label: '🎧 Nhạc từ Spotify',
      artist: 'Nhấn Phát để mở trình phát Spotify',
    };
  }

  if (/\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(url)) {
    return { type: 'url', url, label: '🎵 Nhạc từ đường dẫn trực tiếp', artist: url.split('/').pop().split('?')[0].slice(0, 40) };
  }

  return { type: 'external', url, label: '🔗 Liên kết nhạc đính kèm' };
}

// Gọi iTunes bằng fetch; nếu bị chặn (CORS, WebView) thì thử lại bằng JSONP
function itunesSearch(url) {
  return fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    })
    .catch(() => new Promise((resolve, reject) => {
      const name = `itunesCb${Date.now()}`;
      const script = document.createElement('script');
      const done = () => { clearTimeout(timer); delete window[name]; script.remove(); };
      const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, 10000);
      window[name] = (data) => { done(); resolve(data); };
      script.onerror = () => { done(); reject(new Error('network')); };
      script.src = `${url}&callback=${name}`;
      document.head.append(script);
    }));
}

async function searchOnlineSongs(query) {
  const q = String(query || '').trim();
  if (!q) {
    showToast('Nhập tên bài hát hoặc ca sĩ để tìm nhé.');
    return;
  }
  musicSearchBtn.disabled = true;
  musicSearchBtn.textContent = 'Đang tìm...';
  try {
    let data = await itunesSearch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=8&country=VN`);
    let results = (data.results || []).filter((r) => r && r.previewUrl);

    if (results.length === 0) {
      data = await itunesSearch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=8`);
      results = (data.results || []).filter((r) => r && r.previewUrl);
    }

    musicSearchItems = results.map((r) => ({
      trackName: r.trackName || 'Không rõ tên',
      artistName: r.artistName || '',
      collectionName: r.collectionName || '',
      previewUrl: r.previewUrl,
      artworkUrl: (r.artworkUrl100 || '').replace('http://', 'https://'),
    }));

    if (musicSearchItems.length === 0) {
      musicSearchResults.classList.remove('hidden');
      musicSearchResults.innerHTML = '<div class="muted small" style="padding:8px;">Không tìm thấy bài phù hợp. Bạn có thể dán thẳng link YouTube hoặc Spotify ở ô bên dưới nhé!</div>';
    } else {
      renderMusicSearchResults();
    }
  } catch {
    showToast('Không tìm được nhạc trực tuyến. Kiểm tra kết nối mạng nhé.');
  } finally {
    musicSearchBtn.disabled = false;
    musicSearchBtn.textContent = '🔎 Tìm nhạc';
  }
}

function applyComposerStylePreview() {
  const { font, align, accent } = state.postStyle;
  const fontClass = `font-${font || 'lora'}`;
  entryTitle.className = `composer-title-input ${fontClass} ${align === 'center' ? 'align-center' : ''}`;
  entryContent.className = `composer-textarea ${fontClass} ${align === 'center' ? 'align-center' : ''}`;
  entryTitle.style.color = accent || '';

  stylePaperSelect.value = state.postStyle.paper || 'default';
  styleFontSelect.value = state.postStyle.font || 'lora';
  customPostPanel.querySelectorAll('[data-align]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.align === (state.postStyle.align || 'left'));
  });
  postAccentPicker.querySelectorAll('.color-swatch').forEach((btn) => {
    btn.classList.toggle('active', (btn.dataset.postColor || '') === (state.postStyle.accent || ''));
  });
  renderComposerTagsStrip();
}

function renderImagePreviews() {
  if (state.uploadedImages.length === 0) {
    imagePreviewGrid.classList.add('hidden');
    imagePreviewGrid.innerHTML = '';
    return;
  }
  imagePreviewGrid.classList.remove('hidden');
  imagePreviewGrid.innerHTML = state.uploadedImages
    .map(
      (url, idx) => `
    <div class="preview-item">
      <img src="${escapeHtml(url)}" alt="Ảnh đính kèm ${idx + 1}" />
      <button type="button" class="preview-remove" data-remove-img="${idx}" title="Bỏ ảnh này">✕</button>
    </div>
  `
    )
    .join('');
}

function renderPresence() {
  const myId = state.user ? state.user.id : '';
  const uniqueUsers = new Map();
  for (const item of state.presence) {
    uniqueUsers.set(item.userId || item.name, item);
  }
  const list = Array.from(uniqueUsers.values());
  const others = list.filter((u) => u.userId !== myId);

  const pills = list.map((u) => {
    const isMe = u.userId === myId;
    const label = isMe ? `${u.name} (Bạn)` : u.name;
    return `
      <span class="presence-pill ${u.isWriting ? 'writing' : ''}">
        ${u.avatarUrl
          ? `<img class="presence-avatar" src="${escapeHtml(u.avatarUrl)}" alt="" />`
          : `<span class="presence-dot" style="background:${escapeHtml(u.color || '#2f9e62')}"></span>`}
        ${escapeHtml(label)}${u.isWriting ? ' ✍️' : ''}
      </span>
    `;
  });

  if (others.length === 0) {
    pills.push('<span class="muted small">Đang chờ người kia mở app...</span>');
  }
  presenceBar.innerHTML = pills.join('');
}

function renderLivePeers() {
  const activeDrafts = Array.from(state.peerDrafts.values()).filter((d) => d.isWriting);
  if (activeDrafts.length === 0) {
    livePeerContainer.classList.add('hidden');
    livePeerContainer.innerHTML = '';
    return;
  }

  livePeerContainer.classList.remove('hidden');
  livePeerContainer.innerHTML = activeDrafts
    .map((d) => {
      const moodHtml = d.mood
        ? `<span class="mood-badge">${escapeHtml(d.mood.emoji)} ${escapeHtml(d.mood.label)}</span>`
        : '';
      const hasContent = d.livePreviewEnabled && (d.title || d.content);
      return `
      <div class="live-peer-card">
        <div class="live-peer-header">
          <div class="live-badge">
            <span class="pulse-dot" style="background:${escapeHtml(d.color || '#c06c5b')}"></span>
            <span>✍️ ${escapeHtml(d.name)} đang viết nhật ký<span class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></span>...</span>
          </div>
          ${moodHtml}
        </div>
        ${
          hasContent
            ? `<div class="live-draft-box">
                ${d.title ? `<div class="live-draft-title">${escapeHtml(d.title)}</div>` : ''}
                ${d.content ? `<div class="live-draft-content">${escapeHtml(d.content)}</div>` : ''}
              </div>`
            : `<div class="muted small">Đang soạn trang nhật ký mới (bản nháp trực tiếp đang ẩn)...</div>`
        }
      </div>
    `;
    })
    .join('');
}

function getFilteredEntries() {
  const q = state.search.trim().toLowerCase();
  return state.entries.filter((e) => {
    const mine = isMyEntry(e);
    if (state.authorFilter === 'mine' && !mine) return false;
    if (state.authorFilter === 'others' && mine) return false;
    if (state.moodFilter !== 'all' && (!e.mood || e.mood.key !== state.moodFilter)) return false;
    if (state.weatherFilter !== 'all' && (!e.weather || e.weather.key !== state.weatherFilter)) return false;

    if (q) {
      const haystack = [
        e.title,
        e.content,
        e.authorName,
        e.location,
        e.weather ? `${e.weather.label} ${e.weather.temp || ''}` : '',
        ...(e.comments || []).map((c) => `${c.authorName} ${c.text}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function renderMusicPlayerHtml(entry) {
  if (!entry.music || !entry.music.type || entry.music.type === 'none') return '';
  const m = entry.music;
  const playerId = `entry-${entry.id}`;
  const isPlaying = window.DiaryAudio && window.DiaryAudio.getActivePlayerId() === playerId;

  if ((m.type === 'youtube' || m.type === 'spotify') && m.embedUrl) {
    const isExpanded = expandedEmbedIds.has(entry.id);
    const cls = m.type === 'youtube' ? 'youtube' : 'spotify';
    return `
      <div class="entry-music-block">
        <div class="entry-music-player">
          <button type="button" class="music-play-btn ${isExpanded ? 'playing' : ''}" data-toggle-embed="${escapeHtml(entry.id)}" title="${isExpanded ? 'Thu gọn trình phát' : 'Phát trực tiếp trong bài'}">
            ${isExpanded ? '✕' : '▶'}
          </button>
          <div class="music-meta">
            <div class="music-title">${escapeHtml(m.label || (m.type === 'youtube' ? '🎬 Nhạc YouTube' : '🎧 Nhạc Spotify'))}</div>
            <div class="music-sub">${isExpanded ? 'Đang mở trình phát trực tuyến' : 'Nhấn để phát ngay trong trang nhật ký'}</div>
          </div>
          <button type="button" class="mini-action-btn" data-open-music-url="${escapeHtml(m.url)}">Mở ↗</button>
        </div>
        ${
          isExpanded
            ? `<div class="music-embed-wrap ${cls}">
                <iframe
                  src="${escapeHtml(m.embedUrl)}"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  allowfullscreen
                ></iframe>
              </div>`
            : ''
        }
      </div>
    `;
  }

  if (m.type === 'external' && m.url) {
    return `
      <div class="entry-music-player">
        <span style="font-size:1.1rem;">🎵</span>
        <div class="music-meta">
          <div class="music-title">${escapeHtml(m.label || 'Liên kết nhạc đính kèm')}</div>
          <div class="music-sub">${escapeHtml(m.url)}</div>
        </div>
        <button type="button" class="mini-action-btn" data-open-music-url="${escapeHtml(m.url)}">Mở nhạc ↗</button>
      </div>
    `;
  }

  const artHtml = m.artwork
    ? `<img class="music-cover-art ${isPlaying ? 'spinning' : ''}" src="${escapeHtml(m.artwork)}" alt="" loading="lazy" />`
    : '';
  const subText = m.artist
    ? `${escapeHtml(m.artist)}${isPlaying ? ' · Đang phát...' : ''}`
    : isPlaying
      ? 'Đang phát...'
      : 'Nhấn để vừa đọc vừa nghe nhạc';

  return `
    <div class="entry-music-player">
      <button type="button" class="music-play-btn ${isPlaying ? 'playing' : ''}" data-play-music="${escapeHtml(entry.id)}" title="${isPlaying ? 'Dừng nhạc' : 'Phát nhạc nền'}">
        ${isPlaying ? '⏸' : '▶'}
      </button>
      ${artHtml}
      <div class="music-meta">
        <div class="music-title">${escapeHtml(m.label || 'Nhạc nền nhật ký')}</div>
        <div class="music-sub">${subText}</div>
      </div>
    </div>
  `;
}

function renderTimeline() {
  try { renderHomeHero(); } catch (_) {}

  const filtered = getFilteredEntries();
  if (filtered.length === 0) {
    timeline.innerHTML = `
      <div class="card empty-state">
        <div class="empty-emoji">📓</div>
        <p><strong>Chưa có trang nhật ký nào phù hợp.</strong></p>
        <p class="small">Hãy viết trang nhật ký đầu tiên để gửi lời nhắn từ phương xa nhé!</p>
      </div>
    `;
    return;
  }

  let currentDay = '';
  const blocks = [];

  for (const entry of filtered) {
    const dayKey = formatDayKey(entry.createdAt);
    if (dayKey !== currentDay) {
      currentDay = dayKey;
      blocks.push(`<div class="date-divider">${escapeHtml(formatDateHeading(entry.createdAt))}</div>`);
    }

    const mine = isMyEntry(entry);
    const mood = entry.mood || MOODS[0];
    const imgs = entry.images || [];
    const reactions = entry.reactions || {};
    const comments = entry.comments || [];
    const ps = entry.postStyle || DEFAULT_POST_STYLE;
    const paperClass = ps.paper && ps.paper !== 'default' ? `paper-${ps.paper}` : '';
    const alignClass = ps.align === 'center' ? 'align-center' : '';
    const fontClass = `font-${ps.font || 'lora'}`;
    const cardBorderStyle = ps.accent && ps.paper === 'minimal' ? `border-left-color:${escapeHtml(ps.accent)};` : '';
    const titleColorStyle = ps.accent ? `style="color:${escapeHtml(ps.accent)}"` : '';

    const weatherHtml = entry.weather
      ? `<span class="weather-badge">${escapeHtml(entry.weather.emoji)} ${escapeHtml(entry.weather.label)}${entry.weather.temp ? ` · ${escapeHtml(entry.weather.temp)}` : ''}</span>`
      : '';
    const locationHtml = entry.location
      ? `<span class="location-badge">📍 ${escapeHtml(entry.location)}</span>`
      : '';

    const reactionHtml = REACTION_EMOJIS.map((emoji) => {
      const users = Array.isArray(reactions[emoji]) ? reactions[emoji] : [];
      const active = users.includes(state.profile.name);
      const countText = users.length > 0 ? ` <span>${users.length}</span>` : '';
      const title = users.length > 0 ? users.join(', ') : 'Thả cảm xúc';
      return `
        <button
          type="button"
          class="reaction-btn ${active ? 'active' : ''}"
          data-react-entry="${escapeHtml(entry.id)}"
          data-emoji="${emoji}"
          title="${escapeHtml(title)}"
        >${emoji}${countText}</button>
      `;
    }).join('');

    const commentsHtml = comments
      .map(
        (c) => `
      <div class="comment-item">
        <div class="comment-main">
          ${avatarHtml(c.authorName, c.authorColor || '#4f7a65', avatarUrlFor(c.authorId, c.authorName))}
          <div>
            <div>
              <span class="comment-author">${escapeHtml(c.authorName)}</span>
              <span class="comment-time">${formatTime(c.createdAt)}</span>
            </div>
            <div class="comment-text">${escapeHtml(c.text)}</div>
          </div>
        </div>
        ${
          (c.authorId && state.user && c.authorId === state.user.id) ||
          (!c.authorId && c.authorName === state.profile.name)
            ? `<button type="button" class="text-btn" data-del-comment="${escapeHtml(c.id)}" data-entry="${escapeHtml(entry.id)}" title="Xóa bình luận">✕</button>`
            : ''
        }
      </div>
    `
      )
      .join('');

    blocks.push(`
      <article class="card entry-card ${paperClass} ${alignClass}" style="${cardBorderStyle}" data-entry-id="${escapeHtml(entry.id)}">
        <div class="entry-header">
          <div class="entry-author">
            ${avatarHtml(entry.authorName, entry.authorColor || '#c06c5b', avatarUrlFor(entry.authorId, entry.authorName))}
            <div>
              <div class="author-name">${escapeHtml(entry.authorName)}</div>
              <div class="entry-meta">
                <span>${formatTime(entry.createdAt)}</span>
                ${entry.updatedAt ? '<span>· (đã sửa)</span>' : ''}
                ${weatherHtml}
                ${locationHtml}
              </div>
            </div>
          </div>
          <div class="entry-header-right">
            <span class="mood-badge">${escapeHtml(mood.emoji)} ${escapeHtml(mood.label)}</span>
            ${
              mine
                ? `<div class="entry-actions">
                    <button type="button" class="text-btn" data-edit-entry="${escapeHtml(entry.id)}" title="Sửa bài">Sửa</button>
                    <button type="button" class="text-btn" data-del-entry="${escapeHtml(entry.id)}" title="Xóa bài">Xóa</button>
                  </div>`
                : ''
            }
          </div>
        </div>

        ${entry.title ? `<h3 class="entry-title ${fontClass}" ${titleColorStyle}>${escapeHtml(entry.title)}</h3>` : ''}
        ${window.DiaryForms?.head(entry) || ''}
        <div class="entry-body ${fontClass}">${escapeHtml(entry.content)}</div>
        ${window.DiaryForms?.tail(entry) || ''}

        ${renderMusicPlayerHtml(entry)}

        ${
          imgs.length > 0 && entry.postStyle?.kind !== 'scrap'
            ? `<div class="entry-images ${imgs.length === 1 ? 'single' : ''}">
                ${imgs.map((url) => `<img src="${escapeHtml(url)}" alt="Ảnh nhật ký" loading="lazy" data-zoom-src="${escapeHtml(url)}" />`).join('')}
              </div>`
            : ''
        }

        <div class="reactions-bar">${reactionHtml}</div>

        <div class="comments-section">
          <div class="comments-list">${commentsHtml}</div>
          <form class="comment-form" data-comment-form="${escapeHtml(entry.id)}">
            <input type="text" maxlength="1000" placeholder="Viết hồi âm cho trang nhật ký này..." required />
            <button type="submit" class="primary-btn">Gửi</button>
          </form>
        </div>
      </article>
    `);
  }

  timeline.innerHTML = blocks.join('');
}

function trackPresenceState() {
  if (!channel || !state.user) return;
  channel.track({
    userId: state.user.id,
    name: state.profile.name,
    color: state.profile.color,
    avatarUrl: state.profile.avatarUrl || '',
    isWriting: Boolean(state.isWriting),
    updatedAt: Date.now(),
  }).catch(() => {});
}

function emitTypingState(forceOff = false) {
  const hasAnyText = Boolean(entryTitle.value.trim() || entryContent.value.trim());
  const isWriting = !forceOff && hasAnyText && !state.editingId;
  state.isWriting = isWriting;
  trackPresenceState();
  if (!channel || !state.user) return;
  channel.send({
    type: 'broadcast',
    event: 'typing',
    payload: {
      userId: state.user.id,
      name: state.profile.name,
      color: state.profile.color,
      isWriting,
      livePreviewEnabled: livePreviewToggle.checked,
      title: String(entryTitle.value || '').slice(0, 140),
      content: String(entryContent.value || '').slice(0, 8000),
      mood: state.selectedMood,
      location: String(entryLocation.value || '').slice(0, 100),
      updatedAt: Date.now(),
    },
  }).catch(() => {});
}

function scheduleTypingEmit() {
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => emitTypingState(false), 180);
}

function resetComposer() {
  window.DiaryForms?.load({});
  if (window.DiaryAudio && window.DiaryAudio.getActivePlayerId() === 'composer-preview') {
    window.DiaryAudio.stopMusic();
  }
  state.editingId = null;
  state.uploadedImages = [];
  state.selectedWeather = null;
  state.selectedTemp = '';
  state.selectedMusic = { type: 'none' };
  state.postStyle = { ...DEFAULT_POST_STYLE };
  entryTitle.value = '';
  entryTemp.value = '';
  entryLocation.value = '';
  entryContent.value = '';
  musicUrlInput.value = '';
  musicSearchInput.value = '';
  musicSearchItems = [];
  state.selectedMood = MOODS[0];
  composerTitleHeading.textContent = 'Viết trang nhật ký hôm nay';
  submitEntryBtn.textContent = 'Đăng trang nhật ký ✨';
  cancelEditBtn.classList.add('hidden');
  renderMoodControls();
  renderWeatherControls();
  renderMusicControls();
  renderMusicSearchResults();
  applyComposerStylePreview();
  renderComposerTagsStrip();
  renderImagePreviews();
  setComposerDrawer(null);
  emitTypingState(true);
}

// Weather & Location auto-detect: tries GPS first, automatically falls back to IP geolocation on PC/indoor
function mapWmoCodeToWeather(code) {
  if (code === 0) return WEATHERS.find((w) => w.key === 'sunny');
  if (code === 1 || code === 2 || code === 3) return WEATHERS.find((w) => w.key === 'partly');
  if (code === 45 || code === 48) return WEATHERS.find((w) => w.key === 'foggy');
  if (code >= 51 && code <= 57) return WEATHERS.find((w) => w.key === 'drizzle');
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return WEATHERS.find((w) => w.key === 'rainy');
  if (code >= 95) return WEATHERS.find((w) => w.key === 'storm');
  return WEATHERS.find((w) => w.key === 'windy');
}

function tryBrowserGps() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('no-gps'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        source: 'gps',
      }),
      (err) => reject(err || new Error('gps-failed')),
      { enableHighAccuracy: false, timeout: 6500, maximumAge: 300000 }
    );
  });
}

async function tryIpGeolocation() {
  // Primary: ipwho.is (CORS *, JSON)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('https://ipwho.is/?fields=success,latitude,longitude,city,region,country', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.latitude && data.longitude) {
        return {
          lat: Number(data.latitude),
          lon: Number(data.longitude),
          city: data.city || '',
          region: data.region || '',
          source: 'ip',
        };
      }
    }
  } catch {
    // try fallback
  }

  // Fallback: get.geojs.io (CORS *, JSON)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: controller.signal });
  clearTimeout(timer);
  if (!res.ok) throw new Error('Không lấy được vị trí qua mạng.');
  const data = await res.json();
  if (!data || !data.latitude || !data.longitude) {
    throw new Error('Không xác định được tọa độ hiện tại.');
  }
  return {
    lat: Number(data.latitude),
    lon: Number(data.longitude),
    city: data.city || '',
    region: data.region || '',
    source: 'ip',
  };
}

async function getSmartLocation() {
  // On Electron PC without Google Geo API key, GPS hangs/fails — go straight to IP lookup quickly
  if (!isDesktopApp()) {
    try {
      return await tryBrowserGps();
    } catch {
      // fall through cleanly to IP lookup
    }
  }
  return tryIpGeolocation();
}

async function reverseGeocodeVietnamese(lat, lon) {
  // Primary: BigDataCloud (free, CORS *, Vietnamese, never blocked in WebView/Electron)
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=vi`
    );
    if (res.ok) {
      const data = await res.json();
      const parts = [];
      const city = String(data.city || '').trim();
      const sub = String(data.principalSubdivision || '').trim();
      if (city) parts.push(city);
      if (sub && sub.toLowerCase() !== city.toLowerCase()) parts.push(sub);
      if (parts.length > 0) return parts.join(', ').slice(0, 100);
      if (data.locality) return String(data.locality).slice(0, 100);
    }
  } catch {
    // fallback to nominatim
  }

  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=vi`
  );
  if (!res.ok) return '';
  const data = await res.json();
  const addr = data && data.address ? data.address : {};
  const parts = [
    addr.suburb || addr.neighbourhood || addr.quarter || addr.road,
    addr.city_district || addr.town || addr.city || addr.state,
  ].filter(Boolean);
  return parts.join(', ').slice(0, 100) || String(data.display_name || '').slice(0, 100);
}

autoWeatherBtn.addEventListener('click', async () => {
  autoWeatherBtn.disabled = true;
  autoWeatherBtn.textContent = 'Đang lấy...';
  try {
    const loc = await getSmartLocation();
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,weather_code`
    );
    if (!res.ok) throw new Error('Không lấy được dữ liệu thời tiết.');
    const data = await res.json();
    const cur = data && data.current;
    if (cur) {
      const w = mapWmoCodeToWeather(Number(cur.weather_code));
      const tempText = cur.temperature_2m !== undefined ? `${Math.round(Number(cur.temperature_2m))}°C` : '';
      state.selectedWeather = { ...w, temp: tempText };
      state.selectedTemp = tempText;
      entryTemp.value = tempText;
      renderWeatherControls();
      renderComposerTagsStrip();
      showToast(`Đã cập nhật: ${w.emoji} ${w.label} ${tempText}${loc.source === 'ip' ? ' (theo khu vực mạng)' : ''}`);
    }
  } catch (err) {
    showToast(err.message || 'Không tự lấy được thời tiết. Bạn có thể chọn thủ công nhé.');
  } finally {
    autoWeatherBtn.disabled = false;
    autoWeatherBtn.textContent = 'Auto thời tiết';
  }
});

autoLocationBtn.addEventListener('click', async () => {
  autoLocationBtn.disabled = true;
  autoLocationBtn.textContent = 'Đang tìm...';
  try {
    const loc = await getSmartLocation();
    let label = await reverseGeocodeVietnamese(loc.lat, loc.lon);
    if (!label && (loc.city || loc.region)) {
      label = [loc.city, loc.region].filter(Boolean).join(', ').slice(0, 100);
    }
    if (!label) throw new Error('Không xác định được tên khu vực.');
    entryLocation.value = label;
    renderComposerTagsStrip();
    showToast(
      loc.source === 'gps'
        ? `📍 Đã lấy vị trí chính xác: ${label}`
        : `📍 Đã ước tính khu vực qua mạng: ${label}`
    );
  } catch (err) {
    showToast(err.message || 'Không lấy được vị trí. Bạn vẫn có thể chọn nhanh bên dưới.');
  } finally {
    autoLocationBtn.disabled = false;
    autoLocationBtn.textContent = 'Lấy vị trí hiện tại';
  }
});

// Upload helper (images & audio)
async function uploadMediaBlob(blobOrFile, folder, defaultExt, mimeType) {
  const bucket = CFG.storageBucket || 'diary-images';
  const extMatch = (blobOrFile.name || '').toLowerCase().match(/\.([a-z0-9]{2,5})$/);
  const ext = extMatch ? extMatch[1] : defaultExt;
  const objectPath = folder ? `${folder}/${makeId()}.${ext}` : `${makeId()}.${ext}`;
  const { error } = await sb.storage
    .from(bucket)
    .upload(objectPath, blobOrFile, {
      contentType: mimeType || blobOrFile.type || 'application/octet-stream',
      upsert: false,
    });
  if (error) throw new Error(error.message);
  const { data } = sb.storage.from(bucket).getPublicUrl(objectPath);
  return data.publicUrl;
}

// Live Camera Modal
function stopCameraStream() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
}

async function startCameraStream() {
  stopCameraStream();
  setBoxMessage(cameraErrorBox, '');
  capturedBlob = null;
  cameraPreviewImg.classList.add('hidden');
  cameraVideo.classList.remove('hidden');
  capturePhotoBtn.classList.remove('hidden');
  switchCameraBtn.classList.remove('hidden');
  retakePhotoBtn.classList.add('hidden');
  usePhotoBtn.classList.add('hidden');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setBoxMessage(cameraErrorBox, 'Thiết bị không hỗ trợ mở camera trực tiếp. Bạn bấm "📱 Camera hệ thống" ở dưới nhé!');
    capturePhotoBtn.classList.add('hidden');
    switchCameraBtn.classList.add('hidden');
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: cameraFacingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    cameraVideo.srcObject = cameraStream;
  } catch {
    setBoxMessage(
      cameraErrorBox,
      'Chưa mở được camera (hãy cấp quyền Camera hoặc bấm "📱 Camera hệ thống" bên dưới).'
    );
    capturePhotoBtn.classList.add('hidden');
    switchCameraBtn.classList.add('hidden');
  }
}

function closeCameraModal() {
  stopCameraStream();
  capturedBlob = null;
  cameraModal.classList.add('hidden');
}

openCameraBtn.addEventListener('click', () => {
  if (state.uploadedImages.length >= 6) {
    showToast('Mỗi trang nhật ký đính kèm tối đa 6 ảnh.');
    return;
  }
  cameraModal.classList.remove('hidden');
  startCameraStream();
});

closeCameraModalBtn.addEventListener('click', closeCameraModal);
cameraModal.addEventListener('click', (e) => {
  if (e.target === cameraModal) closeCameraModal();
});

switchCameraBtn.addEventListener('click', () => {
  cameraFacingMode = cameraFacingMode === 'environment' ? 'user' : 'environment';
  startCameraStream();
});

capturePhotoBtn.addEventListener('click', () => {
  if (!cameraStream || !cameraVideo.videoWidth) return;
  cameraCanvas.width = cameraVideo.videoWidth;
  cameraCanvas.height = cameraVideo.videoHeight;
  const ctx = cameraCanvas.getContext('2d');
  ctx.drawImage(cameraVideo, 0, 0);
  if (window.DiaryAudio) window.DiaryAudio.playShutter();
  cameraCanvas.toBlob(
    (blob) => {
      if (!blob) return;
      capturedBlob = blob;
      cameraPreviewImg.src = URL.createObjectURL(blob);
      cameraVideo.classList.add('hidden');
      cameraPreviewImg.classList.remove('hidden');
      capturePhotoBtn.classList.add('hidden');
      switchCameraBtn.classList.add('hidden');
      retakePhotoBtn.classList.remove('hidden');
      usePhotoBtn.classList.remove('hidden');
    },
    'image/jpeg',
    0.88
  );
});

retakePhotoBtn.addEventListener('click', startCameraStream);

usePhotoBtn.addEventListener('click', async () => {
  if (!capturedBlob) return;
  usePhotoBtn.disabled = true;
  usePhotoBtn.textContent = 'Đang tải ảnh...';
  try {
    const url = await uploadMediaBlob(capturedBlob, '', 'jpg', 'image/jpeg');
    state.uploadedImages.push(url);
    renderImagePreviews();
    closeCameraModal();
    showToast('Đã đính kèm ảnh vừa chụp!');
  } catch (err) {
    setBoxMessage(cameraErrorBox, `Tải ảnh thất bại: ${err.message}`);
  } finally {
    usePhotoBtn.disabled = false;
    usePhotoBtn.textContent = '✓ Dùng ảnh này';
  }
});

nativeCameraBtn.addEventListener('click', () => {
  closeCameraModal();
  cameraFallbackInput.click();
});

cameraFallbackInput.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  submitEntryBtn.disabled = true;
  try {
    const url = await uploadMediaBlob(file, '', 'jpg', file.type || 'image/jpeg');
    state.uploadedImages.push(url);
    renderImagePreviews();
    showToast('Đã đính kèm ảnh vừa chụp!');
  } catch (err) {
    showToast(`Tải ảnh thất bại: ${err.message}`);
  } finally {
    submitEntryBtn.disabled = false;
    cameraFallbackInput.value = '';
  }
});

// Paper writing SFX binding
function bindPaperWritingSound(el) {
  let lastKeydownSoundAt = 0;

  // Bàn phím máy tính: phát theo phím bấm.
  el.addEventListener('keydown', (e) => {
    if (!state.paperSoundEnabled || !window.DiaryAudio) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Bàn phím ảo trên điện thoại báo phím là "Unidentified"; để sự kiện input bên dưới xử lý cho chính xác.
    if (e.key === 'Unidentified' || e.keyCode === 229) return;
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(e.key)) {
      return;
    }
    const kind =
      e.key === 'Enter' ? 'enter' :
      e.key === 'Backspace' || e.key === 'Delete' ? 'backspace' :
      e.key === ' ' ? 'space' : 'char';
    lastKeydownSoundAt = Date.now();
    window.DiaryAudio.playPaperKeystroke(kind);
  });

  // Bàn phím ảo (điện thoại, gõ Telex/VNI): phát theo nội dung vừa gõ vào ô.
  el.addEventListener('input', (e) => {
    if (!state.paperSoundEnabled || !window.DiaryAudio) return;
    if (Date.now() - lastKeydownSoundAt < 150) return;
    const type = e.inputType || '';
    if (type === 'historyUndo' || type === 'historyRedo' || type === 'insertFromPaste' || type === 'insertFromDrop') return;
    const kind =
      type.startsWith('delete') ? 'backspace' :
      type === 'insertLineBreak' || type === 'insertParagraph' ? 'enter' :
      e.data === ' ' ? 'space' : 'char';
    window.DiaryAudio.playPaperKeystroke(kind);
  });
}

bindPaperWritingSound(entryTitle);
bindPaperWritingSound(entryContent);

// Sync music player state changes into UI
if (window.DiaryAudio) {
  window.DiaryAudio.onStateChange(() => {
    renderMusicControls();
    renderMusicSearchResults();
    renderTimeline();
  });
}

// Android foreground session sync
async function syncAndroidSession(session) {
  const bridge = getAndroidBridge();
  if (!bridge) return;
  try {
    if (!session) {
      await bridge.clearSession();
      return;
    }
    await bridge.saveSession({
      supabaseUrl: CFG.supabaseUrl,
      publishableKey: CFG.supabasePublishableKey,
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      userId: session.user.id,
      userName: state.profile.name,
    });
  } catch (err) {
    console.warn('Android bridge sync warning:', err);
  }
}

async function loadEntriesFromCloud() {
  const { data, error } = await sb
    .from('diary_entries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    showToast(`Không tải được nhật ký: ${error.message}`);
    return false;
  }
  state.entries = (data || []).map(rowToEntry);
  state.lastCommentCountById.clear();
  for (const e of state.entries) {
    state.lastCommentCountById.set(e.id, (e.comments || []).length);
  }
  renderTimeline();
  return true;
}

function teardownRealtime() {
  if (window.DiaryAudio) window.DiaryAudio.stopMusic(true);
  if (channel) {
    sb.removeChannel(channel);
    channel = null;
  }
  state.presence = [];
  state.peerDrafts.clear();
}

function setupRealtime() {
  teardownRealtime();
  if (!state.session) return;

  sb.realtime.setAuth(state.session.access_token);

  channel = sb.channel(CFG.realtimeChannel || 'diary:shared', {
    config: {
      private: true,
      presence: { key: state.user.id },
      broadcast: { self: false },
    },
  });

  channel
    .on('presence', { event: 'sync' }, () => {
      const presenceState = channel.presenceState();
      const next = [];
      for (const key of Object.keys(presenceState)) {
        const metas = presenceState[key] || [];
        if (metas.length > 0) next.push(metas[metas.length - 1]);
      }
      state.presence = next;
      let avatarChanged = false;
      for (const u of next) {
        if (!u.userId || (state.user && u.userId === state.user.id)) continue;
        if (u.avatarUrl && state.memberAvatars.get(u.userId) !== u.avatarUrl) {
          state.memberAvatars.set(u.userId, u.avatarUrl);
          avatarChanged = true;
        }
      }
      renderPresence();
      if (avatarChanged) renderTimeline();
    })
    .on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (!payload || !payload.userId || (state.user && payload.userId === state.user.id)) return;
      if (payload.isWriting) state.peerDrafts.set(payload.userId, payload);
      else state.peerDrafts.delete(payload.userId);
      renderLivePeers();
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'diary_entries' }, (payload) => {
      const entry = rowToEntry(payload.new);
      if (!entry) return;
      const exists = state.entries.some((e) => e.id === entry.id);
      if (!exists) {
        state.entries.unshift(entry);
        state.entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
      state.lastCommentCountById.set(entry.id, (entry.comments || []).length);
      renderTimeline();
      if (!isMyEntry(entry) && !exists) {
        const snippet = entry.title ? `${entry.title}: ${entry.content}` : entry.content;
        notifyUser(`📖 ${entry.authorName} vừa viết nhật ký mới`, String(snippet || '').slice(0, 120));
      }
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'diary_entries' }, (payload) => {
      const entry = rowToEntry(payload.new);
      if (!entry) return;
      const prevCount = state.lastCommentCountById.get(entry.id) ?? 0;
      const nextComments = entry.comments || [];
      const idx = state.entries.findIndex((e) => e.id === entry.id);
      if (idx !== -1) state.entries[idx] = entry;
      else {
        state.entries.unshift(entry);
        state.entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
      state.lastCommentCountById.set(entry.id, nextComments.length);
      renderTimeline();

      if (nextComments.length > prevCount) {
        const newest = nextComments[nextComments.length - 1];
        const fromMe =
          (newest.authorId && state.user && newest.authorId === state.user.id) ||
          (!newest.authorId && newest.authorName === state.profile.name);
        if (!fromMe) {
          notifyUser(`💬 ${newest.authorName} vừa hồi âm`, String(newest.text || '').slice(0, 120));
        }
      }
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'diary_entries' }, (payload) => {
      const deletedId = payload.old && payload.old.id;
      if (!deletedId) return;
      state.entries = state.entries.filter((e) => e.id !== deletedId);
      state.lastCommentCountById.delete(deletedId);
      renderTimeline();
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setConnectionUI(true, 'Trực tuyến 24/7 (Supabase)');
        trackPresenceState();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setConnectionUI(false, 'Đang kết nối lại...');
      } else if (status === 'CLOSED') {
        setConnectionUI(false, 'Mất kết nối tạm thời...');
      }
    });
}

async function claimMembership(inviteCode, displayName, color) {
  const { data, error } = await sb.rpc('claim_diary_membership', {
    p_invite_code: String(inviteCode || '').trim().toUpperCase(),
    p_display_name: String(displayName || '').trim().slice(0, 40) || 'Người viết',
    p_color: color || '#C06C5B',
  });
  if (error) return { ok: false, error: mapClaimError(error) };
  return { ok: true, data };
}

function readLocalAvatar(userId) {
  try {
    return localStorage.getItem(`${STORAGE_AVATAR_KEY}_${userId}`) || '';
  } catch {
    return '';
  }
}

function writeLocalAvatar(userId, url) {
  try {
    if (url) localStorage.setItem(`${STORAGE_AVATAR_KEY}_${userId}`, url);
    else localStorage.removeItem(`${STORAGE_AVATAR_KEY}_${userId}`);
  } catch {
    // ignore
  }
}

// Ảnh đại diện nằm ở cột diary_members.avatar_url. Nếu cột chưa được tạo, app vẫn chạy bình thường.
async function loadMemberAvatars() {
  const myId = state.user ? state.user.id : '';
  let mine = '';
  try {
    const { data, error } = await sb.from('diary_members').select('user_id, avatar_url');
    if (!error && Array.isArray(data)) {
      for (const row of data) {
        if (row.avatar_url) state.memberAvatars.set(row.user_id, row.avatar_url);
        else state.memberAvatars.delete(row.user_id);
        if (row.user_id === myId) mine = row.avatar_url || '';
      }
    }
  } catch {
    // ignore
  }
  state.profile.avatarUrl = mine || readLocalAvatar(myId);
}

async function bootAuthenticatedApp(session) {
  if (isBootingApp) return;
  isBootingApp = true;
  try {
    state.session = session;
    state.user = session.user;

    let { data: member, error: memberErr } = await sb
      .from('diary_members')
      .select('user_id, display_name, color, role')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (memberErr) {
      setAuthError(`Không kiểm tra được quyền truy cập: ${memberErr.message}`);
      showView('auth');
      return;
    }

    if (!member) {
      const pending = loadPendingClaim();
      const emailMatch =
        pending &&
        (!pending.email ||
          pending.email.toLowerCase() === String(session.user.email || '').toLowerCase());
      if (emailMatch && pending.inviteCode) {
        const res = await claimMembership(pending.inviteCode, pending.displayName, '#C06C5B');
        if (res.ok) {
          clearPendingClaim();
          const recheck = await sb
            .from('diary_members')
            .select('user_id, display_name, color, role')
            .eq('user_id', session.user.id)
            .maybeSingle();
          member = recheck.data;
        } else {
          clearPendingClaim();
          claimDisplayName.value = pending.displayName || '';
          claimSubtitle.textContent = `Tài khoản ${session.user.email || ''} đã xác thực. Nhập mã ghép đôi để mở sổ nhật ký.`;
          setClaimError(res.error);
          showView('claim');
          return;
        }
      }
    }

    if (!member) {
      const metaName =
        (session.user.user_metadata && (session.user.user_metadata.full_name || session.user.user_metadata.name)) ||
        (session.user.email || '').split('@')[0] ||
        '';
      claimDisplayName.value = claimDisplayName.value || String(metaName).slice(0, 40);
      claimSubtitle.textContent = `Tài khoản ${session.user.email || 'mạng xã hội'} đã đăng nhập. Nhập mã ghép đôi để tham gia sổ nhật ký.`;
      setClaimError('');
      showView('claim');
      return;
    }

    const fallbackName = (session.user.email || 'Người viết').split('@')[0];
    state.profile = {
      name: (member.display_name || fallbackName).trim().slice(0, 40),
      color: member.color || '#C06C5B',
      avatarUrl: '',
    };
    await loadMemberAvatars();

    renderProfileUI();
    renderSoundUI();
    renderMoodControls();
    renderWeatherControls();
    renderLocationPresets();
    renderMusicControls();
    applyComposerStylePreview();
    renderComposerTagsStrip();
    updatePlatformPushUI();
    showView('app');

    await syncAndroidSession(session);
    await loadEntriesFromCloud();
    setupRealtime();
  } finally {
    isBootingApp = false;
  }
}

// OAuth (Google / Facebook / Instagram) handling
window.handleOAuthCallback = async function handleOAuthCallback(callbackUrl) {
  try {
    const parsed = new URL(callbackUrl);
    const errParam = parsed.searchParams.get('error_description') || parsed.searchParams.get('error');
    if (errParam) {
      setAuthError(`Đăng nhập mạng xã hội thất bại: ${decodeURIComponent(errParam)}`);
      showView('auth');
      return;
    }

    const code = parsed.searchParams.get('code');
    if (code) {
      const { data, error } = await sb.auth.exchangeCodeForSession(code);
      if (error) throw error;
      if (data && data.session) {
        await bootAuthenticatedApp(data.session);
        return;
      }
    }

    if (parsed.hash && parsed.hash.includes('access_token=')) {
      const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      if (accessToken && refreshToken) {
        const { data, error } = await sb.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (error) throw error;
        if (data && data.session) {
          await bootAuthenticatedApp(data.session);
          return;
        }
      }
    }
  } catch (err) {
    setAuthError(`Không hoàn tất được đăng nhập: ${err.message || err}`);
    showView('auth');
  }
};

async function startOAuthFlow(providerKey) {
  setAuthError('');
  const providerLabel =
    providerKey === 'google' ? 'Google' :
    providerKey === 'facebook' ? 'Facebook' : 'Instagram';
  const supabaseProvider = providerKey === 'instagram' ? 'custom:instagram' : providerKey;

  // Quick pre-check so we give a clear message instead of opening a broken OAuth tab
  if (providerKey === 'google' || providerKey === 'facebook') {
    try {
      const settingsRes = await fetch(`${CFG.supabaseUrl}/auth/v1/settings`, {
        headers: { apikey: CFG.supabasePublishableKey },
      });
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        if (settings && settings.external && settings.external[providerKey] === false) {
          setAuthError(
            `${providerLabel} chưa được bật trong Supabase Dashboard → Authentication → Providers. Hiện bạn có thể đăng nhập/đăng ký ngay bằng Gmail ở form phía trên!`
          );
          return;
        }
      }
    } catch {
      // ignore pre-check error and let normal OAuth proceed
    }
  }

  let redirectTo = `${window.location.origin}${window.location.pathname}`;
  if (isAndroidNativeApp()) {
    redirectTo = 'com.shareddiary.app://auth-callback';
  } else if (isDesktopApp() && window.desktopApp.getOAuthRedirectUrl) {
    redirectTo = await window.desktopApp.getOAuthRedirectUrl();
  }

  document.querySelectorAll('[data-oauth-provider]').forEach((b) => (b.disabled = true));
  try {
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: supabaseProvider,
      options: {
        redirectTo,
        skipBrowserRedirect: isAndroidNativeApp() || isDesktopApp(),
      },
    });
    if (error) throw error;

    if (data && data.url) {
      if (isAndroidNativeApp()) {
        const bridge = getAndroidBridge();
        if (bridge && bridge.openExternalUrl) {
          await bridge.openExternalUrl({ url: data.url });
        } else {
          window.open(data.url, '_blank');
        }
        setAuthInfo(`Đang mở trình duyệt để xác thực với ${providerLabel}... Sau khi xong, ứng dụng sẽ tự quay lại.`);
      } else if (isDesktopApp() && window.desktopApp.startOAuth) {
        const res = await window.desktopApp.startOAuth(data.url);
        if (res && !res.ok) {
          setAuthError(res.error || 'Không mở được trình duyệt đăng nhập.');
        } else {
          setAuthInfo(`Đang mở trình duyệt để xác thực với ${providerLabel}... Sau khi xong, App PC sẽ tự vào!`);
        }
      }
    }
  } catch (err) {
    const msg = String((err && err.message) || err || '').toLowerCase();
    if (msg.includes('not enabled') || msg.includes('unsupported') || msg.includes('provider')) {
      setAuthError(
        providerKey === 'instagram'
          ? 'Instagram chưa được kích hoạt trong Supabase Dashboard → Auth → Providers (Custom OAuth2). Vui lòng thêm Client ID/Secret từ Meta Developers hoặc đăng nhập bằng Gmail.'
          : `${providerLabel} chưa được kích hoạt trong Supabase Dashboard → Auth → Providers. Vui lòng bật ${providerLabel} và điền Client ID/Secret.`
      );
    } else {
      setAuthError(`Không đăng nhập được bằng ${providerLabel}: ${err.message || err}`);
    }
  } finally {
    document.querySelectorAll('[data-oauth-provider]').forEach((b) => (b.disabled = false));
  }
}

document.querySelectorAll('[data-oauth-provider]').forEach((btn) => {
  btn.addEventListener('click', () => startOAuthFlow(btn.dataset.oauthProvider));
});

// Auth Event Handlers
tabLoginBtn.addEventListener('click', () => setAuthTab('login'));
tabRegisterBtn.addEventListener('click', () => setAuthTab('register'));

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setAuthError('');
  authSubmitBtn.disabled = true;
  authSubmitBtn.textContent = 'Đang đăng nhập...';
  try {
    const { data, error } = await sb.auth.signInWithPassword({
      email: authEmail.value.trim().toLowerCase(),
      password: authPassword.value,
    });
    if (error) {
      const msg = String(error.message || '').toLowerCase();
      if (msg.includes('not confirmed')) {
        setAuthError('Gmail này chưa bấm link xác nhận. Hãy mở hộp thư Gmail (kiểm tra cả mục Thư rác/Spam) rồi bấm xác nhận nhé.');
      } else {
        setAuthError('Email hoặc mật khẩu chưa đúng. Vui lòng thử lại.');
      }
      return;
    }
    if (data && data.session) {
      authPassword.value = '';
      await bootAuthenticatedApp(data.session);
    }
  } catch {
    setAuthError('Không thể kết nối tới Supabase. Hãy kiểm tra kết nối mạng.');
  } finally {
    authSubmitBtn.disabled = false;
    authSubmitBtn.textContent = 'Đăng nhập & Mở Nhật Ký';
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setAuthError('');
  const email = regEmail.value.trim().toLowerCase();
  const password = regPassword.value;
  const displayName = regDisplayName.value.trim().slice(0, 40);
  const inviteCode = regInviteCode.value.trim().toUpperCase();

  if (!email || !displayName || !inviteCode) {
    setAuthError('Vui lòng điền đủ tên hiển thị, Gmail, mật khẩu và mã ghép đôi.');
    return;
  }
  if (password.length < 6) {
    setAuthError('Mật khẩu cần tối thiểu 6 ký tự.');
    return;
  }

  regSubmitBtn.disabled = true;
  regSubmitBtn.textContent = 'Đang tạo tài khoản...';
  try {
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) {
      const msg = String(error.message || '').toLowerCase();
      if (msg.includes('already') || msg.includes('exists') || msg.includes('registered')) {
        setAuthError('Gmail này đã được đăng ký rồi. Hãy chuyển sang tab Đăng nhập nhé.');
      } else if (msg.includes('rate limit') || msg.includes('security purposes')) {
        setAuthError('Hệ thống vừa gửi quá nhiều email liên tiếp. Vui lòng đợi khoảng 1 phút rồi thử lại.');
      } else {
        setAuthError(error.message || 'Không thể đăng ký tài khoản.');
      }
      return;
    }

    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setAuthError('Gmail này đã tồn tại trên hệ thống. Hãy chuyển sang tab Đăng nhập nhé.');
      return;
    }

    savePendingClaim({ email, displayName, inviteCode });
    regPassword.value = '';
    if (data && data.session) {
      await bootAuthenticatedApp(data.session);
      return;
    }

    setAuthTab('login');
    authEmail.value = email;
    setAuthInfo(
      `Đã gửi link xác nhận tới ${email}. Hãy mở Gmail bấm xác nhận (kiểm tra cả mục Thư rác/Spam). Sau đó quay lại đây bấm Đăng nhập!`
    );
  } catch {
    setAuthError('Không thể kết nối tới Supabase. Hãy kiểm tra kết nối mạng.');
  } finally {
    regSubmitBtn.disabled = false;
    regSubmitBtn.textContent = 'Tạo tài khoản bằng Gmail';
  }
});

claimForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.session) {
    showView('auth');
    return;
  }
  setClaimError('');
  claimSubmitBtn.disabled = true;
  claimSubmitBtn.textContent = 'Đang kích hoạt...';
  try {
    const res = await claimMembership(claimInviteCode.value, claimDisplayName.value, '#C06C5B');
    if (!res.ok) {
      setClaimError(res.error);
      return;
    }
    clearPendingClaim();
    claimInviteCode.value = '';
    await bootAuthenticatedApp(state.session);
  } catch {
    setClaimError('Không thể kết nối để kích hoạt. Vui lòng thử lại.');
  } finally {
    claimSubmitBtn.disabled = false;
    claimSubmitBtn.textContent = 'Kích hoạt & Mở Nhật Ký';
  }
});

claimLogoutBtn.addEventListener('click', async () => {
  clearPendingClaim();
  await sb.auth.signOut();
  state.session = null;
  state.user = null;
  setClaimError('');
  setAuthTab('login');
  showView('auth');
});

logoutBtn.addEventListener('click', async () => {
  if (!window.confirm('Bạn muốn đăng xuất khỏi thiết bị này?')) return;
  teardownRealtime();
  await syncAndroidSession(null);
  await sb.auth.signOut();
  state.session = null;
  state.user = null;
  state.entries = [];
  profilePanel.classList.add('hidden');
  setAuthTab('login');
  showView('auth');
});

sb.auth.onAuthStateChange((event, session) => {
  if (event === 'TOKEN_REFRESHED' && session) {
    state.session = session;
    state.user = session.user;
    sb.realtime.setAuth(session.access_token);
    syncAndroidSession(session);
  } else if (event === 'SIGNED_OUT') {
    teardownRealtime();
    syncAndroidSession(null);
    state.session = null;
    state.user = null;
    showView('auth');
  }
});

// UI Event Listeners
themeBtn.addEventListener('click', () => {
  renderThemeGrid();
  themeModal.classList.remove('hidden');
});
closeThemeModalBtn.addEventListener('click', () => themeModal.classList.add('hidden'));
themeModal.addEventListener('click', (e) => {
  if (e.target === themeModal) themeModal.classList.add('hidden');
  const card = e.target.closest('[data-pick-theme]');
  if (card) {
    applyTheme(card.dataset.pickTheme);
    if (state.paperSoundEnabled && window.DiaryAudio) window.DiaryAudio.playPageFlip();
    themeModal.classList.add('hidden');
    showToast(`Đã đổi giao diện: ${card.querySelector('.theme-name').textContent}`);
  }
});

function syncPaperSoundSetting(enabled) {
  state.paperSoundEnabled = Boolean(enabled);
  localStorage.setItem(STORAGE_PAPER_SOUND_KEY, String(state.paperSoundEnabled));
  renderSoundUI();
  if (state.paperSoundEnabled && window.DiaryAudio) window.DiaryAudio.playPaperKeystroke('char');
}

if (settingsPaperToggle) {
  settingsPaperToggle.addEventListener('change', () => syncPaperSoundSetting(settingsPaperToggle.checked));
}
if (paperSoundToggle) {
  paperSoundToggle.addEventListener('change', () => syncPaperSoundSetting(paperSoundToggle.checked));
}
if (settingsSoundToggle) {
  settingsSoundToggle.addEventListener('change', () => {
    state.soundEnabled = settingsSoundToggle.checked;
    localStorage.setItem(STORAGE_SOUND_KEY, String(state.soundEnabled));
    renderSoundUI();
  });
}

// Single-drawer composer toolbar & tags strip
document.querySelectorAll('.tool-pill[data-drawer]').forEach((btn) => {
  btn.addEventListener('click', () => setComposerDrawer(btn.dataset.drawer));
});
document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
  btn.addEventListener('click', () => setComposerDrawer(null));
});

if (composerTagsStrip) {
  composerTagsStrip.addEventListener('click', (e) => {
    const clearEl = e.target.closest('[data-clear-tag]');
    if (clearEl) {
      e.stopPropagation();
      const what = clearEl.dataset.clearTag;
      if (what === 'weather') {
        state.selectedWeather = null;
        state.selectedTemp = '';
        entryTemp.value = '';
        renderWeatherControls();
      } else if (what === 'location') {
        entryLocation.value = '';
      } else if (what === 'music') {
        state.selectedMusic = { type: 'none' };
        musicUrlInput.value = '';
        if (window.DiaryAudio && window.DiaryAudio.getActivePlayerId() === 'composer-preview') {
          window.DiaryAudio.stopMusic();
        }
        renderMusicControls();
        renderMusicSearchResults();
      } else if (what === 'style') {
        state.postStyle = { ...DEFAULT_POST_STYLE };
        applyComposerStylePreview();
      }
      renderComposerTagsStrip();
      return;
    }
    const openEl = e.target.closest('[data-open-drawer]');
    if (openEl) setComposerDrawer(openEl.dataset.openDrawer);
  });
}

if (toggleFilterBtn && filterDrawer) {
  toggleFilterBtn.addEventListener('click', () => {
    const hidden = filterDrawer.classList.toggle('hidden');
    toggleFilterBtn.classList.toggle('active', !hidden);
    toggleFilterBtn.textContent = hidden ? 'Lọc ▾' : 'Lọc ▴';
  });
}

refreshBtn.addEventListener('click', async () => {
  refreshBtn.disabled = true;
  const ok = await loadEntriesFromCloud();
  if (ok) showToast('Đã đồng bộ nhật ký mới nhất.');
  refreshBtn.disabled = false;
});

profileBtn.addEventListener('click', () => {
  profilePanel.classList.toggle('hidden');
  if (!profilePanel.classList.contains('hidden')) nameInput.focus();
});

closeProfileBtn.addEventListener('click', () => profilePanel.classList.add('hidden'));

colorPicker.addEventListener('click', async (e) => {
  const btn = e.target.closest('.color-swatch');
  if (!btn || !state.user) return;
  state.profile.color = btn.dataset.color;
  renderProfileUI();
  trackPresenceState();
  await sb.from('diary_members').update({ color: state.profile.color }).eq('user_id', state.user.id);
});

profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.user) return;
  const nextName = nameInput.value.trim().slice(0, 40);
  if (!nextName) return;

  const { error } = await sb
    .from('diary_members')
    .update({ display_name: nextName, color: state.profile.color })
    .eq('user_id', state.user.id);

  if (error) {
    showToast(`Không lưu được tên: ${error.message}`);
    return;
  }

  state.profile.name = nextName;
  renderProfileUI();
  renderTimeline();
  trackPresenceState();
  await syncAndroidSession(state.session);
  profilePanel.classList.add('hidden');
  showToast(`Đã đổi tên hiển thị thành "${nextName}"`);
});

async function cropAvatarBlob(file, size = 320) {
  let bmp;
  if (window.createImageBitmap) {
    bmp = await createImageBitmap(file);
  } else {
    bmp = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }
  const w = bmp.width || bmp.naturalWidth;
  const h = bmp.height || bmp.naturalHeight;
  const side = Math.min(w, h);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.getContext('2d').drawImage(bmp, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Không xử lý được ảnh.'))), 'image/jpeg', 0.88);
  });
}

async function saveMyAvatar(url) {
  if (!state.user) return;
  state.profile.avatarUrl = url || '';
  writeLocalAvatar(state.user.id, url || '');
  if (url) state.memberAvatars.set(state.user.id, url);
  else state.memberAvatars.delete(state.user.id);
  renderProfileUI();
  renderTimeline();
  trackPresenceState();
  const { error } = await sb
    .from('diary_members')
    .update({ avatar_url: url || null })
    .eq('user_id', state.user.id);
  if (error) {
    showToast(
      isMissingColumnError(error)
        ? 'Đã đổi ảnh trên máy này. Cần thêm cột avatar_url trong Supabase để người kia cũng thấy (xem file supabase-avatar.sql).'
        : `Đã đổi ảnh trên máy này, nhưng chưa lưu lên máy chủ: ${error.message}`
    );
    return;
  }
  showToast(url ? 'Đã cập nhật ảnh đại diện!' : 'Đã bỏ ảnh đại diện.');
}

if (avatarPickBtn && avatarInput) {
  avatarPickBtn.addEventListener('click', () => avatarInput.click());
  avatarInput.addEventListener('change', async () => {
    const file = avatarInput.files && avatarInput.files[0];
    avatarInput.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type || '')) {
      showToast('Hãy chọn một file ảnh nhé.');
      return;
    }
    avatarPickBtn.disabled = true;
    avatarPickBtn.textContent = 'Đang tải ảnh...';
    try {
      const blob = await cropAvatarBlob(file);
      const url = await uploadMediaBlob(blob, '', 'jpg', 'image/jpeg');
      await saveMyAvatar(url);
    } catch (err) {
      showToast(`Không đổi được ảnh đại diện: ${err.message || err}`);
    } finally {
      avatarPickBtn.disabled = false;
      avatarPickBtn.textContent = '📷 Đổi ảnh đại diện';
    }
  });
}

if (avatarRemoveBtn) {
  avatarRemoveBtn.addEventListener('click', () => saveMyAvatar(''));
}

testPushBtn.addEventListener('click', async () => {
  if (isAndroidNativeApp()) {
    const bridge = getAndroidBridge();
    if (bridge && bridge.testNotification) {
      await bridge.testNotification();
      showToast('Đã gửi thông báo thử trên điện thoại!');
      return;
    }
  }
  if (isDesktopApp()) {
    window.desktopApp.notify({
      force: true,
      title: '📖 Nhật Ký Chung (PC)',
      body: 'Thông báo Windows đang hoạt động! Khi đóng (X), app chạy ẩn ở khay hệ thống.',
    });
    showToast('Đã gửi thông báo thử trên Windows!');
    return;
  }
  if ('Notification' in window) {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification('📖 Nhật Ký Chung', { body: 'Thông báo trình duyệt đang hoạt động!' });
    }
  }
});

toggleComposerBtn.addEventListener('click', () => {
  state.composerCollapsed = !state.composerCollapsed;
  diaryForm.classList.toggle('hidden', state.composerCollapsed);
  toggleComposerBtn.textContent = state.composerCollapsed ? 'Mở viết bài' : 'Thu gọn';
});

moodPills.addEventListener('click', (e) => {
  const pill = e.target.closest('.mood-pill');
  if (!pill) return;
  const found = MOODS.find((m) => m.key === pill.dataset.mood);
  if (found) {
    state.selectedMood = found;
    renderMoodControls();
    renderComposerTagsStrip();
    scheduleTypingEmit();
  }
});

weatherPills.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-weather]');
  if (!btn) return;
  const found = WEATHERS.find((w) => w.key === btn.dataset.weather);
  if (!found) return;
  if (state.selectedWeather && state.selectedWeather.key === found.key) {
    state.selectedWeather = null;
  } else {
    state.selectedWeather = { ...found, temp: entryTemp.value.trim() };
  }
  renderWeatherControls();
  renderComposerTagsStrip();
});

entryTemp.addEventListener('input', () => {
  state.selectedTemp = entryTemp.value.trim().slice(0, 16);
  if (state.selectedWeather) {
    state.selectedWeather.temp = state.selectedTemp;
  }
  renderComposerTagsStrip();
});

locationPresets.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-loc-preset]');
  if (!btn) return;
  entryLocation.value = btn.dataset.locPreset;
  renderComposerTagsStrip();
  scheduleTypingEmit();
});

musicPresetPills.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-music-preset]');
  if (!btn) return;
  const key = btn.dataset.musicPreset;
  if (key === 'none') {
    state.selectedMusic = { type: 'none' };
    if (window.DiaryAudio) window.DiaryAudio.stopMusic();
  } else {
    const info = window.DiaryAudio.PRESET_TRACKS.find((t) => t.key === key);
    state.selectedMusic = { type: 'preset', preset: key, label: `${info.emoji} ${info.label}` };
    musicUrlInput.value = '';
  }
  renderMusicControls();
  renderComposerTagsStrip();
});

previewMusicBtn.addEventListener('click', () => {
  if (!window.DiaryAudio) return;
  window.DiaryAudio.toggleMusic('composer-preview', state.selectedMusic);
});

musicSearchBtn.addEventListener('click', () => searchOnlineSongs(musicSearchInput.value));
musicSearchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    searchOnlineSongs(musicSearchInput.value);
  }
});

musicSearchResults.addEventListener('click', (e) => {
  const prevBtn = e.target.closest('[data-preview-search]');
  if (prevBtn && window.DiaryAudio) {
    const idx = Number(prevBtn.dataset.previewSearch);
    const item = musicSearchItems[idx];
    if (item && item.previewUrl) {
      window.DiaryAudio.toggleMusic(`search-${idx}`, {
        type: 'url',
        url: item.previewUrl,
        label: item.trackName,
      });
    }
    return;
  }

  const pickBtn = e.target.closest('[data-pick-search]');
  if (pickBtn) {
    const idx = Number(pickBtn.dataset.pickSearch);
    const item = musicSearchItems[idx];
    if (!item) return;
    state.selectedMusic = {
      type: 'url',
      url: item.previewUrl,
      label: item.trackName,
      artist: item.artistName,
      artwork: item.artworkUrl,
    };
    musicUrlInput.value = '';
    renderMusicControls();
    renderMusicSearchResults();
    renderComposerTagsStrip();
    showToast(`Đã gắn bài "${item.trackName}"!`);
  }
});

musicUrlInput.addEventListener('input', () => {
  const url = musicUrlInput.value.trim();
  if (!url) {
    if (state.selectedMusic && ['url', 'youtube', 'spotify', 'external'].includes(state.selectedMusic.type) && !state.selectedMusic.artwork) {
      state.selectedMusic = { type: 'none' };
      renderMusicControls();
      renderComposerTagsStrip();
    }
    return;
  }
  const parsed = parseMusicLink(url);
  if (parsed) {
    state.selectedMusic = parsed;
    renderMusicControls();
    renderMusicSearchResults();
    renderComposerTagsStrip();
  }
});

// Custom Post controls
stylePaperSelect.addEventListener('change', () => {
  state.postStyle.paper = stylePaperSelect.value;
  applyComposerStylePreview();
});

styleFontSelect.addEventListener('change', () => {
  state.postStyle.font = styleFontSelect.value;
  applyComposerStylePreview();
});

customPostPanel.querySelectorAll('[data-align]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.postStyle.align = btn.dataset.align;
    applyComposerStylePreview();
  });
});

postAccentPicker.addEventListener('click', (e) => {
  const btn = e.target.closest('.color-swatch');
  if (!btn) return;
  state.postStyle.accent = btn.dataset.postColor || '';
  applyComposerStylePreview();
});

resetStyleBtn.addEventListener('click', () => {
  state.postStyle = { ...DEFAULT_POST_STYLE };
  applyComposerStylePreview();
});

entryTitle.addEventListener('input', scheduleTypingEmit);
entryContent.addEventListener('input', scheduleTypingEmit);
entryLocation.addEventListener('input', () => {
  renderComposerTagsStrip();
  scheduleTypingEmit();
});
livePreviewToggle.addEventListener('change', () => emitTypingState(false));

imageInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;

  const remaining = 6 - state.uploadedImages.length;
  if (remaining <= 0) {
    showToast('Mỗi trang nhật ký đính kèm tối đa 6 ảnh.');
    imageInput.value = '';
    return;
  }

  submitEntryBtn.disabled = true;
  try {
    const picked = files.slice(0, remaining);
    const urls = [];
    for (const file of picked) {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error(`Ảnh "${file.name}" vượt quá 10 MB.`);
      }
      const url = await uploadMediaBlob(file, '', 'jpg', file.type || 'image/jpeg');
      urls.push(url);
    }
    state.uploadedImages.push(...urls);
    renderImagePreviews();
    showToast(`Đã tải lên ${urls.length} ảnh.`);
  } catch (err) {
    showToast(err.message || 'Tải ảnh thất bại.');
  } finally {
    submitEntryBtn.disabled = false;
    imageInput.value = '';
  }
});

imagePreviewGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove-img]');
  if (!btn) return;
  state.uploadedImages.splice(Number(btn.dataset.removeImg), 1);
  renderImagePreviews();
});

cancelEditBtn.addEventListener('click', resetComposer);

diaryForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.user) return;
  const content = entryContent.value.trim();
  if (!content) {
    showToast('Hãy viết vài dòng tâm sự trước khi đăng nhé.');
    return;
  }

  const extras = {
    mood: state.selectedMood,
    weather: state.selectedWeather
      ? { ...state.selectedWeather, temp: entryTemp.value.trim().slice(0, 16) }
      : null,
    music: state.selectedMusic && state.selectedMusic.type !== 'none' ? state.selectedMusic : null,
    postStyle: { ...state.postStyle, ...window.DiaryForms?.get() },
  };

  submitEntryBtn.disabled = true;
  try {
    if (state.editingId) {
      const basePatch = {
        title: entryTitle.value.trim().slice(0, 140),
        location: entryLocation.value.trim().slice(0, 100),
        content,
        images: state.uploadedImages.slice(0, 6),
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await persistEntryUpdate(state.editingId, basePatch, extras);
      if (error) throw new Error(error.message);
      const updated = rowToEntry(data);
      const idx = state.entries.findIndex((item) => item.id === updated.id);
      if (idx !== -1) state.entries[idx] = updated;
      if (state.paperSoundEnabled && window.DiaryAudio) window.DiaryAudio.playPageFlip();
      renderTimeline();
      resetComposer();
      showToast('Đã cập nhật trang nhật ký.');
    document.dispatchEvent(new Event('diary:saved'));
      return;
    }

    const baseRow = {
      id: makeId(),
      author_id: state.user.id,
      author_name: state.profile.name,
      author_color: state.profile.color,
      title: entryTitle.value.trim().slice(0, 140),
      location: entryLocation.value.trim().slice(0, 100),
      content,
      images: state.uploadedImages.slice(0, 6),
      reactions: {},
      comments: [],
      created_at: new Date().toISOString(),
      updated_at: null,
    };

    const { data, error } = await persistEntryInsert(baseRow, extras);
    if (error) throw new Error(error.message);

    const created = rowToEntry(data);
    if (!state.entries.some((item) => item.id === created.id)) {
      state.entries.unshift(created);
    }
    state.lastCommentCountById.set(created.id, 0);
    if (state.paperSoundEnabled && window.DiaryAudio) window.DiaryAudio.playPageFlip();
    renderTimeline();
    resetComposer();
    showToast('Đã lưu trang nhật ký vĩnh viễn! 📖');
    document.dispatchEvent(new Event('diary:saved'));
  } catch (err) {
    showToast(`Không thể lưu bài viết: ${err.message}`);
    document.dispatchEvent(new Event('diary:save-failed'));
  } finally {
    submitEntryBtn.disabled = false;
  }
});

searchInput.addEventListener('input', () => {
  state.search = searchInput.value;
  renderTimeline();
});
authorFilter.addEventListener('change', () => {
  state.authorFilter = authorFilter.value;
  renderTimeline();
});
moodFilter.addEventListener('change', () => {
  state.moodFilter = moodFilter.value;
  renderTimeline();
});
weatherFilter.addEventListener('change', () => {
  state.weatherFilter = weatherFilter.value;
  renderTimeline();
});

async function handleToggleReaction(entryId, emoji) {
  const { data: row, error: fetchErr } = await sb
    .from('diary_entries')
    .select('reactions')
    .eq('id', entryId)
    .maybeSingle();
  if (fetchErr || !row) return;

  const reactions = row.reactions && typeof row.reactions === 'object' ? { ...row.reactions } : {};
  const users = Array.isArray(reactions[emoji]) ? [...reactions[emoji]] : [];
  const idx = users.indexOf(state.profile.name);
  if (idx >= 0) users.splice(idx, 1);
  else users.push(state.profile.name);
  if (users.length === 0) delete reactions[emoji];
  else reactions[emoji] = users;

  const { data, error } = await sb
    .from('diary_entries')
    .update({ reactions })
    .eq('id', entryId)
    .select('*')
    .single();
  if (!error && data) {
    const updated = rowToEntry(data);
    const localIdx = state.entries.findIndex((e) => e.id === entryId);
    if (localIdx !== -1) state.entries[localIdx] = updated;
    renderTimeline();
  }
}

async function handleDeleteComment(entryId, commentId) {
  const { data: row, error: fetchErr } = await sb
    .from('diary_entries')
    .select('comments')
    .eq('id', entryId)
    .maybeSingle();
  if (fetchErr || !row) return;

  const nextComments = (Array.isArray(row.comments) ? row.comments : []).filter((c) => c.id !== commentId);
  const { data, error } = await sb
    .from('diary_entries')
    .update({ comments: nextComments })
    .eq('id', entryId)
    .select('*')
    .single();
  if (!error && data) {
    const updated = rowToEntry(data);
    state.lastCommentCountById.set(entryId, nextComments.length);
    const localIdx = state.entries.findIndex((e) => e.id === entryId);
    if (localIdx !== -1) state.entries[localIdx] = updated;
    renderTimeline();
  }
}

timeline.addEventListener('click', async (e) => {
  const playBtn = e.target.closest('[data-play-music]');
  if (playBtn && window.DiaryAudio) {
    const entry = state.entries.find((item) => item.id === playBtn.dataset.playMusic);
    if (entry && entry.music) {
      window.DiaryAudio.toggleMusic(`entry-${entry.id}`, entry.music);
    }
    return;
  }

  const embedBtn = e.target.closest('[data-toggle-embed]');
  if (embedBtn) {
    const id = embedBtn.dataset.toggleEmbed;
    if (expandedEmbedIds.has(id)) {
      expandedEmbedIds.delete(id);
    } else {
      if (window.DiaryAudio) window.DiaryAudio.stopMusic(true);
      expandedEmbedIds.clear();
      expandedEmbedIds.add(id);
    }
    renderTimeline();
    return;
  }

  const openMusicBtn = e.target.closest('[data-open-music-url]');
  if (openMusicBtn) {
    window.open(openMusicBtn.dataset.openMusicUrl, '_blank', 'noopener');
    return;
  }

  const reactBtn = e.target.closest('[data-react-entry]');
  if (reactBtn) {
    await handleToggleReaction(reactBtn.dataset.reactEntry, reactBtn.dataset.emoji);
    return;
  }

  const editBtn = e.target.closest('[data-edit-entry]');
  if (editBtn) {
    const entry = state.entries.find((item) => item.id === editBtn.dataset.editEntry);
    if (!entry) return;
    state.editingId = entry.id;
    state.selectedMood = entry.mood || MOODS[0];
    state.selectedWeather = entry.weather ? { ...entry.weather } : null;
    state.selectedTemp = entry.weather && entry.weather.temp ? entry.weather.temp : '';
    state.selectedMusic = entry.music ? { ...entry.music } : { type: 'none' };
    state.postStyle = { ...DEFAULT_POST_STYLE, ...(entry.postStyle || {}) };
    state.uploadedImages = [...(entry.images || [])];
    window.DiaryForms?.load(entry.postStyle);
    document.dispatchEvent(new Event('diary:edit'));
    entryTitle.value = entry.title || '';
    entryTemp.value = state.selectedTemp;
    entryLocation.value = entry.location || '';
    entryContent.value = entry.content || '';
    musicUrlInput.value = entry.music && (entry.music.type === 'url' || entry.music.type === 'external') ? entry.music.url : '';
    composerTitleHeading.textContent = 'Chỉnh sửa trang nhật ký';
    submitEntryBtn.textContent = 'Lưu thay đổi ✓';
    cancelEditBtn.classList.remove('hidden');
    if (state.composerCollapsed) {
      state.composerCollapsed = false;
      diaryForm.classList.remove('hidden');
      toggleComposerBtn.textContent = 'Thu gọn';
    }
    renderMoodControls();
    renderWeatherControls();
    renderMusicControls();
    applyComposerStylePreview();
    renderImagePreviews();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    entryContent.focus();
    return;
  }

  const delBtn = e.target.closest('[data-del-entry]');
  if (delBtn) {
    if (!window.confirm('Bạn có chắc muốn xóa trang nhật ký này không?')) return;
    const id = delBtn.dataset.delEntry;
    const { error } = await sb.from('diary_entries').delete().eq('id', id);
    if (error) {
      showToast(`Không xóa được bài viết: ${error.message}`);
      return;
    }
    state.entries = state.entries.filter((item) => item.id !== id);
    state.lastCommentCountById.delete(id);
    renderTimeline();
    showToast('Đã xóa trang nhật ký.');
    return;
  }

  const delCommentBtn = e.target.closest('[data-del-comment]');
  if (delCommentBtn) {
    await handleDeleteComment(delCommentBtn.dataset.entry, delCommentBtn.dataset.delComment);
    return;
  }

  const zoomImg = e.target.closest('[data-zoom-src]');
  if (zoomImg) {
    lightboxImg.src = zoomImg.dataset.zoomSrc;
    lightbox.classList.remove('hidden');
  }
});

timeline.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-comment-form]');
  if (!form || !state.user) return;
  e.preventDefault();
  const input = form.querySelector('input');
  const text = input.value.trim();
  if (!text) return;

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    const entryId = form.dataset.commentForm;
    const { data: row, error: fetchErr } = await sb
      .from('diary_entries')
      .select('comments')
      .eq('id', entryId)
      .maybeSingle();
    if (fetchErr || !row) throw new Error('Không tìm thấy bài viết.');

    const comment = {
      id: makeId(),
      authorId: state.user.id,
      authorName: state.profile.name,
      authorColor: state.profile.color,
      text: text.slice(0, 1000),
      createdAt: new Date().toISOString(),
    };
    const nextComments = Array.isArray(row.comments) ? [...row.comments, comment] : [comment];

    const { data, error } = await sb
      .from('diary_entries')
      .update({ comments: nextComments })
      .eq('id', entryId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);

    const updated = rowToEntry(data);
    state.lastCommentCountById.set(entryId, nextComments.length);
    const localIdx = state.entries.findIndex((item) => item.id === entryId);
    if (localIdx !== -1) state.entries[localIdx] = updated;
    input.value = '';
    renderTimeline();
  } catch (err) {
    showToast(`Lỗi gửi hồi âm: ${err.message}`);
  } finally {
    btn.disabled = false;
  }
});

lightboxClose.addEventListener('click', () => lightbox.classList.add('hidden'));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.classList.add('hidden');
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.session) {
    loadEntriesFromCloud();
    if (!channel) setupRealtime();
  }
});

// Boot

function getTimeGreeting(name) {
  const h = new Date().getHours();
  const n = name || 'bạn';
  if (h < 5) return `Khuya rồi, ${n}`;
  if (h < 11) return `Chào buổi sáng, ${n}`;
  if (h < 14) return `Buổi trưa vui vẻ, ${n}`;
  if (h < 18) return `Chiều nay thế nào, ${n}`;
  if (h < 22) return `Buổi tối ấm áp, ${n}`;
  return `Khuya rồi, ${n}`;
}

function computeStreak(entries) {
  if (!entries || !entries.length) return 0;
  const days = new Set(
    entries.map((e) => {
      const d = new Date(e.created_at || e.createdAt || e.date || Date.now());
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (days.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function renderHomeHero() {
  const el = document.getElementById('homeHero');
  if (!el) return;
  const name = (state.profile && state.profile.name) || 'bạn';
  const entries = state.entries || [];
  const pages = entries.length;
  const daySet = new Set(
    entries.map((e) => {
      const d = new Date(e.created_at || e.createdAt || Date.now());
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );
  const daysWritten = daySet.size;
  const moods = new Set(entries.map((e) => e.mood || e.mood_key || e.moodKey).filter(Boolean)).size;
  let echoes = 0;
  entries.forEach((e) => {
    const c = e.comments || e.echoes || [];
    if (Array.isArray(c)) echoes += c.length;
    else if (typeof e.comment_count === 'number') echoes += e.comment_count;
  });
  const streak = computeStreak(entries);
  const now = new Date();
  const dateLabel = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).toUpperCase();
  const prompts = [
    '“Hôm nay có điều gì làm bạn mỉm cười không?”',
    '“Có điều gì bạn muốn kể với người thương?”',
    '“Một khoảnh khắc nhỏ của hôm nay là gì?”',
    '“Hôm nay trái tim bạn thế nào?”',
  ];
  const prompt = prompts[now.getDate() % prompts.length];
  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  // Build Mon-Sun week relative to today
  const todayIdx = (now.getDay() + 6) % 7; // Mon=0
  const weekHtml = weekDays
    .map((label, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (todayIdx - i));
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const has = daySet.has(key);
      const isToday = i === todayIdx;
      const moodEntry = entries.find((e) => {
        const ed = new Date(e.created_at || e.createdAt || 0);
        return `${ed.getFullYear()}-${ed.getMonth()}-${ed.getDate()}` === key;
      });
      const emoji =
        (moodEntry && (moodEntry.mood_emoji || moodEntry.moodEmoji)) ||
        (has ? '✦' : '·');
      return `<div class="week-day${isToday ? ' today' : ''}">
        <span class="d">${isToday ? 'Nay' : label}</span>
        <div class="dot">${isToday ? '☕' : emoji}</div>
      </div>`;
    })
    .join('');

  el.innerHTML = `
    <div class="hero-clock-row">
      <div class="hero-clock" title="Giờ hiện tại">
        <span class="hero-clock-ico" aria-hidden="true">🕰️</span>
        <span id="clockTime" class="hero-clock-time">--:--</span>
      </div>
      <div id="clockNotice" class="hero-sleep-pill"></div>
      <button type="button" class="reminder-toggle" aria-label="Thu gọn hoặc mở rộng khối tóm tắt"></button>
    </div>
    <div class="home-hero-top">
      <div>
        <div class="home-hero-date">${escapeHtml(dateLabel)}</div>
        <h2 class="home-hero-greeting">${escapeHtml(getTimeGreeting(name))} <span aria-hidden="true">🌌</span></h2>
        <p class="home-hero-prompt">${prompt}</p>
      </div>
      <div class="streak-badge" title="Chuỗi ngày viết liên tiếp">
        <span class="flame" aria-hidden="true">🔥</span>
        <span class="num">${streak}</span>
        <span class="label">ngày liên tiếp</span>
      </div>
    </div>
    <div class="hero-stats">
      <div class="hero-stat"><span class="ico">📖</span><span class="val">${pages}</span><span class="lbl">Trang viết</span></div>
      <div class="hero-stat"><span class="ico">📅</span><span class="val">${daysWritten}</span><span class="lbl">Ngày viết</span></div>
      <div class="hero-stat"><span class="ico">💗</span><span class="val">${moods}</span><span class="lbl">Cảm xúc</span></div>
      <div class="hero-stat"><span class="ico">💬</span><span class="val">${echoes}</span><span class="lbl">Hồi âm</span></div>
    </div>
    <div class="week-mood">${weekHtml}</div>
  `;
  try { updateClock(); } catch (_) {}
}

// Bảng giờ + nhắc giờ ngủ: 21:30 các ngày thường, 22:00 vào tối thứ Sáu và thứ Bảy.
// Từ 00:00 đến 04:59 vẫn tính theo "đêm" của ngày hôm trước.
function getBedtime(now) {
  const effectiveDay = now.getHours() < 5 ? (now.getDay() + 6) % 7 : now.getDay();
  return effectiveDay === 5 || effectiveDay === 6 ? { h: 22, m: 0 } : { h: 21, m: 30 };
}

let lastBedtimeToastKey = '';

function updateClock() {
  const timeEl = document.getElementById('clockTime');
  const noticeEl = document.getElementById('clockNotice');
  const hero = document.getElementById('homeHero');
  if (!timeEl || !noticeEl) return;
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const bed = getBedtime(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const bedMin = bed.h * 60 + bed.m;
  const isLateNight = now.getHours() < 5;
  const isSleepTime = isLateNight || nowMin >= bedMin;
  const blink = now.getSeconds() % 2 === 0 ? '' : ' dim';

  timeEl.innerHTML = `${pad(now.getHours())}<span class="colon${blink}">:</span>${pad(now.getMinutes())}`;
  if (hero) hero.classList.toggle('sleepy-mode', isSleepTime);
  noticeEl.classList.toggle('sleepy', isSleepTime);
  noticeEl.innerHTML = isSleepTime
    ? 'Đến giờ ngủ rồi <span class="zzz" aria-hidden="true">zzz</span> 😴'
    : `🌙 Giờ ngủ ${pad(bed.h)}:${pad(bed.m)}`;

  if (!isLateNight && nowMin === bedMin && state.session) {
    const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (lastBedtimeToastKey !== key) {
      lastBedtimeToastKey = key;
      playSoftChime();
      showToast('Đến giờ ngủ rồi zzz 😴');
    }
  }
}

updateClock();
setInterval(updateClock, 1000);

applyTheme(state.theme);
try { renderHomeHero(); } catch (_) {}

todaySubtitle.textContent = new Date().toLocaleDateString('vi-VN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

(async function init() {
  try {
    // Handle web browser OAuth redirect callback if present in URL
    if (!isAndroidNativeApp() && !isDesktopApp()) {
      const href = window.location.href;
      if (href.includes('code=') || href.includes('access_token=')) {
        splashStatusText.textContent = 'Đang hoàn tất đăng nhập...';
        await window.handleOAuthCallback(href);
        window.history.replaceState({}, document.title, window.location.pathname);
        if (state.session) return;
      }
    }

    const pending = loadPendingClaim();
    if (pending && pending.email) {
      authEmail.value = pending.email;
    }

    const { data, error } = await sb.auth.getSession();
    if (!error && data && data.session) {
      splashStatusText.textContent = 'Đang tải trang nhật ký của hai bạn...';
      await bootAuthenticatedApp(data.session);
      return;
    }
  } catch (err) {
    console.warn('Session check error:', err);
  }
  showView('auth');
})();

// Thu gọn thanh nhắc nhở (nhớ lựa chọn trên máy)
try { document.documentElement.classList.toggle('reminder-mini', localStorage.getItem('reminderMini') === '1'); } catch (_) {}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.reminder-toggle')) return;
  const mini = document.documentElement.classList.toggle('reminder-mini');
  try { localStorage.setItem('reminderMini', mini ? '1' : '0'); } catch (_) {}
});
