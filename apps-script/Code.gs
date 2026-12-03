/**
 * Albin & Greeshma: RSVP collector + dashboard for Google Sheets.
 *
 * Paste this whole file into Extensions → Apps Script of the RSVP spreadsheet.
 * Full step-by-step instructions are in SETUP.md at the root of the website project.
 *
 * 1. Change SHARED_SECRET below to the same value you put in RSVP_SECRET on Vercel.
 * 2. Run setup() once from the editor (it asks for permission the first time).
 * 3. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 *    Copy the /exec URL into RSVP_SCRIPT_URL on Vercel.
 */

const SHARED_SECRET = 'CHANGE-ME-to-a-long-random-string';

const RESPONSES = 'Responses';
const DASHBOARD = 'Dashboard';
const HEADERS = ['Submitted At', 'Name', 'Attending', 'Guests', 'Message', 'Response ID', 'Last Updated'];
const TZ = 'Asia/Kolkata';

const C = {
  title: '#2e2a2b',
  accent: '#8a2335',
  accentSoft: '#f2dde0',
  decline: '#c9b8a6',
  card: '#f6f3ec',
  border: '#d9cdb3',
  muted: '#5b6579',
};

/* ------------------------------------------------------------------ */
/* Web app endpoints                                                    */
/* ------------------------------------------------------------------ */

function doGet() {
  return json_({ ok: true, message: 'RSVP endpoint is live.' });
}

function doPost(e) {
  let data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Bad JSON' });
  }

  if (!SHARED_SECRET || data.secret !== SHARED_SECRET) {
    return json_({ ok: false, error: 'Not allowed' });
  }

  const name = String(data.name || '').trim().slice(0, 80);
  const attending = data.attending === 'Yes' ? 'Yes' : data.attending === 'No' ? 'No' : '';
  const guests = attending === 'Yes' ? Math.max(1, Math.min(20, parseInt(data.guests, 10) || 1)) : 0;
  const message = String(data.message || '').trim().slice(0, 500);
  const id = String(data.id || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64);

  if (name.length < 2 || !attending || !id) {
    return json_({ ok: false, error: 'Missing fields' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = responsesSheet_();
    const now = new Date();
    const last = sheet.getLastRow();

    // Same browser answering again → update that row instead of adding a duplicate
    let row = -1;
    if (last > 1) {
      const ids = sheet.getRange(2, 6, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (ids[i][0] === id) {
          row = i + 2;
          break;
        }
      }
    }

    // Leading apostrophe stops names or notes starting with = + - @ being treated as formulas
    const safe = (s) => (/^[=+\-@]/.test(s) ? "'" + s : s);

    if (row > 0) {
      sheet.getRange(row, 2, 1, 6).setValues([[safe(name), attending, guests, safe(message), id, now]]);
    } else {
      sheet.appendRow([now, safe(name), attending, guests, safe(message), id, now]);
    }
    return json_({ ok: true, updated: row > 0 });
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* One-time setup                                                       */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('RSVP')
    .addItem('Rebuild dashboard', 'setup')
    .addItem('Add a test response', 'addTestResponse')
    .addItem('Clear test responses', 'clearTestResponses')
    .addToUi();
}

/** Run once. Safe to run again: it rebuilds the Dashboard tab and leaves responses alone. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TZ);
  responsesSheet_();
  buildDashboard_(ss);
  ss.setActiveSheet(ss.getSheetByName(DASHBOARD));
}

function addTestResponse() {
  const sheet = responsesSheet_();
  const now = new Date();
  sheet.appendRow([now, 'Test Guest (delete me)', 'Yes', 2, 'Testing the RSVP sheet', 'test-' + now.getTime(), now]);
}

/** Removes every row whose name ends in "(delete me)" or whose id starts with "test-". Real replies are untouched. */
function clearTestResponses() {
  const sheet = responsesSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return;
  const rows = sheet.getRange(2, 1, last - 1, 6).getValues();
  let removed = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    const name = String(rows[i][1]);
    const id = String(rows[i][5]);
    if (/\(delete me\)\s*$/i.test(name) || /^test-/i.test(id)) {
      sheet.deleteRow(i + 2);
      removed++;
    }
  }
  SpreadsheetApp.getActiveSpreadsheet().toast(removed + ' test response(s) removed.', 'RSVP', 5);
}

function responsesSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(RESPONSES);
  if (!sh) {
    sh = ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() === 0 ? ss.getSheets()[0].setName(RESPONSES) : ss.insertSheet(RESPONSES);
  }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground(C.title).setFontColor('#ffffff');
  sh.getRange('A:A').setNumberFormat('dd MMM yyyy, hh:mm am/pm');
  sh.getRange('G:G').setNumberFormat('dd MMM yyyy, hh:mm am/pm');
  sh.getRange('D:D').setNumberFormat('0').setHorizontalAlignment('center');
  sh.getRange('C:C').setHorizontalAlignment('center');
  sh.setColumnWidth(1, 170);
  sh.setColumnWidth(2, 220);
  sh.setColumnWidth(5, 320);
  sh.setColumnWidth(6, 120);
  sh.setColumnWidth(7, 170);
  sh.getRange('E:E').setWrap(true);

  // Soft colouring of Yes / No
  const rules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Yes').setBackground(C.accentSoft).setRanges([sh.getRange('C2:C')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('No').setBackground('#f3e6d8').setRanges([sh.getRange('C2:C')]).build(),
  ];
  sh.setConditionalFormatRules(rules);
  return sh;
}

