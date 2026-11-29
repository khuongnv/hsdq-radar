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

// ==================== LEFT SIDEBAR & FULL WIKI NAVIGATION ====================
const radarViewEl = document.getElementById('radarView');
const wikiViewEl = document.getElementById('wikiView');
const wikiTitleEl = document.getElementById('wikiTitle');
const wikiIframeEl = document.getElementById('wikiIframe');
const wikiLoadingEl = document.getElementById('wikiLoading');
const wikiReloadBtn = document.getElementById('wikiReloadBtn');
const wikiOpenNewBtn = document.getElementById('wikiOpenNewBtn');
const sidebarEl = document.getElementById('sidebar');
const sidebarBackdropEl = document.getElementById('sidebarBackdrop');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');

function closeMobileSidebar() {
  sidebarEl?.classList.remove('open');
  sidebarBackdropEl?.classList.add('hidden');
}

function openMobileSidebar() {
  sidebarEl?.classList.add('open');
  sidebarBackdropEl?.classList.remove('hidden');
}

function switchView(viewId) {
  const targetBtn = document.querySelector(`.sidebar-item[data-view="${viewId}"]`);
  if (location.hash !== `#${viewId}`) {
    history.replaceState(null, '', `#${viewId}`);
  }

  document.querySelectorAll('.sidebar-item').forEach((el) => {
    el.classList.toggle('active', el.dataset.view === viewId);
  });
  closeMobileSidebar();

  if (viewId === 'radar' || !targetBtn?.dataset.wikiUrl) {
    radarViewEl?.classList.remove('hidden');
    wikiViewEl?.classList.add('hidden');
    return;
  }

  const wikiUrl = targetBtn.dataset.wikiUrl;
  const wikiTitle = targetBtn.dataset.wikiTitle || 'DLDL Wiki';

  radarViewEl?.classList.add('hidden');
  wikiViewEl?.classList.remove('hidden');
  wikiTitleEl.textContent = wikiTitle.toUpperCase();
  wikiOpenNewBtn.href = wikiUrl;

  if (wikiIframeEl.src !== wikiUrl) {
    wikiLoadingEl?.classList.remove('hidden');
    wikiIframeEl.src = wikiUrl;
  }
}

wikiIframeEl?.addEventListener('load', () => {
  wikiLoadingEl?.classList.add('hidden');
});

wikiReloadBtn?.addEventListener('click', () => {
  if (!wikiIframeEl?.src) return;
  wikiLoadingEl?.classList.remove('hidden');
  wikiIframeEl.src = wikiIframeEl.src;
});

document.querySelectorAll('[data-view]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(el.dataset.view);
  });
});

sidebarToggleBtn?.addEventListener('click', openMobileSidebar);
sidebarCloseBtn?.addEventListener('click', closeMobileSidebar);
sidebarBackdropEl?.addEventListener('click', closeMobileSidebar);

// Support direct hash links (e.g. /#soul-masters, /#dot-cot)
const initialHash = location.hash.replace(/^#/, '');
if (initialHash && document.querySelector(`.sidebar-item[data-view="${initialHash}"]`)) {
  switchView(initialHash);
}
