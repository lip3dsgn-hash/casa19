/* Casa | 19 · comportamento comum a todas as páginas */
(function(){
  var root = document.documentElement, body = document.body;
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ZAP = body.dataset.zap || '';          /* número do WhatsApp, só dígitos, com 55 */
  var FORM = body.dataset.form || '';        /* endereço que recebe o formulário */

  /* menu muda de cor sobre fundos escuros */
  var nav = document.querySelector('.nav');
  function navTheme(){
    if (!nav || root.classList.contains('menu-open')) return;
    var els = document.elementsFromPoint(innerWidth / 2, nav.offsetHeight / 2), dark = false;
    for (var i = 0; i < els.length; i++){
      if (nav.contains(els[i])) continue;
      var m = getComputedStyle(els[i]).backgroundColor.match(/[\d.]+/g);
      if (!m || (m.length > 3 && +m[3] === 0)) continue;
      dark = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128; break;
    }
    nav.classList.toggle('on-dark', dark);
  }

  /* menu do celular */
  var burger = document.querySelector('.burger'), sheet = document.getElementById('menu');
  function setMenu(open, kb){
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('b').textContent = open ? 'Fechar' : 'Menu';
    sheet.setAttribute('aria-hidden', !open);
    if (open){ sheet.removeAttribute('inert'); var f = sheet.querySelector('a'); if (f && kb) f.focus(); }
    else { sheet.setAttribute('inert', ''); navTheme(); }
  }
  if (burger && sheet){
    sheet.setAttribute('inert', '');
    burger.addEventListener('click', function(e){ setMenu(!root.classList.contains('menu-open'), e.detail === 0); });
    sheet.addEventListener('click', function(e){ if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', function(e){ if (e.key === 'Escape' && root.classList.contains('menu-open')){ setMenu(false); burger.focus(); } });
    addEventListener('resize', function(){ if (innerWidth > 900 && root.classList.contains('menu-open')) setMenu(false); });
  }

  /* entrada discreta dos blocos */
  var vers = [].slice.call(document.querySelectorAll('.ver'));
  if (!reduce && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
    vers.forEach(function(v){ io.observe(v); });
  } else vers.forEach(function(v){ v.classList.add('on'); });

  /* WhatsApp: liga os links ao número configurado, ou esconde o que depende dele */
  function zapUrl(text){ return 'https://wa.me/' + ZAP + (text ? '?text=' + encodeURIComponent(text) : ''); }
  [].slice.call(document.querySelectorAll('[data-zap-link]')).forEach(function(a){
    if (ZAP){ a.href = zapUrl(a.dataset.zapLink || 'Olá! Vim pelo site da Casa | 19 e gostaria de conversar sobre o meu negócio.'); a.target = '_blank'; a.rel = 'noopener'; }
    else if (a.dataset.zapHide !== undefined) a.hidden = true;
  });
  var fab = document.querySelector('.zap');
  var contact = document.getElementById('contato');
  function fabCheck(){
    if (!fab || !contact) return;
    var r = contact.getBoundingClientRect();
    fab.classList.toggle('hide', r.top < innerHeight * 0.85 && r.bottom > 0);
  }

  /* links que já escolhem o assunto no formulário */
  var sel = document.getElementById('busca');
  [].slice.call(document.querySelectorAll('[data-busca]')).forEach(function(a){
    a.addEventListener('click', function(){ if (sel) sel.value = a.dataset.busca; });
  });
  if (sel && location.hash.indexOf('assunto=') > -1){
    var v = decodeURIComponent(location.hash.split('assunto=')[1] || '');
    [].slice.call(sel.options).forEach(function(o){ if (o.value === v) sel.value = v; });
  }

  /* formulário */
  var f = document.getElementById('ficha');
  if (f){
    var msg = f.querySelector('.msg'), box = f.parentNode;
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var req = [].slice.call(f.querySelectorAll('[required]')), miss = [];
      req.forEach(function(i){ var bad = !i.value.trim(); i.setAttribute('aria-invalid', bad); if (bad) miss.push(i); });
      var zap = f.querySelector('#zap');
      if (zap.value.trim() && zap.value.replace(/\D/g, '').length < 10){ zap.setAttribute('aria-invalid', 'true'); miss.push(zap); }
      if (miss.length){
        msg.className = 'msg err';
        msg.textContent = 'Preencha nome, empresa e um WhatsApp com DDD para retornarmos.';
        miss[0].focus(); return;
      }
      var data = {};
      [].slice.call(f.elements).forEach(function(i){ if (i.name) data[i.name] = i.value.trim(); });
      data.pagina = location.pathname; data.origem = document.referrer || 'direto';
      var btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Enviando…';

      function done(note){
        box.innerHTML = '<p class="ok" role="status" tabindex="-1">Recebemos sua mensagem. Vamos entender o contexto e retornamos para conversar sobre o próximo passo.</p><p>' + note + '</p>';
        box.querySelector('.ok').focus();
      }
      function fail(){
        btn.disabled = false; btn.textContent = 'Enviar';
        msg.className = 'msg err';
        msg.innerHTML = 'Não conseguimos enviar agora. Seus dados continuam aqui.' + (ZAP ? ' Se preferir, <a class="link" href="' + zapUrl('Olá! Sou ' + data.nome + ', da ' + data.empresa + '. ' + (data.desafio || '')) + '" target="_blank" rel="noopener">fale pelo WhatsApp</a>.' : ' Tente de novo em instantes.');
      }
      if (FORM){
        var body = new URLSearchParams(); Object.keys(data).forEach(function(k){ body.append(k, data[k]); });
        fetch(FORM, {method:'POST', body:body, headers:{'Accept':'application/json'}})
          .then(function(r){ if (!r.ok) throw 0; done('Retornamos no mesmo dia útil ou no seguinte.'); })
          .catch(fail);
      } else {
        /* ainda sem destino configurado: prévia do protótipo */
        setTimeout(function(){ done('Prévia do site: o envio será ligado ao e-mail ou CRM da Casa | 19 na publicação.'); }, 500);
      }
    });
    f.addEventListener('input', function(e){ if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.setAttribute('aria-invalid', 'false'); });
  }

  var y = document.getElementById('ano'); if (y) y.textContent = new Date().getFullYear();

  var queued = false;
  function onScroll(){ queued = false; navTheme(); fabCheck(); if (window.casaTick) window.casaTick(); }
  addEventListener('scroll', function(){ if (!queued){ queued = true; requestAnimationFrame(onScroll); } }, {passive:true});
  addEventListener('resize', onScroll);
  addEventListener('load', onScroll);
  onScroll(); setTimeout(navTheme, 400);
})();