function buildDashboard_(ss) {
  let d = ss.getSheetByName(DASHBOARD);
  if (d) {
    d.getCharts().forEach((c) => d.removeChart(c));
    d.getRange(1, 1, d.getMaxRows(), d.getMaxColumns()).breakApart();
    d.clear();
    d.clearConditionalFormatRules();
  } else {
    d = ss.insertSheet(DASHBOARD, 0);
  }
  d.setHiddenGridlines(true);
  if (d.getMaxColumns() < 14) d.insertColumnsAfter(d.getMaxColumns(), 14 - d.getMaxColumns());

  // Column layout: A spacer, B-I cards and charts, J spacer, K-M helper tables
  d.setColumnWidth(1, 24);
  [140, 160, 90, 70, 115, 115, 115, 115].forEach((w, i) => d.setColumnWidth(i + 2, w));
  d.setColumnWidth(10, 30);
  d.setColumnWidth(11, 170);
  d.setColumnWidth(12, 120);
  d.setColumnWidth(13, 120);

  const R = "'" + RESPONSES + "'!";

  // Title
  d.getRange('B2').setValue("Albin & Greeshma · RSVP Dashboard").setFontSize(20).setFontWeight('bold').setFontColor(C.title);
  d.getRange('B3')
    .setValue('Live replies from the wedding website. Monday, 28 December 2026 · St Mary\'s Lalam Church, Pala')
    .setFontColor(C.muted);
  d.setRowHeight(2, 36);

  // KPI cards (rows 5-8)
  const cards = [
    ['B', 'C', 'TOTAL RSVPS', '=COUNTA(' + R + 'B2:B)'],
    ['D', 'E', 'ATTENDING', '=COUNTIF(' + R + 'C2:C,"Yes")'],
    ['F', 'G', 'TOTAL GUESTS', '=SUMIF(' + R + 'C2:C,"Yes",' + R + 'D2:D)'],
    ['H', 'I', 'DECLINED', '=COUNTIF(' + R + 'C2:C,"No")'],
  ];
  cards.forEach(([a, b, label, f], i) => {
    const lab = d.getRange(a + '5:' + b + '5').merge();
    lab.setValue(label).setFontSize(9).setFontWeight('bold').setFontColor(C.muted).setHorizontalAlignment('center');
    const val = d.getRange(a + '6:' + b + '8').merge();
    val.setFormula(f).setFontSize(30).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle')
      .setFontColor(i === 2 ? C.accent : i === 3 ? '#a57c52' : C.title);
    const box = d.getRange(a + '5:' + b + '8');
    box.setBackground(C.card).setBorder(true, true, true, true, false, false, C.border, SpreadsheetApp.BorderStyle.SOLID);
  });
  d.setRowHeight(4, 12);

  // Helper tables (charts read from these)
  header_(d.getRange('K5:L5'), ['KPI', 'Value']);
  d.getRange('K6:L9').setValues([
    ['Total RSVPs', '=B6'],
    ['Attending (replies)', '=D6'],
    ['Total attending guests', '=F6'],
    ['Declined', '=H6'],
  ]);

  header_(d.getRange('K11:L11'), ['Attendance', 'Replies']);
  d.getRange('K12:L13').setValues([
    ['Attending', '=D6'],
    ['Declined', '=H6'],
  ]);

  header_(d.getRange('K15:M15'), ['Date', 'RSVPs that day', 'Running total']);
  d.getRange('K16').setFormula(
    '=IFERROR(QUERY(' + R + 'A2:B,"select toDate(A), count(B) where A is not null group by toDate(A) label toDate(A) \'\', count(B) \'\'",0),"")'
  );
  d.getRange('M16').setFormula('=ARRAYFORMULA(IF(L16:L="","",SUMIF(ROW(L16:L),"<="&ROW(L16:L),L16:L)))');
  d.getRange('K16:K').setNumberFormat('dd MMM');

  // Donut: attending vs declined replies
  const donut = d.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(d.getRange('K11:L13'))
    .setPosition(10, 2, 0, 10)
    .setOption('title', 'Attendance breakdown')
    .setOption('titleTextStyle', { color: C.title, fontSize: 13, bold: true })
    .setOption('pieHole', 0.55)
    .setOption('colors', [C.accent, C.decline])
    .setOption('legend', { position: 'right', textStyle: { color: C.muted } })
    .setOption('pieSliceText', 'value')
    .setOption('width', 440)
    .setOption('height', 300)
    .setOption('useFirstColumnAsDomain', true)
    .setNumHeaders(1)
    .build();
  d.insertChart(donut);

  // Pacing: running total per day
  const pacing = d.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(d.getRange('K15:K200'))
    .addRange(d.getRange('M15:M200'))
    .setPosition(10, 6, 20, 10)
    .setOption('title', 'RSVP pacing over time')
    .setOption('titleTextStyle', { color: C.title, fontSize: 13, bold: true })
    .setOption('colors', [C.title])
    .setOption('legend', { position: 'none' })
    .setOption('hAxis', { title: 'Date', textStyle: { color: C.muted } })
    .setOption('vAxis', { title: 'Total RSVPs', minValue: 0, textStyle: { color: C.muted } })
    .setOption('width', 470)
    .setOption('height', 300)
    .setNumHeaders(1)
    .build();
  d.insertChart(pacing);

  // Latest replies list under the charts
  d.getRange('B27').setValue('Latest replies').setFontSize(13).setFontWeight('bold').setFontColor(C.title);
  header_(d.getRange('B28:F28'), ['When', 'Name', 'Attending', 'Guests', 'Note']);
  d.getRange('B29').setFormula(
    '=IFERROR(ARRAY_CONSTRAIN(SORT(FILTER({' + R + 'A2:A,' + R + 'B2:B,' + R + 'C2:C,' + R + 'D2:D,' + R + 'E2:E},' + R + 'B2:B<>""),1,FALSE),15,5),"No replies yet")'
  );
  d.getRange('B29:B43').setNumberFormat('dd MMM, hh:mm am/pm');
  d.getRange('B29:F43').setFontColor(C.title).setFontSize(10);
}

function header_(range, values) {
  range.setValues([values]).setFontWeight('bold').setBackground(C.title).setFontColor('#ffffff');
}
