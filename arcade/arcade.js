// Comune ai giochi arcade: propone come nickname il nome del profilo della festa.
// I record restano solo su questo telefono e non entrano nella classifica della festa.
(function () {
  var nome = '';
  try {
    var p = JSON.parse(localStorage.getItem('laurea.profilo') || 'null');
    if (p && typeof p.name === 'string') nome = p.name.trim().slice(0, 12);
  } catch (e) { /* profilo assente o rovinato */ }
  if (!nome) return;
  ['bs-nick', 'tdl-nick', 'arc-nick'].forEach(function (k) {
    try { if (!localStorage.getItem(k)) localStorage.setItem(k, nome); } catch (e) { /* memoria bloccata */ }
  });
})();
