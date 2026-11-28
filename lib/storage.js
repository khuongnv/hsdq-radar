import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_TARGET_URL } from './fetcher.js';

export const DATA_FILE_PATH = path.resolve(process.cwd(), 'data', 'servers.json');

export async function readServerHistory(filePath = DATA_FILE_PATH) {
  try {
    const raw = await readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      targetUrl: parsed.targetUrl || DEFAULT_TARGET_URL,
      lastCheckedAt: parsed.lastCheckedAt || null,
      totalServers: Array.isArray(parsed.servers) ? parsed.servers.length : 0,
      servers: Array.isArray(parsed.servers) ? parsed.servers : [],
    };
  } catch {
    return {
      targetUrl: DEFAULT_TARGET_URL,
      lastCheckedAt: null,
      totalServers: 0,
      servers: [],
    };
  }
}

/**
 * Merge newly fetched servers into existing history.
 * Returns updated history object + list of newly discovered servers.
 */
export function mergeServers(history, fetchedServers, nowIso = new Date().toISOString()) {
  const existingMap = new Map(
    (history.servers || []).map((s) => [String(s.id).toLowerCase(), s])
  );

  const newServers = [];
  for (const s of fetchedServers) {
    const key = String(s.id).toLowerCase();
    if (!existingMap.has(key)) {
      const entry = {
        id: s.id,
        name: s.name,
        detectedAt: nowIso,
      };
      existingMap.set(key, entry);
      newServers.push(entry);
    }
  }

  // Sort newest detected first
  const mergedList = Array.from(existingMap.values()).sort(
    (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
  );

  return {
    newServers,
    updatedHistory: {
      targetUrl: history.targetUrl || DEFAULT_TARGET_URL,
      lastCheckedAt: nowIso,
      totalServers: mergedList.length,
      servers: mergedList,
    },
  };
}

export async function writeServerHistory(history, filePath = DATA_FILE_PATH) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(history, null, 2) + '\n', 'utf8');
}
