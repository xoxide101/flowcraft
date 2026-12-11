// Where the boards live (the Craft way): a guest's boards stay in this browser; logged in with the Craft account,
// each user has their own boards: kept in this browser under their user ID AND on the site's account server
// (AccountCraft, per app), so they follow the user to any computer. Each board is its own saved item (the account keeps
// at most 4 MB an item); 'workspace' holds the order, the open board and when it was saved.
//   APP: 'netcraft' or 'flowcraft' (the account's per-app shelf). Same module in both apps.
//   userId()                 '' for a guest, else the account's user ID
//   localName(base)          base for a guest, base + '.u<id>' logged in (this browser keeps each user apart)
//   pushAccount(boards, active)   after a save: sends what changed (a few seconds later, in one go)
//   pullAccount(localSavedAt)     on start: the account's boards if they are newer than this browser's, else null
//   onAccountChange(fn)      login / logout (here or in another Craft tab or app)
export function craftStore(APP) {
  const A = () => (window.CraftAccount && window.CraftAccount.user && window.CraftAccount.user() ? window.CraftAccount : null);
  const userId = () => { const u = A()?.user(); return u ? String(u.id ?? u.name ?? '') : ''; };
  const localName = (base) => (userId() ? `${base}.u${userId()}` : base);
  const needs = () => window.CraftNeeds;
  const sums = new Map();   // board id → what was last sent (length + a quick hash): unchanged boards are not sent again
  let sent = null, timer = 0, busy = false, again = false, last = null;   // (last: the newest boards to send)
  const quick = (s) => { let h = 0; for (let i = 0; i < s.length; i += 97) h = (h * 31 + s.charCodeAt(i)) | 0; return `${s.length}:${h}`; };

  async function sendNow(boards, active) {
    const acct = A(); if (!acct) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      if (!sent) { try { sent = new Set(((await acct.get(APP, 'workspace')) || {}).order || []); } catch { sent = new Set(); } }
      const order = [], tooBig = [];
      for (const b of boards) {
        const json = JSON.stringify(b), q = quick(json);
        if (json.length > 3_900_000) { tooBig.push(b.name || b.id); continue; }
        order.push(b.id);
        if (sums.get(b.id) === q) continue;
        await acct.put(APP, `board ${b.id}`, b); sums.set(b.id, q);
      }
      for (const id of sent) if (!order.includes(id)) { try { await acct.remove(APP, `board ${id}`); } catch { /* already gone */ } sums.delete(id); }
      await acct.put(APP, 'workspace', { order, active, savedAt: Date.now() });
      sent = new Set(order);
      needs()?.ok(`${APP}-account`);
      if (tooBig.length) needs()?.warn(`${APP}-account-size`, { what: `Keeping ${tooBig.join(', ')} in your account`, needs: 'a board under 4 MB (big pictures make it bigger)',
        fix: 'that board stays in this browser only: make its pictures smaller, or save it to My files' });
      else needs()?.ok(`${APP}-account-size`);
    } catch (e) {
      needs()?.warn(`${APP}-account`, { what: 'Saving your boards to your account', needs: 'the account server (AccountCraft) on this site', why: (e && e.message) || 'no answer',
        fix: 'your boards are still kept in this browser; when the account server answers again they are sent (log in again if it asks)' });
    } finally {
      busy = false;
      if (again) { again = false; setTimeout(() => last && sendNow(...last), 500); }
    }
  }
  function pushAccount(boards, active) {
    if (!A()) return;
    last = [boards, active]; clearTimeout(timer); timer = setTimeout(() => sendNow(...last), 2500);
  }
  async function pullAccount(localSavedAt) {
    const acct = A(); if (!acct) return null;
    try {
      const ws = await acct.get(APP, 'workspace');
      needs()?.ok(`${APP}-account`);
      if (!ws || !Array.isArray(ws.order) || !ws.order.length || Number(ws.savedAt || 0) <= Number(localSavedAt || 0)) { sent = new Set((ws && ws.order) || []); return null; }
      const boards = [];
      for (const id of ws.order) { const b = await acct.get(APP, `board ${id}`); if (b && Array.isArray(b.items)) { boards.push(b); sums.set(b.id, quick(JSON.stringify(b))); } }
      sent = new Set(ws.order);
      return boards.length ? { boards, active: Number(ws.active) || 0, savedAt: Number(ws.savedAt) } : null;
    } catch (e) {
      needs()?.warn(`${APP}-account`, { what: 'Your boards from your account', needs: 'the account server (AccountCraft) on this site', why: (e && e.message) || 'no answer',
        fix: 'showing what this browser has; reload when the account server answers (log in again if it asks)' });
      return null;
    }
  }
  function onAccountChange(fn) {
    let was = userId();
    window.addEventListener('craft-account', () => { const now = userId(); if (now !== was) { was = now; fn(now); } });
  }
  return { userId, localName, pushAccount, pullAccount, onAccountChange };
}
