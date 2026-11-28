/**
 * Send notifications to a Telegram channel/group via Telegram Bot API.
 */

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatVietnamTime(isoString) {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Send Telegram alert for newly discovered servers.
 * @param {Array<{id: string, name: string, detectedAt: string}>} newServers
 * @param {{ targetUrl?: string, botToken?: string, chatId?: string }} options
 */
export async function sendTelegramNotification(newServers, options = {}) {
  const botToken = options.botToken ?? process.env.TELEGRAM_BOT_TOKEN;
  const chatId = options.chatId ?? process.env.TELEGRAM_CHAT_ID;
  const targetUrl = options.targetUrl ?? process.env.TARGET_URL ?? 'https://nap.funtap.games/dauladailuc3d';
  const radarUrl = options.radarUrl ?? process.env.RADAR_URL ?? 'https://hsdq-radar.vercel.app/';

  if (!botToken || !chatId) {
    console.warn('[Telegram] Thiếu TELEGRAM_BOT_TOKEN hoặc TELEGRAM_CHAT_ID — bỏ qua gửi thông báo.');
    return { sent: false, reason: 'missing_credentials' };
  }

  if (!newServers || newServers.length === 0) {
    return { sent: false, reason: 'no_new_servers' };
  }

  const lines = newServers.map(
    (s) =>
      `🛡️ <b>${escapeHtml(s.name)}</b>\n` +
      `   ├ 🆔 Mã server: <code>${escapeHtml(s.id)}</code>\n` +
      `   └ 🕒 Phát hiện lúc: <b>${escapeHtml(formatVietnamTime(s.detectedAt))}</b>`
  );

  const message = [
    `⚔️🔥 <b>KHAI MỞ MÁY CHỦ MỚI — ĐẤU LA ĐẠI LỤC 3D</b> 🔥⚔️`,
    `<i>“Không có Võ Hồn phế, chỉ có Hồn Sư vô dụng”</i>`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🌟 Radar vừa phát hiện <b>${newServers.length}</b> máy chủ mới xuất hiện trên Đấu La Đại Lục:`,
    ``,
    ...lines,
    ``,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📡 <b>Xem lịch sử &amp; theo dõi trực tiếp:</b> <a href="${escapeHtml(radarUrl)}">hsdq-radar.vercel.app</a>`,
    `💎 <b>Cổng nạp Funtap:</b> <a href="${escapeHtml(targetUrl)}">nap.funtap.games</a>`,
  ].join('\n');

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: [
          [
            { text: '📡 Mở HSDQ Radar', url: radarUrl },
            { text: '💎 Nạp Funtap', url: targetUrl },
          ],
        ],
      },
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(`Telegram API lỗi: ${data.description || res.status}`);
  }

  return { sent: true, messageId: data.result?.message_id };
}
