// Publish circular (publish.html)
$('#pr').value = `CIR/082/${100 + notices.length}`;
$('#po').innerHTML = offices.map(o => `<label><input type="checkbox" name="po" value="${esc(o)}">${esc(o)}</label>`).join('');

const Page = {
  click(t) {
    if (t.id !== 'go') return;
    const ti = $('#pt').value.trim(), b = $('#pb').value.trim(); if (!ti || !b) { toast('Please enter a title and details'); return }
    const to = [...document.querySelectorAll('[name=po]:checked')].map(x => x.value), f = $('#pf').files[0];
    const n = { id: Date.now(), ref: $('#pr').value, title: ti, type: $('#py').value, pri: $('#pp').value, date: today, from: users[ME].office, to, body: b, file: f ? f.name : 'no attachment', views: {} };
    notices.unshift(n); const c = recips(n).length; emailLog.unshift(`"${ti}" emailed to ${c} users at ${new Date().toLocaleTimeString()}`);
    save(); go('index.html', 'Published. Email sent to ' + c + ' users');
  }
};
boot();
