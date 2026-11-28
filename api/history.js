import { readServerHistory } from '../lib/storage.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const history = await readServerHistory();
    return res.status(200).json(history);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
