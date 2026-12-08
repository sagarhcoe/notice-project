// Notice board (index.html). Filter, date and search live in the URL,
// e.g. index.html?f=unread, index.html?d=2026-12-04, index.html?q=leave
const P = new URLSearchParams(location.search);
S.f = flt[P.get('f')] ? P.get('f') : 'all'; S.date = P.get('d') || null; S.q = P.get('q') || '';
if (S.date) S.cm = new Date(S.date + 'T00:00');
function syncUrl() { const p = {}; if (S.f !== 'all') p.f = S.f; if (S.date) p.d = S.date; if (S.q) p.q = S.q; history.replaceState(null, '', boardUrl(p)) }

function card(n) {
  const r = read(n), t = recips(n).length, v = Object.keys(n.views).length, p = Math.round(v / t * 100);
  return `<div class="card nt ${n.pri}" data-n="${n.id}"><div class="rw"><div class="meta"><span class="tag">${n.type}</span>${n.pri !== 'normal' ? `<span class="tag ${n.pri === 'urgent' ? 'u' : 'i'}">${n.pri}</span>` : ''}${r ? '' : '<span class="tag n">New</span>'}</div><small class="ref">${n.ref}</small></div>
<h3 class="${r ? '' : 'unr'}">${esc(n.title)}</h3><p>${esc(n.body)}</p>
<div class="ft"><span class="org"><i>${esc(n.from.slice(0, 2).toUpperCase())}</i>${esc(n.from)}</span><span>${rel(n.date)}</span><span class="ms-auto">${IC.clip}${esc(n.file.split('.').pop().toUpperCase())}</span></div>
<div><div class="bar"><i style="width:${p}%"></i></div><small class="vl">${v} of ${t} viewed</small></div></div>`
}
function stats() {
  const v = notices.filter(visible), un = v.filter(flt.unread[1]).length, ur = v.filter(n => n.pri === 'urgent').length,
    c = [['Total notices', v.length, IC.file, '--pr', '--pl'], ['Unread', un, IC.mail, '--am', '--al'], ['Urgent', ur, IC.alert, '--rd', '--rl'], ['Published today', v.filter(n => n.date === today).length, IC.clock, '--gn', '--gl']];
  return `<div class="hero"><div><small>Official notices</small><h2>Namaste, ${esc(users[ME].name.split(' ')[0])}</h2><p>You have <b>${un}</b> unread ${un === 1 ? 'notice' : 'notices'}${ur ? ` and <b>${ur}</b> urgent` : ''} awaiting your attention.</p></div>${canPub() ? '<a class="btn btn-gold" href="publish.html">Publish circular</a>' : ''}</div><div class="row g-3 mb-4">` + c.map(x => `<div class="col-6 col-xl-3"><div class="stat" style="--c:var(${x[3]});--cb:var(${x[4]})"><span class="ib">${x[2]}</span><div><div class="n">${x[1]}</div><small>${x[0]}</small></div></div></div>`).join('') + '</div>'
}

const Page = {
  render() {
    let l = notices.filter(n => visible(n) && flt[S.f][1](n));
    if (S.date) l = l.filter(n => n.date === S.date);
    if (S.q) l = l.filter(n => (n.title + n.body + n.ref + n.from).toLowerCase().includes(S.q.toLowerCase()));
    l.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    $('#stats').innerHTML = stats();
    $('#lt').textContent = (S.date ? 'Notices on ' + S.date : flt[S.f][0]) + ' · ' + l.length;
    $('[data-clear]').hidden = !S.date;
    $('#list').innerHTML = l.length ? `<div class="board">${l.map(card).join('')}</div>` : '<div class="empty">No notices found.</div>';
  },
  setDate(d) { S.date = S.date === d ? null : d; syncUrl(); render() },
  setFilter(f) { S.f = f; S.date = null; syncUrl(); render(); $('#sb').classList.remove('on') },
  setQuery(q) { S.q = q; syncUrl(); render() },
  click(t, D) { if ('clear' in D) { S.date = null; syncUrl(); render() } }
};
boot();
if (S.q) { const q = $('#q'); q.value = S.q; q.focus(); q.setSelectionRange(q.value.length, q.value.length) }
