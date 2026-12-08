// View tracking / reports (tracking.html)
function detail(id) {
  const n = notices.find(x => x.id == id), r = recips(n), offs = [...new Set(r.map(u => u.office))];
  $('#mb').innerHTML = `<h3 style="margin-top:0">${esc(n.title)}</h3><b>By office</b><table class="table table-hover align-middle mb-0">${offs.map(o => { const g = r.filter(u => u.office === o), v = g.filter(u => n.views[u.id] !== undefined).length; return `<tr><td>${esc(o)}</td><td>${v}/${g.length}</td><td><div class="bar"><i style="width:${v / g.length * 100}%"></i></div></td></tr>` }).join('')}</table>
 <b>By user</b><table class="table table-hover align-middle mb-0">${r.map(u => { const v = n.views[u.id]; return `<tr><td>${esc(u.name)}<br><small style="color:var(--mu)">${esc(u.office)}</small></td><td><span class="tag ${v !== undefined ? 'g' : 'u'}">${v !== undefined ? 'Viewed' : 'Not viewed'}</span></td><td>${v || '—'}</td></tr>` }).join('')}</table><p><button class="btn btn-outline-secondary btn-sm" data-x>Close</button></p>`; M().show()
}
const Page = {
  render() {
    $('#tb').innerHTML = notices.map(n => { const t = recips(n).length, v = Object.keys(n.views).length, p = Math.round(v / t * 100); return `<tr><td>${esc(n.title)}<br><small style="color:var(--mu)">${n.ref}</small></td><td>${n.date}</td><td>${v}/${t}</td><td><div class="bar"><i style="width:${p}%"></i></div></td><td><button class="btn btn-outline-secondary btn-sm" data-t="${n.id}">Details</button></td></tr>` }).join('');
  },
  click(t, D) { if (D.t) detail(D.t) }
};
boot();
