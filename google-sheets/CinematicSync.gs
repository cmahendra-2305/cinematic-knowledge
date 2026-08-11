// ============================================================
//  🎬 CINEMATIC KNOWLEDGE — Google Sheets Sync Script
//  Paste this entire file into:
//  Google Sheet → Extensions → Apps Script → Code.gs
// ============================================================

// ────────────────────────────────────────────────────────────
//  ⚙️  CONFIGURATION — Edit these two values
// ────────────────────────────────────────────────────────────
var SERVER_URL = 'https://freefall-unraveled-devotedly.ngrok-free.dev'; // ngrok public tunnel → localhost:5000
var SHEETS_SYNC_KEY = '2P5HY8utrVJQZgpaU0lvFjN3Lyk7oMnD1W9bc6CB'; // Matches SHEETS_SYNC_KEY in .env

// ────────────────────────────────────────────────────────────
//  📌 Add a custom menu to the Google Sheet toolbar
// ────────────────────────────────────────────────────────────
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎬 Cinematic Sync')
    .addItem('⬇️  Pull from MongoDB', 'pullFromMongoDB')
    .addSeparator()
    .addItem('⬆️  Push Videos → MongoDB', 'pushVideos')
    .addItem('⬆️  Push Collaborations → MongoDB', 'pushCollaborations')
    .addSeparator()
    .addItem('ℹ️  About', 'showAbout')
    .addToUi();
}

