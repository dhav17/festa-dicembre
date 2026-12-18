// Collegamento al server vero (Google Apps Script).
// Qui non c'è nessuna risposta giusta né dato della festeggiata: arriva tutto dal server.
// Se SERVER è vuoto (prove sul PC) si usa il server finto in strumenti/.

// Indirizzo della distribuzione Apps Script (finisce con /exec). È pubblico per forza:
// la sicurezza sta nei controlli del server, non nel segreto dell'indirizzo.
const SERVER = 'https://script.google.com/macros/s/AKfycbwncWiyGdZs6-5giZ46ErBx19P6imu9tDsOqVngcSIaoEB3czTNztiheK2LF4jYqf7C/exec';

// Foto della caccia: lato massimo in pixel prima dell'invio (0 = invia l'originale)
const FOTO_LATO_MAX = 2560;
const FOTO_MAX_MB = 15;

const finto = SERVER ? null : await import('../../strumenti/api-finto.js');

export class ApiError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Attesa crescente e un po' casuale, così i telefoni non riprovano tutti insieme
const backoff = (n) => wait(800 * 2 ** n + Math.random() * 700);
// Errori dopo i quali il server non ha scritto niente: si può riprovare sempre
const RIPROVABILI = ['OCCUPATO', 'TROPPE_RICHIESTE', 'SERVER'];

async function post(azione, dati) {
  let res;
  try {
    // text/plain evita la richiesta di controllo preventiva (CORS) che Apps Script non gestisce
    res = await fetch(SERVER, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ azione, ...dati }),
      redirect: 'follow',
    });
  } catch {
    throw new ApiError('RETE', 'Connessione assente.');
  }
  return leggiRisposta(await res.text().catch(() => ''));
}

function leggiRisposta(testo) {
  let r;
  // Se Google risponde con una pagina di errore (non JSON) la trattiamo come problema di rete
  try { r = JSON.parse(testo); } catch { throw new ApiError('RETE', 'Il server non risponde bene. Riprova tra poco.'); }
  if (!r || r.ok !== true) throw new ApiError((r && r.codice) || 'SERVER', (r && r.messaggio) || 'Qualcosa non ha funzionato.');
  return r.dati;
}

// sicura = la richiesta si può ripetere anche se la rete cade a metà
async function call(azione, dati = {}, sicura = true) {
  for (let n = 0; ; n++) {
    try {
      return await post(azione, dati);
    } catch (err) {
      const ripeti = RIPROVABILI.includes(err.code) || (sicura && err.code === 'RETE');
      if (!ripeti || n >= 2) throw err;
      await backoff(n);
    }
  }
}

// ---------- Configurazione, giochi e sfide ----------

let cache = { games: [], challenges: [] };

function usaConfig(c) {
  cache = { games: c.games || [], challenges: c.challenges || [] };
  // ordine = c'è il gioco "In ordine di età" (il server lo dice se la cartella delle foto esiste)
  return { nome: c.nome, corso: c.corso, data: c.data, ordine: !!c.ordine };
}

export async function getConfig() {
  if (finto) return finto.getConfig();
  const c = await call('config');
  // Copia per questa scheda del browser: tornando da un arcade la pagina riparte subito
  try { sessionStorage.setItem('laurea.config', JSON.stringify(c)); } catch { /* memoria bloccata */ }
  return usaConfig(c);
}

// Configurazione già scaricata in questa scheda (null se non c'è): non chiede niente al server
export function configSalvata() {
  if (finto) return null;
  try {
    const c = JSON.parse(sessionStorage.getItem('laurea.config') || 'null');
    return c && Array.isArray(c.games) ? usaConfig(c) : null;
  } catch { return null; }
}

// Disponibili dopo getConfig (l'app la chiama sempre prima di mostrare giochi e foto)
export function games() { return finto ? finto.games() : cache.games.map((g) => ({ ...g })); }
export function challenges() { return finto ? finto.challenges() : cache.challenges.map((c) => ({ ...c })); }

// ---------- Profilo ----------

export async function checkName(nome) {
  if (finto) return finto.checkName(nome);
  return call('controllaNome', { nome });
}

export async function register(nome, pin, avatar) {
  if (finto) return finto.register(nome, pin, avatar);
  // Non si ripete da sola: un secondo invio troverebbe il nome già preso
  return call('iscrivi', { nome, pin, avatar }, false);
}

export async function login(nome, pin) {
  if (finto) return finto.login(nome, pin);
  return call('entra', { nome, pin }, false);
}

export async function updateAvatar(token, avatar) {
  if (finto) return finto.updateAvatar(token, avatar);
  return call('cambiaAvatar', { token, avatar });
}

export async function me(token) {
  if (finto) return finto.me(token);
  return call('io', { token });
}

// ---------- Giochi ----------

export async function nextQuestion(token, gameId) {
  if (finto) return finto.nextQuestion(token, gameId);
  return call('domanda', { token, gioco: gameId });
}

export async function answer(token, gameId, questionId, choice) {
  if (finto) return finto.answer(token, gameId, questionId, choice);
  // Ripetere è sicuro: il server accetta una sola risposta per domanda
  return call('rispondi', { token, gioco: gameId, domanda: questionId, scelta: choice });
}

// ---------- Classifica ----------

// Le foto profilo non viaggiano con la classifica: si chiedono una volta e restano qui
const fotoProfili = new Map(); // id -> { v, data }

