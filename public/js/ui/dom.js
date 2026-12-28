// Tiny DOM helper. Text always goes in as text, never as HTML, so player names cannot inject anything.
export function el(tag, props = {}, ...kids) {
  const [name, ...classes] = tag.split('.');
  const node = document.createElement(name || 'div');
  if (classes.length) node.className = classes.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'class') node.classList.add(...String(v).split(' ').filter(Boolean));
    else if (k in node && k !== 'list') node[k] = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(3)) if (kid !== null && kid !== undefined && kid !== false) node.append(kid);
  return node;
}
export const $ = (sel) => document.querySelector(sel);
export function swap(host, ...kids) { host.replaceChildren(...kids.flat(3).filter(Boolean)); }

export const clearToasts = () => toastBox?.replaceChildren();

export function sheet(title, onClose, ...kids) {
  const s = el('.sheet', { role: 'dialog', 'aria-label': title }, el('div', {}, el('header', {}, el('h2', {}, title), onClose && el('button.small', { onclick: onClose }, 'Close')), kids));
  if (onClose) s.addEventListener('click', (e) => { if (e.target === s) onClose(); });
  return s;
}

let toastBox = null;
export function toast(title, text, { bad = false, ms = 5200, action } = {}) {
  if (!toastBox) { toastBox = el('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.append(toastBox); }
  const t = el('.toast', { class: bad ? 'bad' : '' }, title && el('b', {}, title), text, action);
  t.addEventListener('click', () => t.remove());
  toastBox.append(t);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
  setTimeout(() => t.remove(), ms);
}
