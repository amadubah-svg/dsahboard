const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { buildData } = require('./build');
const sources = require('./config');

/** Optional password. If DASHBOARD_PASSWORD is set, browsers ask for it (user name can be anything). */
function allowed(req, res) {
  const pw = process.env.DASHBOARD_PASSWORD;
  if (!pw) return true;
  const h = req.headers.authorization || '';
  if (h.startsWith('Basic ')) {
    const given = Buffer.from(h.slice(6), 'base64').toString().split(':').slice(1).join(':');
    const a = crypto.createHash('sha256').update(given).digest(), b = crypto.createHash('sha256').update(pw).digest();
    if (crypto.timingSafeEqual(a, b)) return true;
  }
  res.statusCode = 401;
  res.setHeader('WWW-Authenticate', 'Basic realm="Product Performance Dashboard"');
  res.end('Password required');
  return false;
}

let cache = { t: 0, json: null };
function dataHandler(getReader) {
  return async (req, res) => {
    if (!allowed(req, res)) return;
    try {
      if (!cache.json || Date.now() - cache.t > 60000) {
        const json = JSON.stringify(await buildData(await getReader(), sources(process.env)));
        cache = { t: Date.now(), json };
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(cache.json);
    } catch (e) {
      res.statusCode = 500; res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(String(e && e.message || e));
    }
  };
}
function pageHandler() {
  return (req, res) => {
    if (!allowed(req, res)) return;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(fs.readFileSync(path.join(process.cwd(), 'index.html')));
  };
}
module.exports = { dataHandler, pageHandler };
