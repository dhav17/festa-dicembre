// Ricorda il profilo sul telefono: localStorage più un cookie di riserva
const KEY = 'laurea.profilo';
const COOKIE = 'laurea_profilo';
const ONE_MONTH = 60 * 60 * 24 * 30;

export function saveProfile(profile) {
  const value = JSON.stringify({ token: profile.token, name: profile.name });
  try { localStorage.setItem(KEY, value); } catch { /* memoria piena o bloccata */ }
  document.cookie = `${COOKIE}=${encodeURIComponent(value)}; max-age=${ONE_MONTH}; path=/; SameSite=Strict; Secure`;
}

export function forgetProfile() {
  try { localStorage.removeItem(KEY); } catch { /* ignora */ }
  document.cookie = `${COOKIE}=; max-age=0; path=/; SameSite=Strict; Secure`;
}

export function loadProfile() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { /* ignora */ }
  if (!raw) {
    const match = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`));
    if (match) raw = decodeURIComponent(match.slice(COOKIE.length + 1));
  }
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    // Controllo di forma: token e nome devono essere testi plausibili
    if (typeof p.token === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(p.token) && typeof p.name === 'string') {
      // Se mancava in localStorage (es. pulito), lo rimettiamo
      saveProfile(p);
      return p;
    }
  } catch { /* dato rovinato */ }
  return null;
}