// ────────────────────────────────────────────────────────────
//  ⬇️  PULL — Fetch all data from MongoDB into Sheets
// ────────────────────────────────────────────────────────────
function pullFromMongoDB() {
  var ui = SpreadsheetApp.getUi();
  try {
    var response = UrlFetchApp.fetch(SERVER_URL + '/api/sheets/sync', {
      method: 'GET',
      headers: { 'x-sheets-key': SHEETS_SYNC_KEY },
      muteHttpExceptions: true
    });

    var code = response.getResponseCode();
    if (code !== 200) {
      ui.alert('❌ Pull Failed', 'Server returned ' + code + ':\n' + response.getContentText(), ui.ButtonSet.OK);
      return;
    }

    var payload = JSON.parse(response.getContentText());
    if (!payload.success) {
      ui.alert('❌ Pull Failed', payload.error, ui.ButtonSet.OK);
      return;
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // Populate each tab
    populateVideosSheet(ss, payload.data.videos);
    populateCollaborationsSheet(ss, payload.data.collaborations);
    populateContactsSheet(ss, payload.data.contacts);

    // Update a "Last Synced" note in a hidden meta sheet
    updateMetaSheet(ss, payload.syncedAt);

    ui.alert('✅ Sync Complete!',
      '📹 Videos: ' + payload.data.videos.length + '\n' +
      '🤝 Collaborations: ' + payload.data.collaborations.length + '\n' +
      '📬 Contacts: ' + payload.data.contacts.length + '\n\n' +
      'Synced at: ' + new Date(payload.syncedAt).toLocaleString(),
      ui.ButtonSet.OK);

  } catch (e) {
    ui.alert('❌ Connection Error', 'Could not reach server.\n\nMake sure your server is running and SERVER_URL is correct.\n\nError: ' + e.message, ui.ButtonSet.OK);
  }
}

// ─── Populate Videos Sheet ───────────────────────────────────
function populateVideosSheet(ss, videos) {
  var sheet = getOrCreateSheet(ss, '📹 Videos');
  sheet.clearContents();

  var headers = ['_id', 'Title', 'Description', 'Category', 'Platform', 'Thumbnail URL', 'Video URL', 'External URL', 'Views', 'Duration', 'Featured', 'Published Date', 'Created At'];
  sheet.appendRow(headers);

  videos.forEach(function(v) {
    sheet.appendRow([
      v._id, v.title, v.description, v.category, v.platform,
      v.thumbnailUrl, v.videoUrl, v.externalUrl,
      v.views, v.duration, v.featured, v.publishedDate, v.createdAt
    ]);
  });

  styleSheet(sheet, headers.length, '#1a1a2e', '#e94560');
  sheet.setColumnWidth(1, 200);  // _id
  sheet.setColumnWidth(2, 250);  // Title
  sheet.setColumnWidth(3, 350);  // Description
  sheet.setColumnWidth(6, 300);  // Thumbnail URL
  sheet.setColumnWidth(7, 300);  // Video URL
  sheet.setFrozenRows(1);
}

// ─── Populate Collaborations Sheet ───────────────────────────
function populateCollaborationsSheet(ss, collaborations) {
  var sheet = getOrCreateSheet(ss, '🤝 Collaborations');
  sheet.clearContents();

  var headers = ['_id', 'Name', 'Company', 'Email', 'Phone', 'Website', 'Campaign Type', 'Budget', 'Platforms', 'Description', 'Delivery Date', 'Status', 'Created At'];
  sheet.appendRow(headers);

  collaborations.forEach(function(c) {
    sheet.appendRow([
      c._id, c.name, c.company, c.email, c.phone, c.website,
      c.campaignType, c.budget, c.platforms, c.description,
      c.deliveryDate, c.status, c.createdAt
    ]);
  });

  styleSheet(sheet, headers.length, '#0d1b2a', '#f4a261');

  // Color-code status column (column 12)
  colorCodeStatusColumn(sheet, 12);

  sheet.setColumnWidth(1, 200);  // _id
  sheet.setColumnWidth(10, 350); // Description
  sheet.setFrozenRows(1);
}

// ─── Populate Contacts Sheet ─────────────────────────────────
function populateContactsSheet(ss, contacts) {
  var sheet = getOrCreateSheet(ss, '📬 Contacts');
  sheet.clearContents();

  var headers = ['_id', 'Name', 'Email', 'Subject', 'Message', 'Is Read', 'Created At'];
  sheet.appendRow(headers);

  contacts.forEach(function(c) {
    sheet.appendRow([c._id, c.name, c.email, c.subject, c.message, c.isRead, c.createdAt]);
  });

  styleSheet(sheet, headers.length, '#1b2838', '#57a3f3');
  sheet.setColumnWidth(5, 400); // Message
  sheet.setFrozenRows(1);

  // Add a note that contacts are read-only
  sheet.getRange('A1').setNote('📬 Contacts are READ-ONLY. Changes here will NOT be pushed to MongoDB.');
}

// ────────────────────────────────────────────────────────────
//  ⬆️  PUSH VIDEOS — Send Sheet edits back to MongoDB
// ────────────────────────────────────────────────────────────
function pushVideos() {
  var ui = SpreadsheetApp.getUi();
  var confirm = ui.alert(
    '⬆️ Push Videos to MongoDB?',
    'This will overwrite MongoDB with the data in the 📹 Videos sheet.\n\nAre you sure?',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('📹 Videos');
  if (!sheet) {
    ui.alert('❌ Error', 'Sheet "📹 Videos" not found. Run Pull first.', ui.ButtonSet.OK);
    return;
  }

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var videos = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[1]) continue; // skip empty rows (no title)
    var obj = {};
    headers.forEach(function(h, idx) { obj[h] = row[idx]; });
    videos.push({
      _id: obj['_id'] || null,
      title: obj['Title'],
      description: obj['Description'],
      category: obj['Category'],
      platform: obj['Platform'],
      thumbnailUrl: obj['Thumbnail URL'],
      videoUrl: obj['Video URL'],
      externalUrl: obj['External URL'],
      views: obj['Views'],
      duration: obj['Duration'],
      featured: obj['Featured']
    });
  }

  pushToServer('/api/sheets/videos', { videos: videos }, 'Videos');
}

