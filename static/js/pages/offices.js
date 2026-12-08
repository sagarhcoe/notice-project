// Office management (offices.html)
const Page = {
  render() { $('#tb').innerHTML = offices.map(o => `<tr><td>${esc(o)}</td><td>${users.filter(u => u.office === o).length}</td></tr>`).join('') },
  click(t) {
    if (t.id === 'ao') { $('#of').hidden = false; $('#on').focus() }
    else if (t.id === 'os') {
      const n = $('#on').value.trim();
      if (n && !offices.includes(n)) { offices.push(n); save(); $('#on').value = ''; $('#of').hidden = true; toast('Office added'); render() }
    }
  }
};
boot();
