const totalServersEl = document.getElementById('totalServers');
const latestServerEl = document.getElementById('latestServer');
const latestServerTimeEl = document.getElementById('latestServerTime');
const lastCheckedEl = document.getElementById('lastChecked');
const statusBannerEl = document.getElementById('statusBanner');
const tableBodyEl = document.getElementById('serverTableBody');
const searchInputEl = document.getElementById('searchInput');
const checkNowBtn = document.getElementById('checkNowBtn');
const filterTabs = document.querySelectorAll('.filter-tab');
const firefliesEl = document.getElementById('fireflies');

let allServers = [];
let newlyDetectedIds = new Set();
let activeFilter = 'all';

// Spawn ambient golden spirit fireflies
function initFireflies() {
  if (!firefliesEl) return;
  const count = 18;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'firefly';
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${20 + Math.random() * 75}%`;
    dot.style.setProperty('--dur', `${7 + Math.random() * 8}s`);
    dot.style.setProperty('--delay', `${Math.random() * 6}s`);
    frag.appendChild(dot);
  }
  firefliesEl.appendChild(frag);
}

function formatDateTime(isoString) {
  if (!isoString) return 'Chưa kiểm tra';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

function showBanner(message, type = 'info') {
  statusBannerEl.textContent = message;
  statusBannerEl.className = `banner ${type}`;
}

function hideBanner() {
  statusBannerEl.className = 'banner hidden';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function matchesFilter(server) {
  const isGlobal = /^global\s+server/i.test(String(server.name));
  if (activeFilter === 'global') return isGlobal;
  if (activeFilter === 'vn') return !isGlobal;
  return true;
}

function renderTable(query = '') {
  const q = query.trim().toLowerCase();
  const filtered = allServers.filter((s) => {
    if (!matchesFilter(s)) return false;
    if (!q) return true;
    return (
      String(s.name).toLowerCase().includes(q) ||
      String(s.id).toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    tableBodyEl.innerHTML = `
      <tr>
        <td colspan="5" class="empty-cell">
          ${
            allServers.length === 0
              ? 'Chưa có dữ liệu máy chủ. Hãy bấm "KIỂM TRA NGAY" để đồng bộ.'
              : 'Không tìm thấy máy chủ phù hợp.'
          }
        </td>
      </tr>
    `;
    return;
  }

  tableBodyEl.innerHTML = filtered
    .map((server, idx) => {
      const isNew = newlyDetectedIds.has(String(server.id).toLowerCase());
      return `
        <tr>
          <td>${idx + 1}</td>
          <td class="server-name-cell">${escapeHtml(server.name)}</td>
          <td><code>${escapeHtml(server.id)}</code></td>
          <td>${escapeHtml(formatDateTime(server.detectedAt))}</td>
          <td>
            <span class="tag ${isNew ? 'tag-new' : 'tag-known'}">
              ${isNew ? '◆ Mới khai mở' : 'Đã lưu'}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

function updateStats(history) {
  allServers = Array.isArray(history.servers) ? history.servers : [];
  totalServersEl.textContent = allServers.length;
  latestServerEl.textContent = allServers.length > 0 ? allServers[0].name : '—';
  if (latestServerTimeEl) {
    latestServerTimeEl.textContent =
      allServers.length > 0
        ? `Phát hiện: ${formatDateTime(allServers[0].detectedAt)}`
        : 'Phát hiện: —';
  }
  lastCheckedEl.textContent = formatDateTime(history.lastCheckedAt);
  renderTable(searchInputEl.value);
}

async function loadHistory() {
  try {
    const res = await fetch('/api/history');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    updateStats(data);
  } catch (err) {
    showBanner(`Không thể tải lịch sử máy chủ: ${err.message}`, 'error');
  }
}

async function checkNow() {
  checkNowBtn.disabled = true;
  showBanner('Đang quét danh sách máy chủ mới nhất...', 'info');

  try {
    const res = await fetch('/api/check?notify=true');
    const data = await res.json();

    if (!res.ok || !data.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }

    newlyDetectedIds = new Set(
      (data.newServers || []).map((s) => String(s.id).toLowerCase())
    );

    updateStats(data.history);

    if (data.fetchedCount === 0) {
      showBanner('Không trích xuất được danh sách máy chủ.', 'warning');
    } else if (data.newServers.length > 0) {
      const tgNote = data.telegram?.sent
        ? ' Đã gửi cảnh báo về kênh Telegram!'
        : '';
      showBanner(
        `Phát hiện ${data.newServers.length} máy chủ mới khai mở!${tgNote}`,
        'success'
      );
    } else {
      showBanner(
        `Đã quét ${data.fetchedCount} máy chủ — hiện chưa có máy chủ mới.`,
        'info'
      );
    }
  } catch (err) {
    showBanner(`Lỗi khi kiểm tra: ${err.message}`, 'error');
  } finally {
    checkNowBtn.disabled = false;
  }
}

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    filterTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    activeFilter = tab.dataset.filter || 'all';
    renderTable(searchInputEl.value);
  });
});

searchInputEl.addEventListener('input', (e) => {
  renderTable(e.target.value);
});

checkNowBtn.addEventListener('click', () => {
  hideBanner();
  checkNow();
});

initFireflies();
loadHistory();

