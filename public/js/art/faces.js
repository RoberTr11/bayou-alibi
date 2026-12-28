// Cached portraits and item icons. Returns a fresh canvas each time so it can sit in several places.
import { paintPortrait, paintItem } from './people.js';
import { artFile } from './files.js';

const cache = new Map();
function copy(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  const src = cache.get(key);
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  c.className = 'pix';
  c.getContext('2d').drawImage(src, 0, 0);
  return c;
}
let content = null;
export const useContent = (c) => { content = c; };
const spec = (id) => content.townies[id]?.sprite ?? content.sprites[id];
export const face = (id, mood = 'calm') => copy(`${id}:${mood}`, () => artFile(`face/${id}_${mood}`) ?? artFile(`face/${id}_calm`) ?? paintPortrait(spec(id), mood));
export const icon = (itemId) => copy(`item:${itemId}`, () => artFile(`item/${itemId}`) ?? paintItem(content.items[itemId].icon));
