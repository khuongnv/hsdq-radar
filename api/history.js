import { readServerHistory } from '../lib/storage.js';

const GITHUB_REPO = process.env.GITHUB_REPO || 'khuongnv/hsdq-radar';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Ưu tiên đọc trực tiếp data/servers.json mới nhất từ GitHub Raw (không cần Vercel build lại)
    const rawUrl = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/data/servers.json?t=${Date.now()}`;
    const ghRes = await fetch(rawUrl, {
      headers: { 'Cache-Control': 'no-cache' },
    });

    if (ghRes.ok) {
      const data = await ghRes.json();
      return res.status(200).json(data);
    }

    // Fallback đọc file local nếu chạy dev hoặc GitHub Raw tạm thời lỗi
    const history = await readServerHistory();
    return res.status(200).json(history);
  } catch (err) {
    try {
      const history = await readServerHistory();
      return res.status(200).json(history);
    } catch {
      return res.status(500).json({ error: err.message });
    }
  }
}
