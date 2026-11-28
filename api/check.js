import { fetchServerList } from '../lib/fetcher.js';
import { readServerHistory, mergeServers } from '../lib/storage.js';
import { sendTelegramNotification } from '../lib/telegram.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const history = await readServerHistory();
    const { servers: fetchedServers, source } = await fetchServerList();
    const manualCheckedAt = new Date().toISOString();
    const { newServers, updatedHistory } = mergeServers(history, fetchedServers, manualCheckedAt);

    // Giữ nguyên lastCheckedAt của job tự động 5 phút (không ghi đè bằng lần bấm tay)
    updatedHistory.lastCheckedAt = history.lastCheckedAt;

    let telegramResult = { sent: false, reason: 'no_new_servers' };
    const notify = req.query?.notify === 'true';

    if (notify && newServers.length > 0 && history.servers.length > 0) {
      try {
        telegramResult = await sendTelegramNotification(newServers);
      } catch (tgErr) {
        telegramResult = { sent: false, error: tgErr.message };
      }
    }

    return res.status(200).json({
      ok: true,
      source,
      fetchedCount: fetchedServers.length,
      newServers,
      telegram: telegramResult,
      history: updatedHistory,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
}
