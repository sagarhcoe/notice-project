// Settings (settings.html). Checkbox choices are remembered in this browser.
const boxes = [...document.querySelectorAll('[name=pref]')];
const prefs = store.get('prefs', null);
if (prefs) boxes.forEach((b, i) => b.checked = !!prefs[i]);
boxes.forEach(b => b.onchange = () => store.set('prefs', boxes.map(x => x.checked)));
$('#me').textContent = `${users[ME].name} (${users[ME].office})`;
const Page = { click(t) { if (t.id === 'reset') resetDemo() } };
boot();
