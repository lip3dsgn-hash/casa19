/* Insights · filtro simples por tema */
(function(){
  var chips = [].slice.call(document.querySelectorAll('.chips button'));
  var items = [].slice.call(document.querySelectorAll('#lista > li'));
  var vazio = document.getElementById('vazio');
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      var t = c.dataset.tema, n = 0;
      chips.forEach(function(o){ o.setAttribute('aria-pressed', o === c); });
      items.forEach(function(li){ var ok = !t || li.dataset.tema === t; li.hidden = !ok; if (ok){ n++; li.classList.add('on'); } });
      vazio.hidden = n > 0;
    });
  });
})();
