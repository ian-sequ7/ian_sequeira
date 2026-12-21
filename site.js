// Light and dark mode button in the footer.
// The page follows the device setting until the visitor picks one; the choice is remembered on this device.
(function () {
  var root = document.documentElement;
  var button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  var system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function current() {
    var set = root.getAttribute('data-theme');
    if (set === 'light' || set === 'dark') return set;
    return system && system.matches ? 'dark' : 'light';
  }
  function label() { button.textContent = current() === 'dark' ? 'Light mode' : 'Dark mode'; }
  button.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { window.localStorage.setItem('theme', next); } catch (e) {}
    label();
    document.dispatchEvent(new Event('themechange'));
  });
  if (system && system.addEventListener) system.addEventListener('change', label);
  label();
  button.hidden = false;
})();
