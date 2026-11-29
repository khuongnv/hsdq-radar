#!/usr/bin/env node
/**
 * CLI script to check for new servers, update data/servers.json,
 * and notify Telegram when new servers appear.
 * Run locally: npm run check
 * Run in CI:   GitHub Actions (.github/workflows/check-servers.yml)
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fetchServerList } from '../lib/fetcher.js';
import { readServerHistory, mergeServers, writeServerHistory } from '../lib/storage.js';
import { sendTelegramNotification } from '../lib/telegram.js';

// Load local .env if present (zero-dependency)
async function loadEnvFile() {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    const content = await readFile(envPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // .env not present (normal in GitHub Actions)
  }
}

async function main() {
  await loadEnvFile();

  if (process.env.TEST_TELEGRAM === 'true') {
    console.log('[Test] Đang gửi tin nhắn test tới Telegram...');
    const sample = [
      {
        id: 'TEST-9999',
        name: 'Global Server TEST (Tin nhắn kiểm tra kết nối)',
        detectedAt: new Date().toISOString(),
      },
    ];
    const result = await sendTelegramNotification(sample);
    if (result.sent) {
      console.log(`[Telegram] Gửi tin nhắn test thành công (message_id: ${result.messageId}).`);
    } else {
      console.error(`[Telegram] Không gửi được tin nhắn test (${result.reason}).`);
      process.exit(1);
    }
    return;
  }

  console.log('[Check] Đang kiểm tra danh sách máy chủ...');
  const history = await readServerHistory();
  const { servers: fetchedServers, source } = await fetchServerList();

  console.log(`[Check] Nguồn: ${source}`);
  console.log(`[Check] Tìm thấy ${fetchedServers.length} máy chủ hiện tại.`);

  if (fetchedServers.length === 0) {
    console.warn(
      '[Check] Cảnh báo: Không trích xuất được máy chủ nào. ' +
        'Nếu trang tải dữ liệu bằng API riêng, hãy cấu hình biến FUNTAP_API_URL.'
    );
    return;
  }

  const isFirstRun = history.servers.length === 0;
  const { newServers, updatedHistory } = mergeServers(history, fetchedServers);

  if (newServers.length === 0) {
    console.log('[Check] Không có máy chủ mới — giữ nguyên data/servers.json (không tạo commit).');
    return;
  }

  await writeServerHistory(updatedHistory);
  console.log(`[Check] Đã cập nhật data/servers.json (tổng: ${updatedHistory.totalServers} máy chủ).`);

  console.log(`[Check] Phát hiện ${newServers.length} máy chủ mới:`);
  for (const s of newServers) {
    console.log(`  + ${s.name} (${s.id})`);
  }

  // On the very first run, avoid spamming Telegram with all existing servers unless FORCE_NOTIFY_FIRST_RUN=true
  if (isFirstRun && process.env.FORCE_NOTIFY_FIRST_RUN !== 'true') {
    console.log(
      '[Check] Lần chạy đầu tiên — đã lưu danh sách gốc vào data/servers.json (bỏ qua gửi Telegram để tránh spam). ' +
        'Từ lần chạy sau, server mới sẽ tự động gửi về Telegram.'
    );
    return;
  }

  const result = await sendTelegramNotification(newServers);
  if (result.sent) {
    console.log(`[Telegram] Đã gửi thông báo thành công (message_id: ${result.messageId}).`);
  }
}

main().catch((err) => {
  console.error('[Error]', err.message);
  process.exit(1);
});
