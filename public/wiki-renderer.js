/**
 * 100% Native Wiki Renderer for HSDQ Radar (zero iframe).
 * Loads /data/wiki.json (synced from https://dldl-wiki.vercel.app/)
 * and renders all 7 modules in the Đấu La Đại Lục 3D theme.
 */

(function () {
  const SECTION_META = {
    'soul-masters': {
      title: 'Thư Viện Hồn Sư',
      subtitle: 'Tra cứu toàn bộ Hồn Sư, nhánh Hồn Hoàn, Đệ Thất Hồn Kỹ và 6 vị trí Hồn Cốt.',
      refPath: '/soul-masters',
    },
    'than-thu': {
      title: 'Thần Thú',
      subtitle: 'Thông tin kỹ năng, hiệu ứng cấp độ và kỹ năng hợp kích của các Thần Thú.',
      refPath: '/than-thu',
    },
    'hon-hoan-hung-thu': {
      title: 'Hồn Hoàn Hung Thú',
      subtitle: 'Danh sách 69 Hồn Hoàn Hung Thú (Loại thường & Kết hợp) cùng các mốc năm tuổi.',
      refPath: '/hon-hoan-hung-thu',
    },
    'nguyen-hon-tam': {
      title: 'Nguyên Hồn Tâm',
      subtitle: 'Chỉ số cơ bản, kỹ năng và hiệu ứng kích hoạt theo mốc sao của Nguyên Hồn Tâm.',
      refPath: '/nguyen-hon-tam',
    },
    'dot-cot': {
      title: 'Hệ Thống Đốt Cốt (Nhiên Cốt)',
      subtitle: 'Chi tiết cơ chế mở khóa từ Cấp 1 → 6 và Cấp E theo 4 hệ phái.',
      refPath: '/dot-cot',
    },
    'khac-an-hon-cot': {
      title: 'Khắc Ấn Hồn Cốt',
      subtitle: 'Tổng hợp các bộ Khắc Ấn Hồn Cốt và hiệu ứng kích hoạt theo từng nhóm hệ phái.',
      refPath: '/khac-an-hon-cot',
    },
    'hon-dao-khi': {
      title: 'Hồn Đạo Khí',
      subtitle: 'Các bảo vật Hồn Đạo Khí và hiệu ứng độc quyền theo từng mốc sao.',
      refPath: '/hon-dao-khi',
    },
  };

  let wikiCache = null;
  let activeSection = null;
  let activeFilter = 'Tất cả';
  let activeSubLevel = 0;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Convert dldl-wiki rich markup like [red|Nhiên Cốt], [yellow|30], [green|50%] into styled HTML
  function formatRichText(text) {
    if (!text) return '';
    let s = esc(text);
    s = s.replace(/\[(red|yellow|orange|green|blue|purple|cyan)\|([^\]]+)\]/gi, (_, color, content) => {
      return `<span class="hl-${color.toLowerCase()}">${content}</span>`;
    });
    s = s.replace(/\[([^\]]+)\]/g, '<span class="hl-gold">[$1]</span>');
    return s.replace(/\n/g, '<br>');
  }

  async function ensureWikiData() {
    if (wikiCache) return wikiCache;
    const res = await fetch('/data/wiki.json');
    if (!res.ok) throw new Error(`Không tải được dữ liệu Wiki (HTTP ${res.status})`);
    wikiCache = await res.json();
    return wikiCache;
  }

  function openModal(title, subtitle, bodyHtml, imgUrl) {
    const modal = document.getElementById('wikiModal');
    const modalTitle = document.getElementById('wikiModalTitle');
    const modalSub = document.getElementById('wikiModalSub');
    const modalBody = document.getElementById('wikiModalBody');
    const modalImg = document.getElementById('wikiModalImg');
    if (!modal) return;

    modalTitle.textContent = title;
    modalSub.textContent = subtitle || '';
    if (imgUrl) {
      modalImg.src = imgUrl;
      modalImg.classList.remove('hidden');
    } else {
      modalImg.classList.add('hidden');
    }
    modalBody.innerHTML = bodyHtml;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('wikiModal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function renderObjectOrText(val) {
    if (!val) return '';
    if (typeof val === 'string') return `<div class="rich-content">${formatRichText(val)}</div>`;
    if (Array.isArray(val)) {
      return val.map((v) => renderObjectOrText(v)).join('');
    }
    if (typeof val === 'object') {
      const title = val.name || val.title || val.starLevel || val.level || '';
      const desc = val.description || val.effect || val.content || '';
      const icon = val.iconUrl || val.image || '';
      const extra = Object.entries(val)
        .filter(([k, v]) => !['name', 'title', 'starLevel', 'level', 'description', 'effect', 'content', 'iconUrl', 'image', '_id', 'id', 'type'].includes(k) && v)
        .map(([k, v]) => `<div class="milestone-row"><b>${esc(k)}:</b> ${renderObjectOrText(v)}</div>`)
        .join('');
      return `
        <div class="detail-box">
          ${
            title || icon
              ? `<div class="detail-box-head">
                  <div style="display:flex;align-items:center;gap:10px;">
                    ${icon ? `<img src="${esc(icon)}" class="sm-mini-icon" alt="" />` : ''}
                    <strong class="text-gold">${esc(title)}</strong>
                  </div>
                  ${val.type ? `<span class="mini-badge">${esc(val.type)}</span>` : ''}
                </div>`
              : ''
          }
          ${desc ? `<div class="rich-content">${formatRichText(desc)}</div>` : ''}
          ${extra}
        </div>`;
    }
    return '';
  }

  function hasContent(val) {
    if (!val) return false;
    if (typeof val === 'string') return val.trim().length > 0;
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === 'object') return Object.values(val).some(hasContent);
    return false;
  }

  function buildSoulMasterInteractiveHtml(item) {
    const skills = Array.isArray(item.skillDetails) ? item.skillDetails : [];
    const bones = Array.isArray(item.soulBones) ? item.soulBones : [];
    const stars = Array.isArray(item.starUpgrades) ? item.starUpgrades : [];

    const has7th = hasContent(item.seventhSkill);
    const has8th = hasContent(item.eighthSkill);
    const has9th = hasContent(item.ninthSkill);
    const hasTrueBody = hasContent(item.vuHonChanThan);
    const hasStars = stars.length > 0;

    return `
      <div class="sm-dialog-layout">
        <aside class="sm-dialog-sidebar">
          <button class="sm-side-btn active" data-sm-sec="rings">
            <span>💍</span> Hồn Hoàn
          </button>
          <button class="sm-side-btn" data-sm-sec="bones">
            <span>🦴</span> Hồn Cốt (${bones.length})
          </button>
          ${hasTrueBody ? `<button class="sm-side-btn" data-sm-sec="truebody"><span>✨</span> Võ Hồn Chân Thân</button>` : ''}
          ${hasStars ? `<button class="sm-side-btn" data-sm-sec="stars"><span>⭐</span> Tăng Sao (${stars.length})</button>` : ''}
        </aside>

        <div class="sm-dialog-content">
          <!-- SECTION: HỒN HOÀN -->
          <div id="smSecRings" class="sm-sec-pane">
            <div class="sm-subtabs">
              <button class="sm-subtab active" data-ring-tab="b1">Hồn Hoàn Nhánh 1</button>
              <button class="sm-subtab" data-ring-tab="b2">Hồn Hoàn Nhánh 2</button>
              ${has7th ? `<button class="sm-subtab" data-ring-tab="s7">Đệ Thất Hồn Kỹ</button>` : ''}
              ${has8th ? `<button class="sm-subtab" data-ring-tab="s8">Đệ Bát Hồn Kỹ</button>` : ''}
              ${has9th ? `<button class="sm-subtab" data-ring-tab="s9">Thần Kỹ</button>` : ''}
            </div>
            <div id="smRingStage"></div>
          </div>

          <!-- SECTION: HỒN CỐT -->
          <div id="smSecBones" class="sm-sec-pane hidden">
            ${
              bones.length
                ? `<div class="sm-icon-grid sm-grid-3">
                    ${bones
                      .map(
                        (bn, i) => `
                      <button class="sm-icon-card ${i === 0 ? 'active' : ''}" data-bn-idx="${i}">
                        ${bn.iconUrl || bn.image ? `<img src="${esc(bn.iconUrl || bn.image)}" alt="${esc(bn.name)}" class="sm-item-icon" loading="lazy" />` : '<div class="sm-item-icon sm-icon-placeholder">🦴</div>'}
                        <span class="sm-item-name">${esc(bn.name || bn.position || 'Hồn Cốt ' + (i + 1))}</span>
                        ${bn.position ? `<span class="sm-item-tag">${esc(bn.position)}</span>` : ''}
                      </button>`
                      )
                      .join('')}
                  </div>
                  <div id="smBoneDetail"></div>`
                : '<p class="wiki-desc">Chưa có dữ liệu Hồn Cốt.</p>'
            }
          </div>

          <!-- SECTION: VÕ HỒN CHÂN THÂN -->
          <div id="smSecTruebody" class="sm-sec-pane hidden"></div>

          <!-- SECTION: TĂNG SAO -->
          <div id="smSecStars" class="sm-sec-pane hidden"></div>
        </div>
      </div>
    `;
  }

  function wireSoulMasterModal(item) {
    const skills = Array.isArray(item.skillDetails) ? item.skillDetails : [];
    const bones = Array.isArray(item.soulBones) ? item.soulBones : [];
    const stars = Array.isArray(item.starUpgrades) ? item.starUpgrades : [];

    const branch1 = skills.filter((sk) => /-1$/.test(String(sk.id || '')));
    const branch2 = skills.filter((sk) => /-2$/.test(String(sk.id || '')));
    const fallbackB1 = branch1.length ? branch1 : skills.slice(0, 4);
    const fallbackB2 = branch2.length ? branch2 : skills.slice(4);

    const renderSkillList = (list) => {
      const stage = document.getElementById('smRingStage');
      if (!stage) return;
      if (!list.length) {
        stage.innerHTML = `<p class="wiki-desc">Không có kỹ năng trong nhánh này.</p>`;
        return;
      }
      stage.innerHTML = `
        <div class="sm-icon-grid sm-grid-4">
          ${list
            .map(
              (sk, i) => `
            <button class="sm-icon-card ${i === 0 ? 'active' : ''}" data-sk-local="${i}">
              ${sk.iconUrl ? `<img src="${esc(sk.iconUrl)}" alt="${esc(sk.name)}" class="sm-item-icon" loading="lazy" />` : '<div class="sm-item-icon sm-icon-placeholder">💍</div>'}
              <span class="sm-item-name">${esc(sk.name)}</span>
              ${sk.type ? `<span class="sm-item-tag">${esc(sk.type)}</span>` : ''}
            </button>`
            )
            .join('')}
        </div>
        <div id="smSkillDetail"></div>
      `;

      const showDetail = (idx) => {
        const sk = list[idx];
        const box = document.getElementById('smSkillDetail');
        if (!sk || !box) return;
        const yearMap = [
          ['y1k', '1.000 Năm'],
          ['y10k', '1 Vạn Năm'],
          ['y25k', '2.5 Vạn Năm'],
          ['y50k', '5 Vạn Năm'],
          ['y100k', '10 Vạn Năm'],
        ];
        const yearRows = sk.yearEffects
          ? yearMap
              .filter(([k]) => sk.yearEffects[k])
              .map(([k, label]) => `<div class="milestone-row"><b class="hl-gold">${label}:</b> ${formatRichText(sk.yearEffects[k])}</div>`)
              .join('')
          : '';
        const notes =
          Array.isArray(sk.note) && sk.note.length
            ? sk.note.map((n) => `<div class="milestone-row"><i>💡 ${formatRichText(n)}</i></div>`).join('')
            : '';

        box.innerHTML = `
          <div class="detail-box">
            <div class="detail-box-head">
              <strong class="text-gold">${esc(sk.name)}</strong>
              ${sk.type ? `<span class="mini-badge">${esc(sk.type)}</span>` : ''}
            </div>
            <div class="rich-content">${formatRichText(sk.description || '')}</div>
            ${yearRows}
            ${notes}
          </div>
        `;
      };

      stage.querySelectorAll('[data-sk-local]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stage.querySelectorAll('[data-sk-local]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          showDetail(Number(btn.dataset.skLocal));
        });
      });
      showDetail(0);
    };

    const renderRingTab = (tabKey) => {
      const stage = document.getElementById('smRingStage');
      if (!stage) return;
      if (tabKey === 'b1') return renderSkillList(fallbackB1);
      if (tabKey === 'b2') return renderSkillList(fallbackB2);
      if (tabKey === 's7') {
        const s7 = item.seventhSkill || {};
        const labels = [
          ['y250k', '25 Vạn Năm'],
          ['y350k', '35 Vạn Năm'],
          ['y400k', '40 Vạn Năm'],
          ['y450k', '45 Vạn Năm'],
          ['y500k', '50 Vạn Năm'],
        ];
        stage.innerHTML = labels
          .filter(([k]) => hasContent(s7[k]))
          .map(([k, label]) => `<div class="detail-box"><div class="detail-box-head"><strong class="text-gold">Đệ Thất Hồn Kỹ — ${label}</strong></div>${renderObjectOrText(s7[k])}</div>`)
          .join('') || '<p class="wiki-desc">Chưa có dữ liệu Đệ Thất Hồn Kỹ.</p>';
        return;
      }
      if (tabKey === 's8') {
        const s8 = item.eighthSkill || {};
        stage.innerHTML =
          (hasContent(s8.active) ? `<h4 class="modal-sec-title">◆ Kỹ Năng Chủ Động (Đệ Bát)</h4>${renderObjectOrText(s8.active)}` : '') +
          (hasContent(s8.passives) ? `<h4 class="modal-sec-title">◆ Kỹ Năng Bị Động (Đệ Bát)</h4>${renderObjectOrText(s8.passives)}` : '');
        return;
      }
      if (tabKey === 's9') {
        const s9 = item.ninthSkill || {};
        stage.innerHTML =
          (hasContent(s9.active) ? `<h4 class="modal-sec-title">◆ Thần Kỹ Chủ Động</h4>${renderObjectOrText(s9.active)}` : '') +
          (hasContent(s9.passive) ? `<h4 class="modal-sec-title">◆ Thần Kỹ Bị Động</h4>${renderObjectOrText(s9.passive)}` : '');
      }
    };

    const renderBoneDetail = (idx) => {
      const bn = bones[idx];
      const box = document.getElementById('smBoneDetail');
      if (!bn || !box) return;
      const parts = [];
      if (hasContent(bn.standard)) parts.push(`<h4 class="modal-sec-title">◆ Hồn Cốt Thường</h4>${renderObjectOrText(bn.standard)}`);
      if (hasContent(bn.mutation)) parts.push(`<h4 class="modal-sec-title">◆ Suy Biến (Đột Biến)</h4>${renderObjectOrText(bn.mutation)}`);
      if (hasContent(bn.upgrade)) parts.push(`<h4 class="modal-sec-title">◆ Tiến Hóa / Bất Hủ</h4>${renderObjectOrText(bn.upgrade)}`);
      box.innerHTML = parts.length ? parts.join('') : `<div class="detail-box">${esc(bn.name || 'Hồn Cốt')}</div>`;
    };

    // Populate Võ Hồn Chân Thân
    const tbEl = document.getElementById('smSecTruebody');
    if (tbEl && hasContent(item.vuHonChanThan)) {
      const tb = item.vuHonChanThan;
      tbEl.innerHTML =
        (hasContent(tb.trieuHoi) ? `<h4 class="modal-sec-title">◆ Triệu Hồi Chân Thân</h4>${renderObjectOrText(tb.trieuHoi)}` : '') +
        (hasContent(tb.chuDong) ? `<h4 class="modal-sec-title">◆ Kỹ Năng Chủ Động Chân Thân</h4>${renderObjectOrText(tb.chuDong)}` : '') +
        (hasContent(tb.biDong) ? `<h4 class="modal-sec-title">◆ Kỹ Năng Bị Động Chân Thân</h4>${renderObjectOrText(tb.biDong)}` : '');
    }

    // Populate Tăng Sao
    const stEl = document.getElementById('smSecStars');
    if (stEl && stars.length) {
      stEl.innerHTML = stars
        .map(
          (st) => `
          <div class="detail-box">
            <div class="detail-box-head">
              <strong class="${st.isRedStar ? 'hl-red' : 'text-gold'}">${st.isRedStar ? '🔴' : '⭐'} ${esc(st.star)} Sao ${st.isRedStar ? '(Sao Đỏ)' : ''}</strong>
            </div>
            <div class="rich-content">${formatRichText(st.description || '')}</div>
          </div>`
        )
        .join('');
    }

    // Dialog Left Sidebar switching
    document.querySelectorAll('.sm-side-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sm-side-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const sec = btn.dataset.smSec;
        document.getElementById('smSecRings')?.classList.toggle('hidden', sec !== 'rings');
        document.getElementById('smSecBones')?.classList.toggle('hidden', sec !== 'bones');
        document.getElementById('smSecTruebody')?.classList.toggle('hidden', sec !== 'truebody');
        document.getElementById('smSecStars')?.classList.toggle('hidden', sec !== 'stars');
      });
    });

    // Top sub-tabs inside Hồn Hoàn
    document.querySelectorAll('.sm-subtab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.sm-subtab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderRingTab(tab.dataset.ringTab);
      });
    });

    // Click bone icon
    document.querySelectorAll('[data-bn-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-bn-idx]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderBoneDetail(Number(btn.dataset.bnIdx));
      });
    });

    renderRingTab('b1');
    if (bones.length) renderBoneDetail(0);
  }

  function buildItemDetailHtml(section, item) {
    if (section === 'soul-masters') {
      return buildSoulMasterInteractiveHtml(item);
    }
    const blocks = [];

    if (section === 'nguyen-hon-tam') {
      if (item.basicStat) blocks.push(`<div class="detail-box"><b>Chỉ số cơ bản:</b><br>${formatRichText(item.basicStat)}</div>`);
      if (item.basicSkill) blocks.push(`<div class="detail-box"><b>Kỹ năng cơ bản:</b><br>${formatRichText(item.basicSkill)}</div>`);
      if (item.starEffects?.length) {
        blocks.push(`<h4 class="modal-sec-title">◆ Hiệu Ứng Theo Mốc Sao</h4>`);
        blocks.push(
          item.starEffects
            .map(
              (e) =>
                `<div class="detail-box"><b>${esc(e.star)} Sao${e.condition ? ` (ĐK: ${esc(e.condition)})` : ''}:</b><br>${formatRichText(e.description || e.effect)}</div>`
            )
            .join('')
        );
      }
    } else if (section === 'hon-hoan-hung-thu') {
      if (item.basicEffect) blocks.push(`<div class="detail-box"><b>Hiệu ứng cơ bản:</b><br>${formatRichText(item.basicEffect)}</div>`);
      if (item.yearEffects?.length) {
        blocks.push(`<h4 class="modal-sec-title">◆ Hiệu Ứng Theo Năm Tuổi</h4>`);
        blocks.push(
          item.yearEffects
            .map((e) => `<div class="detail-box"><b>${esc(e.year)}:</b><br>${formatRichText(e.effect || e.description)}</div>`)
            .join('')
        );
      }
    } else if (section === 'hon-dao-khi') {
      if (item.starEffects?.length) {
        blocks.push(`<h4 class="modal-sec-title">◆ Hiệu Ứng Theo Mốc Sao</h4>`);
        blocks.push(
          item.starEffects
            .map((e) => `<div class="detail-box"><b>${esc(e.starLevel)}:</b><br>${formatRichText(e.effect || e.description)}</div>`)
            .join('')
        );
      }
    } else if (section === 'than-thu') {
      if (item.description) blocks.push(`<div class="detail-box"><b>Mô tả cơ bản:</b><br>${formatRichText(item.description)}</div>`);
      if (item.skills?.length) {
        blocks.push(`<h4 class="modal-sec-title">◆ Kỹ Năng Thần Thú</h4>`);
        blocks.push(
          item.skills
            .map((s) => `<div class="detail-box"><b>${esc(s.name || 'Kỹ năng')}:</b><br>${formatRichText(s.description || s.effect)}</div>`)
            .join('')
        );
      }
      if (item.levelEffects?.length) {
        blocks.push(`<h4 class="modal-sec-title">◆ Hiệu Ứng Cấp Độ</h4>`);
        blocks.push(
          item.levelEffects
            .map((e) => `<div class="detail-box"><b>Cấp ${esc(e.level)}:</b><br>${formatRichText(e.effect || e.description)}</div>`)
            .join('')
        );
      }
    }

    if (blocks.length === 0) {
      blocks.push(`<p class="wiki-desc">Không có thông tin chi tiết bổ sung.</p>`);
    }
    return blocks.join('');
  }

  function renderDotCot(items, container, filterTabsEl, levelBarEl) {
    const types = items.map((i) => i.type);
    if (!types.includes(activeFilter)) activeFilter = types[0] || '';

    filterTabsEl.innerHTML = types
      .map((t) => `<button class="filter-tab ${t === activeFilter ? 'active' : ''}" data-wf="${esc(t)}">${esc(t)}</button>`)
      .join('');
    filterTabsEl.querySelectorAll('.filter-tab').forEach((b) => {
      b.addEventListener('click', () => {
        activeFilter = b.dataset.wf;
        activeSubLevel = 0;
        renderCurrentSection();
      });
    });

    const current = items.find((i) => i.type === activeFilter) || items[0];
    if (!current || !current.levels) {
      container.innerHTML = `<div class="empty-cell">Không có dữ liệu Đốt Cốt.</div>`;
      return;
    }

    levelBarEl.classList.remove('hidden');
    levelBarEl.innerHTML =
      `<span class="stat-label">MỐC CẤP:</span>` +
      current.levels
        .map(
          (lvl, idx) =>
            `<button class="level-pill ${idx === activeSubLevel ? 'active' : ''}" data-lvl="${idx}">${esc(lvl.levelName || 'Cấp ' + lvl.level)}</button>`
        )
        .join('');
    levelBarEl.querySelectorAll('.level-pill').forEach((b) => {
      b.addEventListener('click', () => {
        activeSubLevel = Number(b.dataset.lvl);
        renderCurrentSection();
      });
    });

    const lvlObj = current.levels[activeSubLevel] || current.levels[0];
    container.className = 'wiki-single-wrap';
    container.innerHTML = `
      <div class="detail-box detail-box-lg">
        <div class="detail-box-head">
          <strong class="text-gold">${esc(current.type)} — ${esc(lvlObj.levelName || 'Cấp ' + lvlObj.level)}</strong>
        </div>
        <div class="rich-content">${formatRichText(lvlObj.description || '')}</div>
      </div>
    `;
  }

  function renderKhacAn(items, container, filterTabsEl, searchQ) {
    const types = items.map((i) => i.type || i.id);
    if (!types.includes(activeFilter)) activeFilter = types[0] || '';

    filterTabsEl.innerHTML = types
      .map((t) => `<button class="filter-tab ${t === activeFilter ? 'active' : ''}" data-wf="${esc(t)}">${esc(t)}</button>`)
      .join('');
    filterTabsEl.querySelectorAll('.filter-tab').forEach((b) => {
      b.addEventListener('click', () => {
        activeFilter = b.dataset.wf;
        renderCurrentSection();
      });
    });

    const current = items.find((i) => (i.type || i.id) === activeFilter) || items[0];
    const sets = (current?.sets || []).filter((s) => {
      if (!searchQ) return true;
      return (s.name || '').toLowerCase().includes(searchQ) || (s.description || '').toLowerCase().includes(searchQ);
    });

    container.className = 'wiki-grid';
    container.innerHTML = sets.length
      ? sets
          .map(
            (s) => `
            <article class="wiki-card">
              <div class="wiki-card-top">
                <h3 class="wiki-card-title">${esc(s.name)}</h3>
                <span class="rarity-badge">${esc(current.type || 'Khắc Ấn')}</span>
              </div>
              <div class="wiki-desc rich-content">${formatRichText(s.description || '')}</div>
            </article>`
          )
          .join('')
      : `<div class="empty-cell" style="grid-column:1/-1;">Không tìm thấy bộ Khắc Ấn phù hợp.</div>`;
  }

  function renderCurrentSection() {
    if (!wikiCache || !activeSection) return;
    const items = wikiCache.sections[activeSection] || [];
    const container = document.getElementById('wikiContentArea');
    const filterTabsEl = document.getElementById('wikiFilterTabs');
    const levelBarEl = document.getElementById('wikiLevelBar');
    const searchQ = (document.getElementById('wikiSearchInput')?.value || '').trim().toLowerCase();

    levelBarEl.classList.add('hidden');

    if (activeSection === 'dot-cot') {
      return renderDotCot(items, container, filterTabsEl, levelBarEl);
    }
    if (activeSection === 'khac-an-hon-cot') {
      return renderKhacAn(items, container, filterTabsEl, searchQ);
    }

    // Build dynamic filter pills for card-based sections
    let filterValues = ['Tất cả'];
    if (activeSection === 'soul-masters') {
      filterValues = ['Tất cả', ...new Set(items.map((i) => i.type).filter(Boolean))];
    } else if (activeSection === 'nguyen-hon-tam' || activeSection === 'than-thu') {
      filterValues = ['Tất cả', ...new Set(items.map((i) => i.rarity).filter(Boolean))];
    } else if (activeSection === 'hon-hoan-hung-thu') {
      filterValues = ['Tất cả', ...new Set(items.map((i) => i.type).filter(Boolean))];
    }

    if (!filterValues.includes(activeFilter)) activeFilter = 'Tất cả';

    filterTabsEl.innerHTML = filterValues
      .map((f) => `<button class="filter-tab ${f === activeFilter ? 'active' : ''}" data-wf="${esc(f)}">${esc(f)}</button>`)
      .join('');
    filterTabsEl.querySelectorAll('.filter-tab').forEach((b) => {
      b.addEventListener('click', () => {
        activeFilter = b.dataset.wf;
        renderCurrentSection();
      });
    });

    const filtered = items.filter((item) => {
      const fMatch =
        activeFilter === 'Tất cả' ||
        item.type === activeFilter ||
        item.rarity === activeFilter;
      if (!fMatch) return false;
      if (!searchQ) return true;
      const hay = `${item.name || ''} ${item.title || ''} ${item.character || ''} ${item.type || ''} ${item.rarity || ''} ${item.description || ''} ${item.basicEffect || ''}`.toLowerCase();
      return hay.includes(searchQ);
    });

    container.className = 'wiki-grid';
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-cell" style="grid-column:1/-1;">Không tìm thấy mục nào phù hợp.</div>`;
      return;
    }

    container.innerHTML = filtered
      .map((item, idx) => {
        const img = item.image || item.avatar || '';
        const badge = item.rarity || item.type || '';
        const sub = item.title || item.character || (Array.isArray(item.systems) ? item.systems.join(' • ') : item.type) || '';
        const preview = item.description || item.basicEffect || item.basicSkill || (item.starEffects?.[0]?.effect) || '';
        return `
          <article class="wiki-card wiki-card-clickable" data-item-idx="${idx}">
            <div class="wiki-card-media-row">
              ${img ? `<img src="${esc(img)}" alt="${esc(item.name)}" class="wiki-thumb" loading="lazy" onerror="this.style.display='none'" />` : ''}
              <div class="wiki-card-head-info">
                <div class="wiki-card-top">
                  <h3 class="wiki-card-title">${esc(item.name)}</h3>
                  ${badge ? `<span class="rarity-badge">${esc(badge)}</span>` : ''}
                </div>
                ${sub ? `<div class="wiki-role">◆ ${esc(sub)}</div>` : ''}
              </div>
            </div>
            ${preview ? `<p class="wiki-desc line-clamp-3">${formatRichText(preview)}</p>` : ''}
            <div class="wiki-card-cta">Xem chi tiết →</div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('.wiki-card-clickable').forEach((card) => {
      card.addEventListener('click', () => {
        const item = filtered[Number(card.dataset.itemIdx)];
        if (!item) return;
        const img = item.image || item.avatar || '';
        const sub = [item.rarity, item.type, item.character || item.title].filter(Boolean).join(' • ');
        openModal(item.name, sub, buildItemDetailHtml(activeSection, item), img);
        if (activeSection === 'soul-masters') {
          wireSoulMasterModal(item);
        }
      });
    });
  }

  window.renderNativeWikiSection = async function (sectionId) {
    activeSection = sectionId;
    activeFilter = 'Tất cả';
    activeSubLevel = 0;

    const meta = SECTION_META[sectionId] || { title: 'Wiki', subtitle: '', refPath: '' };
    document.getElementById('wikiTitle').textContent = meta.title.toUpperCase();
    document.getElementById('wikiSubtitle').textContent = meta.subtitle;
    document.getElementById('wikiOpenNewBtn').href = `https://dldl-wiki.vercel.app${meta.refPath}`;
    const searchInput = document.getElementById('wikiSearchInput');
    if (searchInput) searchInput.value = '';

    const container = document.getElementById('wikiContentArea');
    container.className = 'wiki-single-wrap';
    container.innerHTML = `<div class="empty-cell">Đang tải dữ liệu Wiki...</div>`;

    try {
      await ensureWikiData();
      renderCurrentSection();
    } catch (err) {
      container.innerHTML = `<div class="empty-cell">Lỗi tải dữ liệu: ${esc(err.message)}</div>`;
    }
  };

  document.getElementById('wikiSearchInput')?.addEventListener('input', () => renderCurrentSection());
  document.getElementById('wikiModalClose')?.addEventListener('click', closeModal);
  document.getElementById('wikiModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'wikiModal') closeModal();
  });
})();
