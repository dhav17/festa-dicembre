// Schermata principale: la tua serata (posizione e confetti), giochi, medaglie e sezioni per la festeggiata
import { h, confettoIcon } from '../dom.js';
import { icon } from '../icons.js';
import { state, go } from '../state.js';
import { framed, soundToggle } from '../shell.js';
import { stagger, countUp } from '../motion.js';
import { medalShelf, MEDALS } from '../medals.js';
import * as api from '../api.js';

// Etichetta di avanzamento: un pallino per domanda (pieni quelli fatti) oppure "Fatto".
// Con più di 5 domande i pallini non stanno nella tessera: resta solo il numero
function progress(done, total) {
  if (done >= total) {
    return h('span', { class: 'stato-tessera finito' }, icon('check'), 'Fatto');
  }
  return h('span', { class: 'stato-tessera', 'aria-label': `${done} domande su ${total}` },
    total > 5 ? null : h('span', { class: 'stato-pallini', 'aria-hidden': 'true' },
      Array.from({ length: total }, (_, i) => h('span', { class: i < done ? 'pieno' : '' }))),
    h('span', { class: 'stato-numeri', 'aria-hidden': 'true' }, `${done}/${total}`));
}

function tile(href, iconName, title, desc, extra, cls = '') {
  return h('a', { class: `tessera ${cls}`.trim(), href, 'data-entra': true },
    h('span', { class: 'tessera-testa' },
      h('span', { class: 'tessera-icona' }, icon(iconName)),
      extra),
    h('span', { class: 'tessera-testi' },
      h('span', { class: 'tessera-titolo' }, title),
      h('span', { class: 'tessera-desc' }, desc)));
}

// Disegna la schermata con i dati del profilo che riceve
function build(me) {
  const list = api.games();

  const pointsEl = h('span', { class: 'serata-num' }, '0');
  const rankEl = h('span', { class: 'serata-num' }, '–');

  const node = framed('menu', 'La festa',
    h('section', { class: 'pagina' },
      h('div', { class: 'saluto-riga', 'data-entra': true },
        h('p', { class: 'saluto' }, `Ciao, ${me.name}`),
        soundToggle()),
      h('div', { class: 'serata', 'data-entra': true },
        h('div', { class: 'serata-dato' },
          h('span', { class: 'serata-etichetta' }, 'Posizione'),
          h('span', { class: 'serata-valore' }, rankEl, h('span', { class: 'serata-su' }, `su ${me.players}`))),
        h('span', { class: 'serata-divisore', 'aria-hidden': 'true' }),
        h('div', { class: 'serata-dato' },
          h('span', { class: 'serata-etichetta' }, 'Confetti'),
          h('span', { class: 'serata-valore' }, confettoIcon(), pointsEl))),

      h('h2', { class: 'sezione', 'data-entra': true }, 'Giochi'),
      h('div', { class: 'tessere' },
        list.map((g, i) => tile(`#/gioco/${g.id}`, g.icon, i === 0 ? g.title : g.short, g.desc,
          progress(me.progress[g.id].done, me.progress[g.id].total), i === 0 ? 'tessera-grande' : '')),
        state.config?.ordine ? tile('#/ordine', 'ordine', 'In ordine di età', 'Dalla più piccola alla più grande.',
          progress(me.orderDone ? 1 : 0, 1)) : null),

      // Arcade: pagine a parte, record solo su questo telefono (non contano per il podio)
      h('div', { class: 'sezione-riga', 'data-entra': true },
        h('h2', { class: 'sezione' }, 'Arcade'),
        h('span', { class: 'sezione-nota' }, 'Fuori classifica')),
      h('div', { class: 'tessere' },
        tile('arcade/bulldog.html', 'fulmine', 'Bulldog Samurai', 'Sali sulla pagoda e salva la principessa.'),
        tile('arcade/torre.html', 'ordine', 'Torre di libri', 'Impila i libri più in alto che puoi.'),
        tile('arcade/acchiappa.html', 'bersaglio', 'Eren acchiappa tutto', 'Palline e biscotti al volo, niente ciabatte.'),
        tile('arcade/coccole.html', 'stella', 'Coccole a Eren', 'Toccalo quando spunta. Il gatto no!'),
        tile('arcade/corsa.html', 'alloro', 'Corsa al traguardo', 'Salta libri e sveglie fino alla laurea.'),
        tile('arcade/tocco.html', 'corona', 'Lancio del tocco', 'Lancia il cappello, Eren lo prende.')),

      h('div', { class: 'sezione-riga', 'data-entra': true },
        h('h2', { class: 'sezione' }, 'Medaglie'),
        h('span', { class: 'sezione-nota' }, `${me.badges.length} di ${MEDALS.length}`)),
      h('div', { 'data-entra': true }, medalShelf(me.badges)),

      h('h2', { class: 'sezione', 'data-entra': true }, 'Per la festeggiata'),
      h('div', { class: 'tessere' },
        tile('#/foto', 'foto', 'Caccia fotografica', 'Le foto le vedrà solo lei.'),
        tile('#/dediche', 'dedica', 'Una dedica', 'Due righe che le resteranno.'))));

  return { node, pointsEl, rankEl };
}

// La schermata compare subito con i dati già noti; intanto si chiedono al server quelli nuovi
// e, se sono cambiati (punti, posizione, giochi fatti), si ridisegna senza animazioni
export async function viewHome() {
  const prima = state.me || (state.me = await api.me(state.profile.token));
  const view = build(prima);
  let attiva = true;
  let attuale = view.node;
  return {
    node: view.node,
    after() {
      stagger(view.node);
      countUp(view.pointsEl, 0, prima.points, 1100);
      countUp(view.rankEl, prima.players, prima.rank, 1100);
      api.me(state.profile.token).then((me) => {
        const cambiato = JSON.stringify(me) !== JSON.stringify(state.me);
        state.me = me;
        if (!attiva || !cambiato || !attuale.isConnected) return;
        const nuova = build(me);
        nuova.pointsEl.textContent = String(me.points);
        nuova.rankEl.textContent = String(me.rank);
        attuale.replaceWith(nuova.node);
        attuale = nuova.node;
      }, (err) => {
        // Profilo cancellato nel frattempo: si ricarica la schermata, che mostra il messaggio giusto
        if (attiva && err && err.code === 'PROFILO_SCONOSCIUTO') { state.me = null; go('menu'); }
      });
    },
    cleanup() { attiva = false; },
  };
}