async function completaFoto(token, rows) {
  const mancanti = rows.filter((r) => r.avatar && r.avatar.type === 'foto' && fotoProfili.get(r.id)?.v !== r.avatar.v);
  for (let i = 0; i < mancanti.length; i += 10) {
    const gruppo = mancanti.slice(i, i + 10);
    try {
      const dati = await call('fotoProfili', { token, ids: gruppo.map((r) => r.id) });
      for (const r of gruppo) if (dati[r.id]) fotoProfili.set(r.id, { v: r.avatar.v, data: dati[r.id] });
    } catch { break; } // senza foto si vedono le iniziali: non è grave
  }
  return rows.map((r) => (r.avatar && r.avatar.type === 'foto'
    ? { ...r, avatar: { type: 'foto', data: fotoProfili.get(r.id)?.data || '' } }
    : r));
}

// Con onFoto la classifica arriva subito, con le foto già in memoria (le altre con le iniziali);
// le foto mancanti si chiedono dopo e onFoto riceve la classifica completa.
// Senza onFoto si aspetta tutto, come prima (lo usa lo schermo della sala).
export async function leaderboard(token, onFoto) {
  if (finto) return finto.leaderboard(token);
  const rows = await call('classifica', { token });
  if (!onFoto) return completaFoto(token, rows);
  const mancano = rows.some((r) => r.avatar && r.avatar.type === 'foto' && fotoProfili.get(r.id)?.v !== r.avatar.v);
  if (mancano) completaFoto(token, rows).then(onFoto, () => {});
  return conFotoNote(rows);
}

function conFotoNote(rows) {
  return rows.map((r) => (r.avatar && r.avatar.type === 'foto'
    ? { ...r, avatar: { type: 'foto', data: fotoProfili.get(r.id)?.v === r.avatar.v ? fotoProfili.get(r.id).data : '' } }
    : r));
}

// ---------- Gioco: foto in ordine di età ----------

// Foto della schermata di benvenuto (null se non c'è): non serve il profilo
export async function welcomePhoto() {
  if (finto) return finto.welcomePhoto();
  return (await call('benvenuto')).foto;
}

export async function orderGame(token) {
  if (finto) return finto.orderGame(token);
  return call('ordine', { token });
}

export async function orderPhoto(token, id) {
  if (finto) return finto.orderPhoto(token, id);
  return call('fotoOrdine', { token, id });
}

export async function answerOrder(token, order) {
  if (finto) return finto.answerOrder(token, order);
  // Ripetere è sicuro: il server accetta una sola risposta
  return call('rispondiOrdine', { token, ordine: order });
}

// ---------- Dediche ----------

export async function sendMessage(token, text) {
  if (finto) return finto.sendMessage(token, text);
  return call('dedica', { token, testo: text }, false);
}

// ---------- Pannello admin ----------

export async function admin(azione, dati) {
  if (finto) throw new ApiError('SOLO_ONLINE', 'Il pannello funziona solo con il server vero.');
  // Mai ripetuta da sola: con password sbagliate i tentativi conterebbero doppio
  return call(azione, dati, false);
}

// ---------- Foto della caccia ----------

// Riduce la foto se è più grande di FOTO_LATO_MAX. Se il telefono non sa aprirla (per esempio HEIC
// fuori da Safari) si invia l'originale.
async function preparaFoto(file) {
  if (!FOTO_LATO_MAX) return file;
  let bitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { return file; }
  const lato = Math.max(bitmap.width, bitmap.height);
  if (lato <= FOTO_LATO_MAX && file.type === 'image/jpeg') { bitmap.close?.(); return file; }
  const k = Math.min(1, FOTO_LATO_MAX / lato);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
  return blob || file;
}

function base64(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1] || '');
    fr.onerror = () => reject(new ApiError('FOTO_NON_VALIDA', 'Non riesco a leggere la foto.'));
    fr.readAsDataURL(blob);
  });
}

// Foto già inviate, sfida per sfida: { s1: 2, ... }
export async function myPhotos(token) {
  if (finto) return finto.myPhotos(token);
  return call('mieFoto', { token });
}

// key = chiave della foto: se si rimanda la stessa, il server non la conta due volte
export async function uploadPhoto(token, file, challengeId, onProgress, key) {
  if (finto) return finto.uploadPhoto(token, file, challengeId, onProgress);
  const pronta = await preparaFoto(file);
  if (pronta.size > FOTO_MAX_MB * 1024 * 1024) throw new ApiError('FOTO_NON_VALIDA', `La foto supera ${FOTO_MAX_MB} MB.`);
  const dati = await base64(pronta);
  // Attenzione: XMLHttpRequest con la barra di invio farebbe partire un controllo CORS preventivo
  // che Apps Script non gestisce. Usiamo fetch e stimiamo l'avanzamento (circa 300 KB al secondo).
  const inizio = Date.now();
  const stima = Math.max(2000, (dati.length / (300 * 1024)) * 1000);
  const t = setInterval(() => onProgress(Math.min(0.9, (Date.now() - inizio) / stima * 0.9)), 200);
  try {
    // Non si ripete da sola: ci pensa la coda delle foto, che mostra anche lo stato
    const r = await post('foto', { token, sfida: challengeId, dati, chiave: key });
    onProgress(1);
    return r;
  } finally {
    clearInterval(t);
  }
}
