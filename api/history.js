import { readServerHistory } from '../lib/storage.js';

const GITHUB_REPO = process.env.GITHUB_REPO || 'khuongnv/hsdq-radar';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

async function fetchLatestActionRunTime() {
  try {
    const runsUrl = `https://api.github.com/repos/${GITHUB_REPO}/actions/runs?per_page=1&status=completed`;
    const r = await fetch(runsUrl, {
      headers: {
        'User-Agent': 'hsdq-radar',
        Accept: 'application/vnd.github+json',
      },
    });
    if (!r.ok) return null;
    const d = await r.json();
    return d?.workflow_runs?.[0]?.updated_at || null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Đọc song song data/servers.json từ GitHub Raw & thời gian chạy gần nhất của GitHub Actions
    const rawUrl = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/data/servers.json?t=${Date.now()}`;
    const [ghRes, latestRunAt] = await Promise.all([
      fetch(rawUrl, { headers: { 'Cache-Control': 'no-cache' } }),
      fetchLatestActionRunTime(),
    ]);

    const data = ghRes.ok ? await ghRes.json() : await readServerHistory();
    if (latestRunAt) {
      data.lastCheckedAt = latestRunAt;
    }
    return res.status(200).json(data);
  } catch (err) {
    try {
      const history = await readServerHistory();
      return res.status(200).json(history);
    } catch {
      return res.status(500).json({ error: err.message });
    }
  }
}
