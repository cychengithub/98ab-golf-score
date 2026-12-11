const ADMIN_PIN = '9898';
const STATE_SHEET = '_StateJSON';
const HANDICAP_SHEET = '最新差點表';
const HISTORY_SHEET = '賽事紀錄';

function doGet(e) {
  return jsonResponse_({ ok: true, requirePin: ADMIN_PIN !== '', state: getState_() });
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    if (ADMIN_PIN !== '' && String(payload.pin || '') !== String(ADMIN_PIN)) {
      return jsonResponse_({ ok: false, error: '管理密碼錯誤，未儲存' });
    }
    if (!payload.state || !Array.isArray(payload.state.players) || !Array.isArray(payload.state.events)) {
      return jsonResponse_({ ok: false, error: '資料格式錯誤' });
    }
    saveState_(payload.state);
    syncReadableSheets_(payload.state);
    return jsonResponse_({ ok: true });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function getState_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STATE_SHEET);
  if (!sheet) return null;
  const raw = sheet.getRange('A1').getValue();
  return raw ? JSON.parse(raw) : null;
}

function saveState_(state) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(STATE_SHEET);
  if (!sheet) { sheet = ss.insertSheet(STATE_SHEET); sheet.hideSheet(); }
  sheet.getRange('A1').setValue(JSON.stringify(state));
  sheet.getRange('A2').setValue('最後更新：' + new Date().toLocaleString('zh-TW'));
}

function syncReadableSheets_(state) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let hSheet = ss.getSheetByName(HANDICAP_SHEET) || ss.insertSheet(HANDICAP_SHEET);
  hSheet.clearContents();
  const hRows = [['編號', '隊員姓名', '目前差點'], ...state.players.map((p, i) => [i + 1, p.name, Number(p.handicap)])];
  hSheet.getRange(1, 1, hRows.length, 3).setValues(hRows);

  let eSheet = ss.getSheetByName(HISTORY_SHEET) || ss.insertSheet(HISTORY_SHEET);
  eSheet.clearContents();
  const eRows = [['日期', '球場', '隊員', '總桿', '淨桿', '名次', '差點調整', '賽後新差點']];
  state.events.forEach(ev => {
    Object.entries(ev.scores || {}).forEach(([name, s]) => {
      eRows.push([ev.date || '', ev.course || '', name, s.gross ?? '', s.net ?? '', s.rank ?? '', s.adj ?? '', s.new_hcp ?? '']);
    });
  });
  eSheet.getRange(1, 1, eRows.length, 8).setValues(eRows);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
