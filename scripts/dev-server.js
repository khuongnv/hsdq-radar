#!/usr/bin/env node
/**
 * Zero-dependency local dev server for testing frontend + API endpoints.
 * Run: npm run dev
 */

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import historyHandler from '../api/history.js';
import checkHandler from '../api/check.js';

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function wrapResponse(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };
  return res;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  req.query = Object.fromEntries(url.searchParams.entries());
  wrapResponse(res);

  if (url.pathname === '/api/history') {
    return historyHandler(req, res);
  }
  if (url.pathname === '/api/check') {
    return checkHandler(req, res);
  }

  let filePath = path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
  try {
    const content = await readFile(filePath);
    const ext = path.extname(filePath);
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.end(content);
  } catch {
    res.statusCode = 404;
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
