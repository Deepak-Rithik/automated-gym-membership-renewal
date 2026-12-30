/**
 * Automated Gym Membership & Renewal System
 * Google Apps Script starter based on the project showcase PDF.
 *
 * Setup:
 * 1. Link a Google Form to this spreadsheet.
 * 2. Ensure the form question titles match FORM_FIELDS.
 * 3. Run setupGymSystem() once.
 * 4. Add an installable "On form submit" trigger for handleFormSubmit.
 */

const CONFIG = {
  RESPONSE_SHEET_NAME: 'Form Responses 1',
  MEMBERS_SHEET_NAME: 'Members',
  DASHBOARD_SHEET_NAME: 'Dashboard',
  CURRENCY: 'INR',
  EXPIRING_SOON_DAYS: 7,
  PLAN_PRICES: {
    Monthly: 1500,
    Yearly: 14000
  }
};

const FORM_FIELDS = {
  email: 'Email',
  name: 'Name',
  phone: 'WhatsApp No',
  plan: 'Membership Plan',
  startDate: 'Start Date'
};

const MEMBER_HEADERS = [
  'ID', 'Name', 'Phone', 'Joined', 'Expiry', 'Fee', 'Paid',
  'Payment Status', 'Days to Expiry', 'Membership Status', 'Email'
];

/**
 * Run once manually. Creates/repairs the Members and Dashboard tabs.
 */
function setupGymSystem() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const members = getOrCreateSheet_(ss, CONFIG.MEMBERS_SHEET_NAME);
  const dashboard = getOrCreateSheet_(ss, CONFIG.DASHBOARD_SHEET_NAME);

  members.getRange(1, 1, 1, MEMBER_HEADERS.length).setValues([MEMBER_HEADERS]);
  members.setFrozenRows(1);
  members.getRange('D:E').setNumberFormat('dd-mm-yyyy');
  members.getRange('F:G').setNumberFormat('₹#,##0.00');
  members.autoResizeColumns(1, MEMBER_HEADERS.length);

  setupDashboard_(dashboard);
  SpreadsheetApp.flush();
}

/**
 * Installable spreadsheet form-submit trigger.
 * Event values are read by the form's question titles.
 */
function handleFormSubmit(e) {
  if (!e || !e.namedValues) {
    throw new Error('This function must be run by an installable spreadsheet form-submit trigger.');
  }

  const values = e.namedValues;
  const member = {
    email: firstValue_(values[FORM_FIELDS.email]),
    name: firstValue_(values[FORM_FIELDS.name]),
    phone: firstValue_(values[FORM_FIELDS.phone]),
    plan: firstValue_(values[FORM_FIELDS.plan]),
    startDate: parseFormDate_(firstValue_(values[FORM_FIELDS.startDate]))
  };

  validateMember_(member);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateSheet_(ss, CONFIG.MEMBERS_SHEET_NAME);
  ensureMemberHeaders_(sheet);

  const nextRow = sheet.getLastRow() + 1;
  const memberId = nextMemberId_(sheet);
  const fee = CONFIG.PLAN_PRICES[member.plan];
  const expiry = calculateExpiry_(member.startDate, member.plan);

  // Paid starts at zero. Update it only after a payment is actually verified.
  sheet.getRange(nextRow, 1, 1, MEMBER_HEADERS.length).setValues([[
    memberId,
    member.name,
    member.phone,
    member.startDate,
    expiry,
    fee,
    0,
    '',
    '',
    '',
    member.email
  ]]);

  applyMemberFormulas_(sheet, nextRow);
  setupDashboard_(getOrCreateSheet_(ss, CONFIG.DASHBOARD_SHEET_NAME));
  SpreadsheetApp.flush();
}

/**
 * Recalculates status formulas for all existing member rows.
 * Useful after importing legacy spreadsheet records.
 */
function refreshAllMemberStatuses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.MEMBERS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return;

  for (let row = 2; row <= sheet.getLastRow(); row++) {
    applyMemberFormulas_(sheet, row);
  }
  setupDashboard_(getOrCreateSheet_(ss, CONFIG.DASHBOARD_SHEET_NAME));
  SpreadsheetApp.flush();
}

function applyMemberFormulas_(sheet, row) {
  sheet.getRange(row, 8).setFormula(
    `=IF(A${row}="","",IF(G${row}>=F${row},"Paid","Pending"))`
  );
  sheet.getRange(row, 9).setFormula(
    `=IF(A${row}="","",E${row}-TODAY())`
  );
  sheet.getRange(row, 10).setFormula(
    `=IF(A${row}="","",IF(E${row}<TODAY(),"Expired",IF(E${row}<=TODAY()+${CONFIG.EXPIRING_SOON_DAYS},"Expiring Soon","Active")))`
  );
}

function setupDashboard_(sheet) {
  sheet.clear();
  sheet.getRange('A1:B1').merge().setValue('PEAK FITNESS | OWNER DASHBOARD');
  sheet.getRange('A1').setFontWeight('bold').setFontSize(16);
  const rows = [
    ['Metric', 'Value'],
    ['Total members', '=COUNTIF(Members!A2:A501,"<>")'],
    ['Active members', '=COUNTIF(Members!J2:J501,"Active")'],
    ['Expiring soon', '=COUNTIF(Members!J2:J501,"Expiring Soon")'],
    ['Expired members', '=COUNTIF(Members!J2:J501,"Expired")'],
    ['Fees collected', '=SUM(Members!G2:G501)'],
    ['Pending fees', '=SUM(Members!F2:F501)-SUM(Members!G2:G501)']
  ];
  sheet.getRange(3, 1, rows.length, 2).setValues(rows);
  sheet.getRange('A3:B3').setFontWeight('bold');
  sheet.getRange('B8:B9').setNumberFormat('₹#,##0.00');
  sheet.autoResizeColumns(1, 2);
}

function calculateExpiry_(startDate, plan) {
  const months = plan === 'Yearly' ? 12 : 1;
  const date = new Date(startDate.getFullYear(), startDate.getMonth() + months, startDate.getDate());
  date.setDate(date.getDate() - 1);
  date.setHours(12, 0, 0, 0);
  return date;
}

function nextMemberId_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 'M001';

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  let maxId = 0;
  ids.forEach(id => {
    const match = String(id).match(/^M(\d+)$/);
    if (match) maxId = Math.max(maxId, Number(match[1]));
  });
  return `M${String(maxId + 1).padStart(3, '0')}`;
}

function validateMember_(member) {
  if (!member.name || !member.phone || !member.email) {
    throw new Error('Name, WhatsApp number, and email are required.');
  }
  if (!Object.prototype.hasOwnProperty.call(CONFIG.PLAN_PRICES, member.plan)) {
    throw new Error(`Unknown membership plan: ${member.plan}`);
  }
  if (!(member.startDate instanceof Date) || isNaN(member.startDate.getTime())) {
    throw new Error('A valid membership start date is required.');
  }
}

function parseFormDate_(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (!isNaN(parsed.getTime())) {
    parsed.setHours(12, 0, 0, 0);
    return parsed;
  }
  return null;
}

function firstValue_(value) {
  return Array.isArray(value) ? String(value[0] || '').trim() : String(value || '').trim();
}

function getOrCreateSheet_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function ensureMemberHeaders_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, MEMBER_HEADERS.length).setValues([MEMBER_HEADERS]);
    sheet.setFrozenRows(1);
  }
}
