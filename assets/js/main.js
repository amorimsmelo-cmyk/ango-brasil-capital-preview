(function () {
  'use strict';

  /* ---- CONFIGURAÇÃO — preencher com os dados reais --------------------- */
  var CONFIG = {
    whatsapp: '5511997010649',            // ex.: '5511999999999' (só dígitos, com DDI)
    mensagem: 'Olá. Quero saber se minha empresa tem aderência ao mercado angolano e solicitar o diagnóstico.',
    endpoint: 'https://formsubmit.co/ajax/a1c9811d30f9776e9382b85c32b52079',
    obrigado: 'obrigado.html'
  };

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 1. Revelação (com rede de segurança) ---------------------------- */
  var alvos = document.querySelectorAll('.an');

  function mostrarTudo() {
    for (var i = 0; i < alvos.length; i++) alvos[i].classList.add('on');
  }

  if (reduz || !('IntersectionObserver' in window)) {
    mostrarTudo();
  } else {
    try {
      var obs = new IntersectionObserver(function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('on'); obs.unobserve(e.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
      for (var i = 0; i < alvos.length; i++) obs.observe(alvos[i]);
      // rede de segurança: se algo travar, nada fica escondido
      setTimeout(mostrarTudo, 2500);
    } catch (err) {
      mostrarTudo();
    }
  }
  window.addEventListener('load', function () { setTimeout(mostrarTudo, 1200); });

  /* ---- 2. WhatsApp ------------------------------------------------------ */
  // Elementos que só fazem sentido com um número real configurado.
  // Sem número, ficam ocultos — nunca viram link que não leva a lugar nenhum.
  var soComZap = document.querySelectorAll('[data-so-com-zap]');
  var i2;
  if (CONFIG.whatsapp) {
    for (i2 = 0; i2 < soComZap.length; i2++) soComZap[i2].hidden = false;
    var alternativos = document.querySelectorAll('[data-principal-sem-zap]');
    for (i2 = 0; i2 < alternativos.length; i2++) alternativos[i2].className = 'btn btn--linha';
  }
  if (CONFIG.whatsapp) {
    var url = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.mensagem);
    var zaps = document.querySelectorAll('#zap, [data-zap]');
    for (var z = 0; z < zaps.length; z++) {
      zaps[z].href = url; zaps[z].target = '_blank'; zaps[z].rel = 'noopener';
    }
  }

  /* ---- 3. Header e barra fixa ------------------------------------------ */
  var topo = document.getElementById('topo');
  var barra = document.getElementById('barra');
  var marco = document.getElementById('oportunidade');
  var form = document.getElementById('formulario');

  function aoRolar() {
    var y = window.scrollY;
    if (topo) topo.classList.toggle('solido', y > 60);
    if (barra && marco && form) {
      var dentro = y + window.innerHeight > marco.offsetTop + 160;
      var chegou = y + window.innerHeight > form.offsetTop + 200;
      barra.classList.toggle('on', dentro && !chegou);
    }
  }
  var t = false;
  window.addEventListener('scroll', function () {
    if (t) return; t = true;
    requestAnimationFrame(function () { aoRolar(); t = false; });
  }, { passive: true });
  aoRolar();

  /* ---- 4. Formulário em 2 etapas --------------------------------------- */
  var f = document.getElementById('form');
  if (!f) return;

  var et1 = document.getElementById('et1'), et2 = document.getElementById('et2');
  var p1 = document.getElementById('p1'), p2 = document.getElementById('p2');
  var bContinuar = document.getElementById('continuar');
  var bVoltar = document.getElementById('voltar');
  var bEnviar = document.getElementById('enviar');

  var R = {
    nome:     { m: 'Informe o seu nome.',                 t: function (v) { return v.trim().length >= 2; } },
    empresa:  { m: 'Informe o nome da empresa.',          t: function (v) { return v.trim().length >= 2; } },
    contato:  { m: 'Informe um e-mail válido ou um telefone com DDD.',
                t: function (v) { v = v.trim();
                  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) || v.replace(/\D/g, '').length >= 10; } },
    cargo:    { m: 'Informe o seu cargo.',                t: function (v) { return v.trim().length >= 2; } },
    setor:    { m: 'Selecione o setor.',                  t: function (v) { return !!v; } },
    objetivo: { m: 'Selecione o objetivo.',               t: function (v) { return !!v; } },
    prazo:    { m: 'Selecione o prazo.',                  t: function (v) { return !!v; } },
    local:    { m: 'Informe cidade e país.',              t: function (v) { return v.trim().length >= 3; } }
  };

  function erro(id, txt) {
    var c = document.getElementById(id), a = document.getElementById('e-' + id);
    if (!a) return;
    if (txt) { a.textContent = txt; a.classList.add('on'); if (c) c.setAttribute('aria-invalid', 'true'); }
    else { a.textContent = ''; a.classList.remove('on'); if (c) c.removeAttribute('aria-invalid'); }
  }

  function valida(ids) {
    var ok = true, primeiro = null;
    ids.forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      if (!R[id].t(el.value)) { erro(id, R[id].m); ok = false; if (!primeiro) primeiro = el; }
      else erro(id, '');
    });
    if (primeiro) primeiro.focus();
    return ok;
  }

  Object.keys(R).forEach(function (id) {
    var el = document.getElementById(id); if (!el) return;
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
      if (R[id].t(el.value)) erro(id, '');
    });
  });

  bContinuar.addEventListener('click', function () {
    if (!valida(['nome', 'empresa', 'contato'])) return;
    et1.hidden = true; et2.hidden = false;
    p1.classList.remove('on'); p2.classList.add('on');
    document.getElementById('cargo').focus();
  });

  bVoltar.addEventListener('click', function () {
    et2.hidden = true; et1.hidden = false;
    p2.classList.remove('on'); p1.classList.add('on');
    document.getElementById('nome').focus();
  });

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!valida(['cargo', 'setor', 'objetivo', 'prazo', 'local'])) return;
    var c = document.getElementById('consent');
    if (!c.checked) { erro('consent', 'É preciso concordar para prosseguir.'); c.focus(); return; }
    erro('consent', '');

    var dados = {};
    ['nome','empresa','contato','cargo','setor','objetivo','prazo','local'].forEach(function (k) {
      dados[k] = (document.getElementById(k) || {}).value || '';
    });

    bEnviar.disabled = true; bEnviar.textContent = 'Enviando…';
    function ok() { window.location.href = CONFIG.obrigado; }
    function falha() {
      bEnviar.disabled = false; bEnviar.textContent = 'Solicitar meu diagnóstico';
      erro('local', 'Não conseguimos enviar agora. Tente de novo em instantes.');
    }

    if (!CONFIG.endpoint) {
      setTimeout(ok, 450);
      return;
    }

    dados._subject = 'Novo pedido de diagnóstico — ' + (dados.empresa || 'site');
    dados._template = 'table';
    dados._captcha = 'false';

    fetch(CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(dados)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        // só considera enviado quando o serviço confirma de fato
        if (j && String(j.success) === 'true') { ok(); } else { falha(); }
      })
      .catch(falha);
  });
})();
