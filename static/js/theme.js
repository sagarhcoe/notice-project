// Loaded in <head> so the saved theme applies before the page paints.
(function () {
  var t = null;
  try { t = localStorage.getItem('nb.theme'); } catch (e) { }
  if (!t && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
  if (t) document.documentElement.setAttribute('data-bs-theme', t);
})();
