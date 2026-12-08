// My notifications (notifications.html)
const Page = {
  render() {
    const l = notices.filter(n => visible(n) && flt.unread[1](n));
    $('#ul').innerHTML = l.length ? l.map(n => `<div class="rw" style="padding:8px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(n.title)}</b><br><small style="color:var(--mu)">${n.date} · ${esc(n.from)}</small></span><button class="btn btn-outline-secondary btn-sm" data-n="${n.id}">Open</button></div>`).join('') : '<p class="empty">You are all caught up.</p>';
    $('#el').innerHTML = emailLog.length ? emailLog.map(x => `<div style="color:var(--mu);font-size:13px">✉ ${esc(x)}</div>`).join('') : '<p style="color:var(--mu)">No emails sent in this session.</p>';
  }
};
boot();
