// Who am I, and where is the host's save? Invariants: .kilocode/rules/01-architecture.md
const KEY = 'bayou.session';
const SAVE = 'bayou.save';
const get = (store, key) => { try { return JSON.parse(store.getItem(key)); } catch { return null; } };
const set = (store, key, v) => { try { store.setItem(key, JSON.stringify(v)); } catch { /* private mode or full */ } };

// sessionStorage is per tab, so four local test tabs never collide.
// localStorage is only a "rejoin as ...?" fallback after a tab is killed. Ask before using it.
export function saveSession(s) { set(sessionStorage, KEY, s); set(localStorage, KEY, s); }
export const loadSession = () => get(sessionStorage, KEY);
export const loadFallbackSession = () => get(localStorage, KEY);
export function clearSession() { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* ignore */ } }

export const saveSnapshot = (snapshot) => set(localStorage, SAVE, snapshot);
export const loadSnapshot = () => get(localStorage, SAVE);

// Phones freeze background tabs. The moment this one is visible again, get back in.
export function installVisibilityRejoin(socket, rejoin) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (socket.connected) rejoin();
    else socket.connect(); // the connect handler rejoins
  });
}
