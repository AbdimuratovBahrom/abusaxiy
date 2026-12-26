// Регистрация работы без интернета и полоска «нет интернета»
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
  var TEXT = {
    ru: 'Нет интернета — показаны сохранённые данные',
    uz_latn: "Internet yo'q — saqlangan ma'lumotlar ko'rsatildi",
    uz_cyrl: 'Интернет йўқ — сақланган маълумотлар кўрсатилди'
  };
  function lang() {
    return localStorage.getItem('abusaxiy_lang') || localStorage.getItem('shr_lang') || 'ru';
  }
  function update() {
    var bar = document.getElementById('offlineBanner');
    if (navigator.onLine) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'offlineBanner';
      bar.setAttribute('role', 'status');
      bar.style.cssText = 'position:sticky;top:0;z-index:1000;background:#f59e0b;color:#1a1305;' +
        'text-align:center;font-size:14px;padding:6px 10px;font-family:inherit';
      document.body.insertBefore(bar, document.body.firstChild);
    }
    bar.textContent = '📴 ' + (TEXT[lang()] || TEXT.ru);
  }
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  document.addEventListener('DOMContentLoaded', update);
})();