// ==================== DEEP MENU & WIKI SPA NAVIGATION ====================
const radarViewEl = document.getElementById('radarView');
const wikiViewEl = document.getElementById('wikiView');
const wikiTitleEl = document.getElementById('wikiTitle');
const wikiSubtitleEl = document.getElementById('wikiSubtitle');
const wikiRefLinkEl = document.getElementById('wikiRefLink');
const wikiFilterTabsEl = document.getElementById('wikiFilterTabs');
const wikiLevelBarEl = document.getElementById('wikiLevelBar');
const wikiSearchInputEl = document.getElementById('wikiSearchInput');
const wikiCardsGridEl = document.getElementById('wikiCardsGrid');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileDrawer = document.getElementById('mobileDrawer');

let currentView = 'radar';
let currentWikiFilter = 'Tất Cả';
let currentWikiLevel = '1';

function renderWikiCards() {
  const dataset = window.HSDQ_WIKI_DATA?.[currentView];
  if (!dataset || !wikiCardsGridEl) return;

  const q = (wikiSearchInputEl?.value || '').trim().toLowerCase();
  const filterKey = dataset.filterKey || 'role';

  const filtered = dataset.items.filter((item) => {
    const matchesTab =
      currentWikiFilter === 'Tất Cả' ||
      String(item[filterKey]).toLowerCase() === currentWikiFilter.toLowerCase() ||
      String(item.rarity).toLowerCase() === currentWikiFilter.toLowerCase();

    if (!matchesTab) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.role.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  if (filtered.length === 0) {
    wikiCardsGridEl.innerHTML = `<div class="empty-cell" style="grid-column:1/-1;">Không tìm thấy mục nào phù hợp.</div>`;
    return;
  }

  wikiCardsGridEl.innerHTML = filtered
    .map(
      (item) => `
      <article class="wiki-card">
        <div class="wiki-card-top">
          <h3 class="wiki-card-title">${escapeHtml(item.name)}</h3>
          <span class="rarity-badge">${escapeHtml(item.rarity)}</span>
        </div>
        <div class="wiki-role">◆ ${escapeHtml(item.role)}${dataset.levels ? ` • Đang xem Cấp ${escapeHtml(currentWikiLevel)}` : ''}</div>
        <p class="wiki-desc">${escapeHtml(item.desc)}</p>
        <div class="wiki-tags">
          ${(item.tags || []).map((t) => `<span class="wiki-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </article>
    `
    )
    .join('');
}

function switchView(viewId) {
  currentView = viewId;
  if (location.hash !== `#${viewId}`) {
    history.replaceState(null, '', `#${viewId}`);
  }

  // Update active menu highlights
  document.querySelectorAll('[data-view]').forEach((el) => {
    el.classList.toggle('active', el.dataset.view === viewId);
  });
  document.querySelectorAll('.nav-dropdown').forEach((dd) => {
    const hasActive = !!dd.querySelector(`.dropdown-item[data-view="${viewId}"]`);
    dd.querySelector('.nav-dropdown-toggle')?.classList.toggle('active', hasActive);
    dd.classList.remove('open');
  });
  mobileDrawer?.classList.add('hidden');

  if (viewId === 'radar' || !window.HSDQ_WIKI_DATA?.[viewId]) {
    radarViewEl?.classList.remove('hidden');
    wikiViewEl?.classList.add('hidden');
    return;
  }

  const dataset = window.HSDQ_WIKI_DATA[viewId];
  radarViewEl?.classList.add('hidden');
  wikiViewEl?.classList.remove('hidden');

  wikiTitleEl.textContent = dataset.title.toUpperCase();
  wikiSubtitleEl.textContent = dataset.subtitle;
  wikiRefLinkEl.href = dataset.refUrl;
  wikiSearchInputEl.value = '';
  currentWikiFilter = dataset.filters[0] || 'Tất Cả';

  wikiFilterTabsEl.innerHTML = dataset.filters
    .map(
      (f, idx) =>
        `<button class="filter-tab ${idx === 0 ? 'active' : ''}" data-wiki-filter="${escapeHtml(f)}">${escapeHtml(f)}</button>`
    )
    .join('');

  wikiFilterTabsEl.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      wikiFilterTabsEl.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentWikiFilter = btn.dataset.wikiFilter;
      renderWikiCards();
    });
  });

  if (dataset.levels && dataset.levels.length > 0) {
    currentWikiLevel = dataset.levels[0];
    wikiLevelBarEl.classList.remove('hidden');
    wikiLevelBarEl.innerHTML =
      `<span class="stat-label">MỐC CẤP ĐỐT CỐT:</span>` +
      dataset.levels
        .map(
          (lvl, idx) =>
            `<button class="level-pill ${idx === 0 ? 'active' : ''}" data-level="${lvl}">Cấp ${lvl}</button>`
        )
        .join('');
    wikiLevelBarEl.querySelectorAll('.level-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        wikiLevelBarEl.querySelectorAll('.level-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentWikiLevel = btn.dataset.level;
        renderWikiCards();
      });
    });
  } else {
    wikiLevelBarEl.classList.add('hidden');
  }

  renderWikiCards();
}

document.querySelectorAll('[data-view]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(el.dataset.view);
  });
});

wikiSearchInputEl?.addEventListener('input', () => renderWikiCards());

mobileMenuBtn?.addEventListener('click', () => {
  mobileDrawer?.classList.toggle('hidden');
});

// Support deep link via URL hash (e.g. /#soul-masters, /#dot-cot)
const initialHash = location.hash.replace(/^#/, '');
if (initialHash && window.HSDQ_WIKI_DATA?.[initialHash]) {
  switchView(initialHash);
}
