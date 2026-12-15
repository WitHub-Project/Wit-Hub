/** @OnlyCurrentDoc */

// Wit-Hub お問い合わせフォームの受信スクリプト
//
// スプレッドシート「Wit-Hub お問い合わせ管理」に紐づけて（拡張機能 → Apps Script）使います。
// サイトのフォーム（src/pages/contact.astro）から POST された内容を
// 「お問い合わせ一覧」タブの A〜E 列（受付日時・お名前・メールアドレス・種別・内容）に追記し、
// スクリプトの持ち主に通知メールを送ります。F 列以降の管理用の列には書き込みません。
//
// 設置手順は同じフォルダの README.md を参照してください。

// 書き込み先のタブ名
const SHEET_NAME = 'お問い合わせ一覧';

// true のとき、記録のたびにスクリプトの持ち主へ通知メールを送る
const NOTIFY_BY_EMAIL = true;

// 各項目の最大文字数（フォームの maxlength と同じ値）
const MAX_LENGTH = { name: 80, email: 200, topic: 100, message: 4000 };

// 10 分間に受け付ける件数の上限（大量送信でシートやメール送信枠が埋まるのを防ぐ）
const MAX_POSTS_PER_10_MINUTES = 30;

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // 人には見えない入力欄（_gotcha）が埋まっている送信はボットとみなし、記録せずに成功を返す
    if (p._gotcha) return json_({ ok: true });

    const name = clean_(p.name, MAX_LENGTH.name);
    const email = clean_(p.email, MAX_LENGTH.email);
    const topic = clean_(p.topic, MAX_LENGTH.topic);
    const message = clean_(p.message, MAX_LENGTH.message);

    if (!name || !email || !message) return json_({ ok: false, error: 'missing_fields' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ ok: false, error: 'invalid_email' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    let row;
    let receivedAt;
    try {
      const cache = CacheService.getScriptCache();
      const recent = Number(cache.get('recent_posts') || 0);
      if (recent >= MAX_POSTS_PER_10_MINUTES) return json_({ ok: false, error: 'too_many_requests' });
      cache.put('recent_posts', String(recent + 1), 600);

      const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
      if (!sheet) throw new Error('タブが見つかりません: ' + SHEET_NAME);

      receivedAt = new Date();
      row = sheet.getLastRow() + 1;
      const values = [receivedAt, asText_(name), asText_(email), asText_(topic), asText_(message)];
      sheet.getRange(row, 1, 1, 5).setValues([values]);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    if (NOTIFY_BY_EMAIL) {
      // 通知に失敗しても記録は済んでいるので、送信者には成功を返す
      try {
        notify_({ row, receivedAt, name, email, topic, message });
      } catch (err) {
        console.error('通知メールの送信に失敗しました', err);
      }
    }

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  }
}

// ブラウザでウェブアプリの URL を開いたときの動作確認用
function doGet() {
  return json_({ ok: true, message: 'Wit-Hub contact form endpoint' });
}

// 前後の空白を取り、改行をそろえ、最大文字数で切る
function clean_(value, maxLength) {
  const text = String(value == null ? '' : value);
  return text.replace(/\r\n?/g, '\n').trim().slice(0, maxLength);
}

// 先頭に ' を付けて文字列として書き込む。
// 付けないと "=..." が数式に、"00123" が数値に、"1/2" が日付に変換される。
// ' はセルの値には含まれず、画面にも表示されない。
function asText_(value) {
  return value ? "'" + value : '';
}

function notify_(entry) {
  const to = Session.getEffectiveUser().getEmail();
  if (!to) return;

  const spreadsheet = SpreadsheetApp.getActive();
  const sheet = spreadsheet.getSheetByName(SHEET_NAME);
  const url = spreadsheet.getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + entry.row;
  const time = Utilities.formatDate(entry.receivedAt, 'Asia/Tokyo', 'yyyy/MM/dd HH:mm');
  const oneLine = (s) => s.replace(/\s+/g, ' ');
  const subject = '【Wit-Hub】お問い合わせ：' + oneLine(entry.topic || '種別なし') + '（' + oneLine(entry.name) + '）';
  const body = [
    'お問い合わせフォームから新しいお問い合わせが届きました。',
    '',
    '受付日時：' + time,
    '種別：' + (entry.topic || '（なし）'),
    'お名前：' + entry.name,
    'メールアドレス：' + entry.email,
    '',
    '内容：',
    entry.message,
    '',
    '一覧で開く：' + url,
    '',
    '※ このメールに返信すると、お問い合わせをした方のメールアドレス宛てに送られます。',
  ].join('\n');

  MailApp.sendEmail({ to: to, replyTo: entry.email, subject: subject, body: body });
}

function json_(data) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  return output.setMimeType(ContentService.MimeType.JSON);
}
