// Reads Google Sheets through the Sheets API using a service account (read-only).
const { JWT } = require('google-auth-library');

function colName(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

module.exports = function makeReader(creds) {
  const auth = new JWT({ email: creds.client_email, key: creds.private_key, scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'] });
  async function get(id, range) {
    const t = await auth.getAccessToken();
    const url = 'https://sheets.googleapis.com/v4/spreadsheets/' + id + '/values/' + encodeURIComponent(range) +
      '?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER&majorDimension=ROWS';
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + (t.token || t) } });
    if (!r.ok) {
      const body = await r.text(); let hint = '';
      if (r.status === 403 || r.status === 404) hint = ' (Is the sheet shared with the service account email, as Viewer?)';
      if (/not supported for this document/i.test(body)) hint = ' (This file is an Excel upload. Open it in Drive and use File > Save as Google Sheets, then use the new sheet ID.)';
      throw new Error('Google Sheets said ' + r.status + ' for ' + range + hint + ' ' + body.slice(0, 160));
    }
    return (await r.json()).values || [];
  }
  return {
    header: async (id, tab) => (await get(id, "'" + tab + "'!1:1"))[0] || [],
    rows: async (id, tab, maxc) => get(id, "'" + tab + "'!A2:" + colName(maxc))
  };
};
