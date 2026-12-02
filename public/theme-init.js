(function () {
  try {
    var mode = localStorage.getItem('stacktrek_theme') === 'light' ? 'light' : 'dark';
    var root = document.documentElement;
    root.setAttribute('data-theme', mode);
    root.style.backgroundColor = mode === 'dark' ? '#0B0F14' : '#FAF9F6';
    root.style.colorScheme = mode;
  } catch (_) {
    // ignore restricted storage contexts
  }
})();
