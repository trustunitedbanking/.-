/* Firebase Cloud Function: sends a phone notification when money moves or a security alert is added.
   Put this in functions/index.js, run `npm i firebase-functions firebase-admin`, then `firebase deploy --only functions`.
   Needs the Firebase Blaze plan. Set `region` to your Firestore location. */
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');
admin.initializeApp();

const money = n => '£' + Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

exports.tuPush = onDocumentWritten({ document: 'bank/state', region: 'europe-west2' }, async e => {
  const before = e.data.before.data() || {}, after = e.data.after.data() || {};
  for (const k of Object.keys(after)) {
    if (!k.startsWith('cust_') || after[k] === before[k] || !before[k]) continue;
    let n, o;
    try { n = JSON.parse(after[k]); o = JSON.parse(before[k]); } catch (_) { continue; }
    const tokens = Object.values(n.push || {}).map(x => x.t).filter(Boolean);
    if (!tokens.length) continue;
    let title, body;
    if ((n.tx || []).length > (o.tx || []).length) {
      const t = n.tx[0]; title = t.a > 0 ? 'Money received' : 'Payment sent'; body = money(t.a) + ' · ' + t.n;
    } else if ((n.ev || []).length > (o.ev || []).length) {
      title = 'Security alert'; body = n.ev[0].x;
    } else continue;
    await admin.messaging().sendEachForMulticast({ tokens, data: { title, body, tag: 'tu' + Date.now() }, webpush: { headers: { Urgency: 'high' } } });
  }
});
