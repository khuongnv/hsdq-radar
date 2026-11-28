/**
 * Fetch the "Máy chủ" (server) list for Đấu La Đại Lục 3D from nap.funtap.games.
 * Uses the exact XHR endpoint: GET https://nap.funtap.games/api/funtap/games/1195/servers
 * with required same-origin Referer & Sec-Fetch headers.
 */

export const DEFAULT_TARGET_URL = 'https://nap.funtap.games/dauladailuc3d';
export const DEFAULT_API_URL = 'https://nap.funtap.games/api/funtap/games/1195/servers';

function buildHeaders(targetUrl) {
  return {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': 'vi-VN,vi;q=0.9,en;q=0.8',
    Referer: targetUrl,
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
  };
}

function normalizeServerItem(item) {
  if (!item || typeof item !== 'object') return null;

  const id = String(
    item.id ?? item.server_id ?? item.serverId ?? item.value ?? item.code ?? ''
  ).trim();
  const name = String(
    item.name ?? item.server_name ?? item.serverName ?? item.label ?? id
  ).trim();

  if (!id || !name) return null;
  return { id, name };
}

function dedupeServers(list) {
  const seen = new Map();
  for (const item of list) {
    const norm = normalizeServerItem(item);
    if (!norm) continue;
    const key = norm.id.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, norm);
    }
  }
  return Array.from(seen.values());
}

/**
 * Fetch current server list from Funtap API.
 * @param {{ targetUrl?: string, apiUrl?: string }} options
 * @returns {Promise<{ servers: Array<{id: string, name: string}>, source: string }>}
 */
export async function fetchServerList(options = {}) {
  const targetUrl = options.targetUrl || process.env.TARGET_URL || DEFAULT_TARGET_URL;
  const apiUrl = options.apiUrl || process.env.FUNTAP_API_URL || DEFAULT_API_URL;

  const res = await fetch(apiUrl, {
    method: 'GET',
    headers: buildHeaders(targetUrl),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Funtap API (${apiUrl}) trả về lỗi HTTP ${res.status}: ${body.slice(0, 200)}`);
  }

  const json = await res.json();
  const rawList = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.servers)
        ? json.servers
        : [];

  const servers = dedupeServers(rawList);
  return { servers, source: apiUrl };
}
