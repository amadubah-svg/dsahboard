const { dataHandler } = require('../lib/handler');
module.exports = dataHandler(async () => {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not set in Vercel yet. See SETUP.md, step 2.');
  let creds; try { creds = JSON.parse(raw); } catch (e) { throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the whole contents of the key file.'); }
  return require('../lib/sheets')(creds);
});
