/**
 * SLIC Christmas Greeting — greeting generation log (Google Apps Script web app).
 *
 * Receives one POST per accepted "Generate My Greeting" tap and appends one row to the
 * "GreetingGenerations" sheet:  From | To | Language | Message | Time
 * The time is created here, in Sri Lankan time (Asia/Colombo), as yyyy-MM-dd HH:mm:ss.
 *
 * Public surface: doPost only (append). There is no doGet, so nobody can read, edit or delete rows.
 * Setup and deployment steps: see README.md in this folder.
 */

/* ===================== configuration ===================== */
const CONFIG = {
  // Spreadsheet ID (the long code in the sheet URL between /d/ and /edit).
  // You can also set it as the Script Property SPREADSHEET_ID instead (Project Settings → Script Properties).
  SPREADSHEET_ID: 'PASTE_YOUR_SPREADSHEET_ID_HERE',
  SHEET_NAME: 'GreetingGenerations',
  HEADERS: ['From', 'To', 'Language', 'Message', 'Time'],
  TIME_ZONE: 'Asia/Colombo',
  TIME_FORMAT: 'yyyy-MM-dd HH:mm:ss',
  MAX_NAME: 30,          // same as the website's To / From fields
  MAX_BODY: 4000,        // bytes; anything larger is rejected
  MAX_MESSAGE: 600,     // characters; the longest wish is about 230
  LANGUAGES: ['English', 'Sinhala', 'Tamil']
};

/* ===================== web app ===================== */
function doPost(e) {
  try {
    const body = e && e.postData ? e.postData.contents || '' : '';
    if (body.length > CONFIG.MAX_BODY) return reply_(false, 'too large');
    const p = (e && e.parameter) || {};

    const from = cleanName_(p.from);
    const to = cleanName_(p.to);
    const language = String(p.language || '');
    const message = cleanText_(p.message, CONFIG.MAX_MESSAGE);
    if (from === null || to === null) return reply_(false, 'invalid name');
    if (CONFIG.LANGUAGES.indexOf(language) < 0) return reply_(false, 'invalid language');
    if (!message) return reply_(false, 'invalid message');

    const time = Utilities.formatDate(new Date(), CONFIG.TIME_ZONE, CONFIG.TIME_FORMAT);
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return reply_(false, 'busy');
    try {
      const sheet = getSheet_();
      // All five cells are written as plain text (format "@" is set on the columns by setupSheet),
      // and names are additionally made formula-safe.
      sheet.appendRow([from, to, language, message, time]);
    } finally {
      lock.releaseLock();
    }
    return reply_(true);
  } catch (err) {
    console.error('doPost failed: ' + (err && err.message)); // no names or messages in the log
    return reply_(false, 'error');
  }
}

/* ===================== one-time setup (run from the editor) ===================== */
function setupSheet() {
  const ss = SpreadsheetApp.openById(spreadsheetId_());
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, CONFIG.HEADERS.length).setValues([CONFIG.HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  // plain text for every column, so nothing is ever read as a formula, number or date
  sheet.getRange(1, 1, sheet.getMaxRows(), CONFIG.HEADERS.length).setNumberFormat('@');
  sheet.setColumnWidth(4, 520);
  console.log('Sheet ready: ' + CONFIG.SHEET_NAME + ' (existing rows kept)');
}

/* ===================== helpers ===================== */
function spreadsheetId_() {
  const fromProps = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  return fromProps || CONFIG.SPREADSHEET_ID;
}
function getSheet_() {
  const ss = SpreadsheetApp.openById(spreadsheetId_());
  if (!ss.getSheetByName(CONFIG.SHEET_NAME)) setupSheet(); // first submission: create the tab and headings
  return ss.getSheetByName(CONFIG.SHEET_NAME);
}
/* optional and trimmed; null when too long. A leading = + - @ is neutralised with an apostrophe. */
function cleanName_(v) { return cleanText_(v, CONFIG.MAX_NAME); }
function cleanText_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
  if (s.length > max) return null;
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function reply_(ok, error) {
  return ContentService.createTextOutput(JSON.stringify(ok ? { ok: true } : { ok: false, error: error }))
    .setMimeType(ContentService.MimeType.JSON);
}
