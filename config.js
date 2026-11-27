// Google Sheet IDs. Override any of them with an environment variable in Vercel (SHEET_BIOLITE etc.).
module.exports = function sources(env) {
  const e = env || process.env;
  return [
    { product: 'Solar Gen', id: e.SHEET_SOLARGEN || '1pXtleWz-1EGG9q9UHFpVSX0BR4yxs1vN', raw: 'Raw Angaza', after: 'Aftersale Data', install: 'Installation Schedule' },
    { product: 'Biolite',   id: e.SHEET_BIOLITE   || '1LdRmtAwlGQASGbqM8pENrQCat1Tjew8f', raw: 'Raw Angaza', after: 'Aftersale Data' },
    { product: 'IONA Fan',  id: e.SHEET_IONA      || '1zHLzHjDTFZnVdDHoTpdDrW_D81hhf-qH', raw: 'Raw Angaza', after: 'Aftersale Data', install: 'Installation Schedule' },
    { product: 'Freezer',   id: e.SHEET_SOLARUN   || '1qga3p6lA8os1YpvM8g0uP2gQZJmwcF6g', raw: 'Raw Angaza', after: 'Aftersale Data' },
    { product: 'Koolboks',  id: e.SHEET_KOOLBOKS  || '11HzO-FpBur4YTuDF-Ui0SDBLtWLCc6Yt', raw: 'Raw Angaza', after: 'Aftersale Data' }
  ];
};
