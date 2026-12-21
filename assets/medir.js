/* Medição. window.medir(evento, dados) não faz nada se o PostHog não estiver ligado. */
(function () {
  var qs = new URLSearchParams(location.search), utm = new URLSearchParams();
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (qs.get(k)) utm.set(k, qs.get(k)); });
  var origem = utm.get('utm_source') || 'sem-origem';

  window.medir = function (evento, dados, saindo) {
    if (!window.posthog || !window.posthog.capture) return;
    var d = { origem: origem }; for (var k in dados || {}) d[k] = dados[k];
    window.posthog.capture(evento, d, saindo ? { transport: 'sendBeacon', send_instantly: true } : undefined);
  };

  // Nada fica guardado no navegador, então a origem segue no endereço de uma página para a outra.
  document.querySelectorAll('a[href]').forEach(function (a) {
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    utm.forEach(function (v, k) { u.searchParams.set(k, v); });
    a.href = u.href;
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u = new URL(a.href, location.href);
    if (a.classList.contains('pcapa')) window.medir('capa_aberta', { destino: u.pathname }, true);
    else if (u.origin !== location.origin) window.medir('link_externo', { destino: u.hostname }, true);
  });

  var copiar = document.getElementById('copy');
  if (copiar) copiar.addEventListener('click', function () {
    window.medir('prompt_copiado', { pagina: location.pathname, personalizado: document.body.classList.contains('personalizado') });
  });
})();
