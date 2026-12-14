/* Home · o diagrama do CMO se monta uma vez, em menos de dois segundos, quando entra na tela */
(function(){
  var box = document.getElementById('diagrama');
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var ez = function(v){ v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  function set(t){
    box.style.setProperty('--a2', ez(t / 0.35).toFixed(4));
    box.style.setProperty('--a3', ez((t - 0.25) / 0.35).toFixed(4));
    box.style.setProperty('--a4', ez((t - 0.5) / 0.5).toFixed(4));
  }
  set(0);
  var io = new IntersectionObserver(function(es){
    if (!es[0].isIntersecting) return; io.disconnect();
    var t0 = performance.now();
    (function step(now){ var t = Math.min(1, (now - t0) / 1700); set(t); if (t < 1) requestAnimationFrame(step); })(t0);
  }, {threshold:0.35});
  io.observe(box);
})();