// ────────────────────────────────────────────────────────────
//  ⬆️  PUSH COLLABORATIONS — Update status in MongoDB
// ────────────────────────────────────────────────────────────
function pushCollaborations() {
  var ui = SpreadsheetApp.getUi();
  var confirm = ui.alert(
    '⬆️ Push Collaboration Statuses?',
    'This will update the STATUS of collaborations in MongoDB based on the 🤝 Collaborations sheet.\n\nAre you sure?',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('🤝 Collaborations');
  if (!sheet) {
    ui.alert('❌ Error', 'Sheet "🤝 Collaborations" not found. Run Pull first.', ui.ButtonSet.OK);
    return;
  }

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var collaborations = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0]) continue; // skip rows without _id
    var obj = {};
    headers.forEach(function(h, idx) { obj[h] = row[idx]; });
    collaborations.push({
      _id: obj['_id'],
      status: obj['Status']
    });
  }

  pushToServer('/api/sheets/collaborations', { collaborations: collaborations }, 'Collaborations');
}

// ────────────────────────────────────────────────────────────
//  🔧  HELPERS
// ────────────────────────────────────────────────────────────

function pushToServer(endpoint, body, label) {
  var ui = SpreadsheetApp.getUi();
  try {
    var response = UrlFetchApp.fetch(SERVER_URL + endpoint, {
      method: 'POST',
      headers: {
        'x-sheets-key': SHEETS_SYNC_KEY,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify(body),
      muteHttpExceptions: true
    });

    var code = response.getResponseCode();
    var result = JSON.parse(response.getContentText());

    if (code !== 200 || !result.success) {
      ui.alert('❌ Push Failed', 'Server returned ' + code + ':\n' + JSON.stringify(result, null, 2), ui.ButtonSet.OK);
      return;
    }

    var errMsg = result.errors && result.errors.length > 0
      ? '\n\n⚠️ Errors (' + result.errors.length + '):\n' + JSON.stringify(result.errors, null, 2)
      : '';

    ui.alert('✅ Push Complete!',
      label + ' updated: ' + result.processed + errMsg,
      ui.ButtonSet.OK);

  } catch (e) {
    ui.alert('❌ Connection Error', 'Could not reach server.\n\nError: ' + e.message, ui.ButtonSet.OK);
  }
}

function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function styleSheet(sheet, colCount, bgColor, accentColor) {
  var headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange.setBackground(bgColor);
  headerRange.setFontColor(accentColor);
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(11);

  // Alternating row colors for readability
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    for (var r = 2; r <= lastRow; r++) {
      var rowColor = (r % 2 === 0) ? '#f8f9fa' : '#ffffff';
      sheet.getRange(r, 1, 1, colCount).setBackground(rowColor);
    }
  }
}

function colorCodeStatusColumn(sheet, colIndex) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  var statusColors = {
    'New': '#ffeeba',
    'Contacted': '#b8daff',
    'Negotiating': '#ffd6a5',
    'Accepted': '#c3e6cb',
    'Completed': '#a8d8a8',
    'Rejected': '#f5c6cb'
  };

  for (var r = 2; r <= lastRow; r++) {
    var cell = sheet.getRange(r, colIndex);
    var status = cell.getValue();
    if (statusColors[status]) {
      cell.setBackground(statusColors[status]);
      cell.setFontWeight('bold');
    }
  }
}

function updateMetaSheet(ss, syncedAt) {
  var meta = ss.getSheetByName('_Meta');
  if (!meta) {
    meta = ss.insertSheet('_Meta');
    meta.hideSheet();
  }
  meta.clearContents();
  meta.appendRow(['Last Synced', new Date(syncedAt).toLocaleString()]);
  meta.appendRow(['Server URL', SERVER_URL]);
}

function showAbout() {
  SpreadsheetApp.getUi().alert(
    '🎬 Cinematic Knowledge — Sheets Sync',
    'This script syncs your MongoDB database with Google Sheets.\n\n' +
    '⬇️ Pull: Downloads Videos, Collaborations & Contacts from MongoDB\n' +
    '⬆️ Push Videos: Saves your Sheet edits back to MongoDB\n' +
    '⬆️ Push Collaborations: Updates collaboration statuses in MongoDB\n\n' +
    '📬 Contacts tab is READ-ONLY.\n\n' +
    'Server: ' + SERVER_URL,
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}
