// Shared shell for every page: sidebar (calendar, quick filters, navigation),
// header, notice modal, toast and global click handling.
// Each page script defines `Page = { render(), click(target, dataset) }` and then calls boot().

const PAGES = {
  board: ['index.html', 'Notice Board'],
  publish: ['publish.html', 'Publish Circular', 1],
  notif: ['notifications.html', 'My Notifications'],
  track: ['tracking.html', 'View Tracking / Reports', 1],
  users: ['users.html', 'User Management', 1],
  offices: ['offices.html', 'Office Management', 2],
  settings: ['settings.html', 'Settings']
};
const PAGE = document.body.dataset.page;
const allowed = k => { const l = PAGES[k][2]; return !l || (l === 1 && canPub()) || (l === 2 && S.role === 'admin') };

const M = () => bootstrap.Modal.getOrCreateInstance(document.getElementById('md'));
function toast(m) { const t = $('#toast'); t.querySelector('.toast-body').textContent = m; bootstrap.Toast.getOrCreateInstance(t, { delay: 2800 }).show() }
// Go to another page, optionally showing a toast once it has loaded.
function go(url, msg) { if (msg) session.set('flash', msg); location.href = url }
function boardUrl(p = {}) { const s = new URLSearchParams(p).toString(); return 'index.html' + (s ? '?' + s : '') }

function renderSide() {
  const d = S.cm, y = d.getFullYear(), m = d.getMonth();
  $('#cm').textContent = d.toLocaleString('en', { month: 'long', year: 'numeric' });
  const first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate(), dates = new Set(notices.map(n => n.date));
  let h = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<span class="h">${x}</span>`).join('') + '<span></span>'.repeat(first);
  for (let i = 1; i <= dim; i++) { const k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(i).padStart(2, '0'); h += `<button data-d="${k}" class="${k === today ? 'td ' : ''}${k === S.date ? 'sel ' : ''}${dates.has(k) ? 'has' : ''}">${i}</button>` }
  $('#cg').innerHTML = h;
  $('#qf').innerHTML = Object.entries(flt).map(([k, v]) => `<button class="it ${S.f === k && PAGE === 'board' && !S.date ? 'on' : ''}" data-f="${k}"><span>${v[0]}</span><span class="cnt">${notices.filter(n => visible(n) && v[1](n)).length}</span></button>`).join('');
  const un = notices.filter(n => flt.unread[1](n)).length;
  $('#nav').innerHTML = Object.entries(PAGES).filter(([k]) => allowed(k)).map(([k, x]) => `<a class="it ${PAGE === k ? 'on' : ''}" href="${x[0]}"><span class="d-flex gap-2 align-items-center">${IC[k]}${x[1]}</span>${k === 'notif' && un ? `<span class="cnt">${un}</span>` : ''}</a>`).join('');
}
function renderHeader() {
  $('#sub').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const u = notices.filter(flt.unread[1]).length;
  $('#bell').innerHTML = IC.bell + (u ? `<b>${u}</b>` : '');
  $('#si').innerHTML = IC.search;
}
function render() { renderSide(); renderHeader(); if (Page.render) Page.render() }

function openN(id) {
  const n = notices.find(x => x.id == id); if (!read(n)) { n.views[ME] = 'just now'; save() }
  const g = (k, v) => `<div><small>${k}</small><div class="fw-semibold">${v}</div></div>`;
  $('#mb').innerHTML = `<div class="rw mb-2"><div class="meta"><span class="tag">${n.type}</span>${n.pri !== 'normal' ? `<span class="tag ${n.pri === 'urgent' ? 'u' : 'i'}">${n.pri}</span>` : ''}</div><button class="btn-close" data-x aria-label="Close"></button></div><h4 class="fw-bold mb-3">${esc(n.title)}</h4><div class="kv">${g('Reference', n.ref)}${g('Published', n.date)}${g('From', esc(n.from))}${g('To', n.to.length ? esc(n.to.join(', ')) : 'All offices')}</div><p class="lead-body">${esc(n.body)}</p><div class="file">${IC.file}<div class="flex-fill"><div class="fw-semibold">${esc(n.file)}</div><small>Official attachment</small></div><button class="btn btn-primary btn-sm" data-dl="${esc(n.file)}">Download</button></div>`;
  M().show(); render()
}

document.addEventListener('click', e => {
  const t = e.target.closest('button,.card'); if (!t) return; const D = t.dataset;
  if (D.d) { if (PAGE === 'board' && Page.setDate) Page.setDate(D.d); else go(boardUrl({ d: D.d })) }
  else if (D.f) { if (PAGE === 'board' && Page.setFilter) Page.setFilter(D.f); else go(boardUrl(D.f === 'all' ? {} : { f: D.f })) }
  else if (D.n) openN(D.n);
  else if ('x' in D) M().hide();
  else if (D.dl) toast('Downloading ' + D.dl + ' (simulated in this prototype)');
  else if (t.id === 'pm') { S.cm = new Date(S.cm.getFullYear(), S.cm.getMonth() - 1, 1); renderSide() }
  else if (t.id === 'nm') { S.cm = new Date(S.cm.getFullYear(), S.cm.getMonth() + 1, 1); renderSide() }
  else if (t.id === 'menu') $('#sb').classList.toggle('on');
  else if (t.id === 'th') { const r = document.documentElement, v = r.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark'; r.setAttribute('data-bs-theme', v); try { localStorage.setItem('nb.theme', v) } catch (err) { } }
  else if (Page.click) Page.click(t, D);
});

function boot() {
  if (!allowed(PAGE)) { location.replace('index.html'); return }
  $('#role').value = S.role;
  // On the board, search filters as you type; on other pages, Enter opens the board with the search.
  if (PAGE === 'board') $('#q').oninput = e => Page.setQuery(e.target.value);
  else $('#q').onkeydown = e => { if (e.key === 'Enter' && e.target.value.trim()) go(boardUrl({ q: e.target.value.trim() })) };
  $('#role').onchange = e => { S.role = e.target.value; store.set('role', S.role); if (!allowed(PAGE)) go('index.html'); else render() };
  $('#md').onclick = e => { if (e.target.id === 'md') M().hide() };
  startBilingual();
  render(); bilingualize();
  const f = session.get('flash', null); if (f) { session.del('flash'); toast(f) }
}
