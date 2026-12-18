// Immagini dei mini arcade (personaggi, oggetti e sfondi disegnati con Gemini, cartella img/).
// Eren è cieco dall'occhio destro: "eren-" guarda a destra e mostra il lato destro (occhio chiuso vicino),
// "erenL-" guarda a sinistra e mostra il lato sinistro (occhio aperto vicino, il destro chiuso in fondo).
// Le due serie sono disegnate a parte: non vanno mai specchiate.
(function () {
'use strict';
// lei: principessa o laureata, scelto dalla pagina con <html data-lei="...">
const STILE = document.documentElement.dataset.lei === 'laureata' ? 'laureata' : 'principessa';

// misure in unità di gioco (lo schermo è largo 180 unità): tutte le pose di una serie hanno la stessa tela
function carica(nome, w, h) {
  const im = new Image();
  im.w = w; im.h = h; im.pronto = false;
  im.onload = () => { im.pronto = true; };
  im.src = 'img/' + nome + '.webp';
  im.svg = im.src; // usato dalle figure della scheda iniziale
  return im;
}

const LEI = {}, EREN = {}, ERENL = {}, O = {};
const K = 1.2; // grandezza dei personaggi sullo schermo (Eren resta circa metà di lei)
const misLei = STILE === 'laureata' ? [29.38, 52.31] : [33.69, 54.15];
// in Corsa (<html data-lato="1">) la laureata è di profilo, rivolta a destra (tranne 'lancio')
const LATO = STILE === 'laureata' && document.documentElement.dataset.lato === '1';
['ferma', 'evviva', 'corsa1', 'corsa2', 'lancio'].forEach((p) => {
  LEI[p] = (LATO && p !== 'lancio') ? carica('laureataLato-' + p, 30.62 * K, 52.15 * K) : carica(STILE + '-' + p, misLei[0] * K, misLei[1] * K);
});
// due pose in più per il ciclo di corsa di profilo (gambe diverse): corsa1 → passo → volo → passo
if (LATO) { LEI.passo = carica('laureataLato-passo', 32.62 * K, 52.15 * K); LEI.volo = carica('laureataLato-volo', 32.62 * K, 52.15 * K); }
['fermo', 'fermo2', 'corsa1', 'corsa2', 'salto', 'felice', 'felice2'].forEach((p) => {
  EREN[p] = carica('eren-' + p, 28.92 * K, 27.08 * K); ERENL[p] = carica('erenL-' + p, 28.92 * K, 27.08 * K);
});
// oggetti: [larghezza in unità, rapporto altezza/larghezza dell'immagine]
const MIS = {
  palla: [11, 1], osso: [17, 0.897], ciabatta: [18, 0.718], sveglia: [13, 1.369], libri1: [16, 0.846], libri2: [21, 0.853],
  tocco: [18, 0.684], gatto: [22, 0.923], cuscino: [40, 0.65], scatola: [30, 1.097], bandiera: [20, 1.155], cuore: [9, 0.88], cuoreVuoto: [9, 0.88],
};
for (const [k, [w, r]] of Object.entries(MIS)) O[k] = carica(k, w, +(w * r).toFixed(2));
// sfondi: misure in pixel delle immagini, li adatta lo schermo (P.cover)
const SF = { castello: carica('sf-castello', 756, 1344), ringhiera: carica('sf-castello-ringhiera', 756, 50), salone: carica('sf-salone', 756, 1344), cortile: carica('sf-cortile', 756, 1344), viale: carica('sf-viale', 3456, 576) };

window.DIS = { LEI, EREN, ERENL, O, SF, STILE };
})();
