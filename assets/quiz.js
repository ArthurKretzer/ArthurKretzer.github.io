/* Quiz antes do prompt: as respostas entram no texto do prompt. Nada é guardado no navegador. */
(function () {
  var caixa = document.getElementById('quiz'), pre = document.getElementById('prompt'), fonte = document.getElementById('quiz-dados');
  if (!caixa || !pre || !fonte) return;
  var q; try { q = JSON.parse(fonte.textContent); } catch (e) { return; }
  var original = pre.textContent, slug = caixa.dataset.prompt, respostas = {}, i = 0;
  function medir(ev, d) { d = d || {}; d.prompt = slug; if (window.medir) window.medir(ev, d); }

  function el(tag, classe, texto) {
    var n = document.createElement(tag); if (classe) n.className = classe; if (texto) n.textContent = texto; return n;
  }
  function lista() {
    return q.perguntas.filter(function (p) { return !p.so_se || !respostas.perfil || p.so_se.indexOf(respostas.perfil.id) > -1; });
  }
  function botao(texto, classe, fn) {
    var b = el('button', classe, texto); b.type = 'button'; b.addEventListener('click', fn); return b;
  }

  function desenha(foco) {
    var ps = lista(), p = ps[i];
    caixa.textContent = '';
    if (i === 0) {
      caixa.appendChild(el('h2', '', q.titulo));
      caixa.appendChild(el('p', 'quiz-texto', q.texto));
    }
    var barra = el('div', 'quiz-barra'), cheio = el('i');
    cheio.style.width = Math.round(100 * i / ps.length) + '%'; barra.appendChild(cheio); caixa.appendChild(barra);
    var h = el('h3', '', p.pergunta); h.tabIndex = -1; caixa.appendChild(h);
    var grade = el('div', 'quiz-opcoes' + (p.opcoes.length > 5 ? ' duas' : ''));
    p.opcoes.forEach(function (o) {
      grade.appendChild(botao(o.texto, 'quiz-op', function () {
        respostas[p.id] = o; medir('quiz_resposta', { pergunta: p.id, resposta: o.id });
        i++; if (i < lista().length) desenha(true); else termina();
      }));
    });
    caixa.appendChild(grade);
    var pe = el('div', 'quiz-pe');
    if (i > 0) pe.appendChild(botao('Voltar', 'quiz-link', function () { i--; delete respostas[lista()[i].id]; desenha(true); }));
    pe.appendChild(botao(q.pular, 'quiz-link', function () { medir('quiz_pulou', { na_pergunta: p.id }); libera(false); }));
    caixa.appendChild(pe);
    if (foco) h.focus({ preventScroll: true });
  }

  function libera(personalizado) {
    document.body.classList.remove('com-quiz');
    document.body.classList.toggle('personalizado', personalizado);
    if (!personalizado) caixa.hidden = true;
  }

  function termina() {
    var ps = lista(), d = {};
    ps.forEach(function (p) { d[p.id] = respostas[p.id].id; });
    medir('quiz_completo', d);
    var frases = ps.map(function (p) { return respostas[p.id].frase; }).filter(Boolean);
    var sobre = 'Sobre mim:\n- ' + frases.join('\n- ') + '\n' +
      (caixa.dataset.uso || 'Use isso para ajustar exemplos, prioridades e linguagem.') + ' As regras do pedido abaixo continuam valendo.\n\n';
    pre.textContent = ''; pre.appendChild(el('mark', '', sobre.trim())); pre.appendChild(document.createTextNode('\n\n' + original));

    caixa.textContent = '';
    var h = el('h2', '', 'Pronto. O prompt já sabe quem você é.'); h.tabIndex = -1; caixa.appendChild(h);
    caixa.appendChild(el('p', 'quiz-texto', 'O começo dele mudou com as suas respostas. Copie no botão abaixo.'));
    var dep = q.depois[respostas.perfil.id] || q.depois.todos;
    var card = el('p', 'quiz-depois', dep.texto + ' '), a = el('a', '', dep.botao);
    a.href = dep.url; a.rel = 'me noopener'; card.appendChild(a); caixa.appendChild(card);
    caixa.appendChild(botao('Refazer', 'quiz-link', function () {
      respostas = {}; i = 0; pre.textContent = original; document.body.classList.remove('personalizado'); document.body.classList.add('com-quiz'); desenha(true);
    }));
    libera(true); h.focus({ preventScroll: true });
    caixa.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  document.body.classList.add('com-quiz'); caixa.hidden = false; desenha(false);
  // medir.js carrega depois deste arquivo: espera a página ficar pronta para contar quem viu o quiz.
  document.addEventListener('DOMContentLoaded', function () { medir('quiz_visto'); });
})();
