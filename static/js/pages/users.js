// User management (users.html)
const Page = {
  render() { $('#tb').innerHTML = users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.office)}</td></tr>`).join('') },
  click(t) {
    if (t.id === 'au') { $('#uo').innerHTML = offices.map(o => `<option>${esc(o)}</option>`).join(''); $('#uf').hidden = false; $('#un').focus() }
    else if (t.id === 'us') {
      const n = $('#un').value.trim(); if (!n) return;
      users.push({ id: users.length, name: n, office: $('#uo').value, email: n.toLowerCase().replace(/\s+/g, '.') + '@office.gov' });
      save(); $('#un').value = ''; $('#uf').hidden = true; toast('User added'); render();
    }
  }
};
boot();
