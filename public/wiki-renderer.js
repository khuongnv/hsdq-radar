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

  function buildSoulMasterInteractiveHtml(item) {
    const skills = Array.isArray(item.skillDetails) ? item.skillDetails : [];
    const bones = Array.isArray(item.soulBones) ? item.soulBones : [];

    // Split skills cleanly into Branch 1 (-1) and Branch 2 (-2)
    const branch1 = [];
    const branch2 = [];
    const otherSkills = [];
    skills.forEach((sk, idx) => {
      const id = String(sk.id || '');
      if (/-1$/.test(id)) branch1.push({ sk, idx });
      else if (/-2$/.test(id)) branch2.push({ sk, idx });
      else otherSkills.push({ sk, idx });
    });

    const renderSkillRow = (label, list) => {
      if (!list.length) return '';
      return `
        <div class="sm-branch-group">
          <div class="sm-branch-label">◆ ${label}</div>
          <div class="sm-icon-grid sm-grid-4">
            ${list
              .map(
                ({ sk, idx }) => `
              <button class="sm-icon-card ${idx === 0 ? 'active' : ''}" data-sk-idx="${idx}">
                ${sk.iconUrl ? `<img src="${esc(sk.iconUrl)}" alt="${esc(sk.name)}" class="sm-item-icon" loading="lazy" />` : '<div class="sm-item-icon sm-icon-placeholder">💍</div>'}
                <span class="sm-item-name">${esc(sk.name || 'Kỹ năng ' + (idx + 1))}</span>
                ${sk.type ? `<span class="sm-item-tag">${esc(sk.type)}</span>` : ''}
              </button>`
              )
              .join('')}
          </div>
        </div>`;
    };

    const ringsHtml = skills.length
      ? `${renderSkillRow('NHÁNH 1 (HỒN HOÀN 1)', branch1)}${renderSkillRow('NHÁNH 2 (HỒN HOÀN 2)', branch2)}${renderSkillRow('KỸ NĂNG KHÁC', otherSkills)}<div id="smSkillDetail" class="sm-detail-panel"></div>`
      : '<p class="wiki-desc">Chưa có dữ liệu Hồn Hoàn.</p>';

    return `
      <div class="sm-tabs">
        <button class="sm-tab active" data-sm-tab="rings">💍 Hồn Hoàn (${skills.length})</button>
        <button class="sm-tab" data-sm-tab="bones">🦴 Hồn Cốt (${bones.length})</button>
      </div>
      <div id="smTabRings" class="sm-tab-pane">${ringsHtml}</div>
      <div id="smTabBones" class="sm-tab-pane hidden">
        ${
          bones.length
            ? `<div class="sm-icon-grid sm-grid-3">
                ${bones
                  .map(
                    (bn, i) => `
                  <button class="sm-icon-card ${i === 0 ? 'active' : ''}" data-bn-idx="${i}">
                    ${bn.iconUrl || bn.image ? `<img src="${esc(bn.iconUrl || bn.image)}" alt="${esc(bn.name)}" class="sm-item-icon" loading="lazy" />` : '<div class="sm-item-icon sm-icon-placeholder">🦴</div>'}
                    <span class="sm-item-name">${esc(bn.name || bn.position || 'Hồn Cốt ' + (i + 1))}</span>
                    ${bn.position || bn.slot ? `<span class="sm-item-tag">${esc(bn.position || bn.slot)}</span>` : ''}
                  </button>`
                  )
                  .join('')}
              </div>
              <div id="smBoneDetail" class="sm-detail-panel"></div>`
            : '<p class="wiki-desc">Chưa có dữ liệu Hồn Cốt.</p>'
        }
      </div>
    `;
  }

  function wireSoulMasterModal(item) {
    const skills = Array.isArray(item.skillDetails) ? item.skillDetails : [];
    const bones = Array.isArray(item.soulBones) ? item.soulBones : [];

    const renderSkillDetail = (idx) => {
      const sk = skills[idx];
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
            .map(([k, label]) => `<div class="milestone-row"><b>${label}:</b> ${formatRichText(sk.yearEffects[k])}</div>`)
            .join('')
        : '';
      const notes = Array.isArray(sk.note) && sk.note.length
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

    const renderBoneDetail = (idx) => {
      const bn = bones[idx];
      const box = document.getElementById('smBoneDetail');
      if (!bn || !box) return;
      const effects = Array.isArray(bn.starEffects || bn.effects)
        ? (bn.starEffects || bn.effects)
            .map(
              (e) =>
                `<div class="milestone-row"><b>${esc(e.starLevel || e.star || e.level || '')}${e.type ? ` (${esc(e.type)})` : ''}:</b> ${formatRichText(e.effect || e.description || '')}</div>`
            )
            .join('')
        : '';
      box.innerHTML = `
        <div class="detail-box">
          <div class="detail-box-head">
            <strong class="text-gold">${esc(bn.name || bn.position || 'Hồn Cốt')}</strong>
            ${bn.position || bn.rarity ? `<span class="mini-badge">${esc(bn.position || bn.rarity)}</span>` : ''}
          </div>
          ${bn.description || bn.basicEffect ? `<div class="rich-content">${formatRichText(bn.description || bn.basicEffect)}</div>` : ''}
          ${effects}
        </div>
      `;
    };

    // Tab switching
    document.querySelectorAll('.sm-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.sm-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const isRings = tab.dataset.smTab === 'rings';
        document.getElementById('smTabRings')?.classList.toggle('hidden', !isRings);
        document.getElementById('smTabBones')?.classList.toggle('hidden', isRings);
      });
    });

    // Click skill icon
    document.querySelectorAll('[data-sk-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-sk-idx]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderSkillDetail(Number(btn.dataset.skIdx));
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

    if (skills.length) renderSkillDetail(0);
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
