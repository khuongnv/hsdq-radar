#!/usr/bin/env node
/**
 * Sync full Wiki data (text, skills, milestones, and image URLs) from https://dldl-wiki.vercel.app/
 * into public/data/wiki.json so HSDQ Radar renders 100% natively in our own theme.
 *
 * Run: npm run sync-wiki
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const BASE_URL = 'https://dldl-wiki.vercel.app';
const ROUTES = [
  'soul-masters',
  'nguyen-hon-tam',
  'dot-cot',
  'hon-hoan-hung-thu',
  'hon-dao-khi',
  'khac-an-hon-cot',
  'than-thu',
];

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
};

/**
 * Extract the largest JSON array inside Next.js RSC flight payload (`self.__next_f.push`).
 */
function extractPrimaryArray(html) {
  const chunks = [];
  const regex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
  let m;
  while ((m = regex.exec(html)) !== null) {
    try {
      chunks.push(JSON.parse(`"${m[1]}"`));
    } catch {
      // Ignore malformed chunk
    }
  }
  const combined = chunks.join('');

  // Look for RSC component prop objects like {"initialData":[...]} or {"soulMasters":[...]}
  const propKeys = ['initialData', 'soulMasters', 'initialSoulMasters', 'data', 'items', 'beasts', 'rings', 'tools', 'systems'];
  for (const key of propKeys) {
    const marker = `"${key}":[`;
    const idx = combined.indexOf(marker);
    if (idx !== -1) {
      const arrStart = idx + marker.length - 1;
      const arrStr = extractBalancedBracket(combined, arrStart, '[', ']');
      if (arrStr) {
        try {
          const parsed = JSON.parse(arrStr);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {
          // Continue searching
        }
      }
    }
  }

  // Fallback: find the largest valid JSON array of objects in the RSC payload
  let best = [];
  let pos = 0;
  while ((pos = combined.indexOf('[{"', pos)) !== -1) {
    const arrStr = extractBalancedBracket(combined, pos, '[', ']');
    if (arrStr && arrStr.length > 200) {
      try {
        const parsed = JSON.parse(arrStr);
        if (Array.isArray(parsed) && parsed.length > best.length) {
          best = parsed;
        }
      } catch {
        // Ignore
      }
    }
    pos += 3;
  }
  return best;
}

function extractBalancedBracket(str, startIdx, openChar, closeChar) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return str.slice(startIdx, i + 1);
      }
    }
  }
  return null;
}

function resolveImg(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return BASE_URL + url;
  return url;
}

function normalizeSoulMasters(arr) {
  return arr.map((sm) => ({
    id: sm.id || sm.slug || sm._id,
    name: sm.name || '',
    title: sm.title || '',
    rarity: sm.rarity || '',
    type: sm.type || sm.role || '',
    image: resolveImg(sm.image || sm.avatar || ''),
    soulRings: Array.isArray(sm.soulRings) ? sm.soulRings : [],
    soulBones: Array.isArray(sm.soulBones) ? sm.soulBones : [],
    seventhSkill: sm.seventhSkill || sm.deThatHonKy || null,
  }));
}

async function main() {
  console.log('[Sync Wiki] Đang đồng bộ dữ liệu từ https://dldl-wiki.vercel.app/ ...');
  const out = {
    source: 'https://dldl-wiki.vercel.app/',
    syncedAt: new Date().toISOString(),
    sections: {},
  };

  for (const route of ROUTES) {
    const url = `${BASE_URL}/${route}`;
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) {
      console.warn(`[Warn] ${route} HTTP ${res.status}`);
      out.sections[route] = [];
      continue;
    }
    const html = await res.text();
    const raw = extractPrimaryArray(html);
    out.sections[route] = route === 'soul-masters' ? normalizeSoulMasters(raw) : raw;
    console.log(`  ✓ ${route}: ${out.sections[route].length} mục`);
  }

  const dest = path.resolve(process.cwd(), 'public', 'data', 'wiki.json');
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, JSON.stringify(out), 'utf8');
  const stat = await fs.stat(dest);
  console.log(`[Sync Wiki] Hoàn tất! Đã lưu ${dest} (${Math.round(stat.size / 1024)} KB)`);
}

main().catch((err) => {
  console.error('[Sync Wiki Error]', err);
  process.exit(1);
});
