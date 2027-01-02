// Cached portraits and item icons. Returns a fresh canvas each time so it can sit in several places.
import { paintPortrait, paintItem } from './people.js';
import { artFile, artTalk } from './files.js';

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
const artId = (id, mood) => [`face/${id}_${mood}`, `face/${id}_calm`].find(artFile);
const SIZE = 72;
/** One picture out of a talking face. The first is the mouth at rest. */
function cut(strip, n) {
  const c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  c.getContext('2d').drawImage(strip, n * SIZE, 0, SIZE, SIZE, 0, 0, SIZE, SIZE);
  return c;
}
export const face = (id, mood = 'calm') => copy(`${id}:${mood}`, () => {
  const art = artId(id, mood);
  if (!art) return paintPortrait(spec(id), mood);
  return artTalk(art) ? cut(artFile(art), 0) : artFile(art);
});
/** For a face that can talk: { plain, show(frame) }, which changes the picture on a canvas made by face(). Otherwise null. */
export function talker(canvas, id, mood = 'calm') {
  const art = artId(id, mood);
  const talk = art && artTalk(art);
  if (!talk) return null;
  const ctx = canvas.getContext('2d');
  return { plain: Boolean(talk.plain), show: (frame) => ctx.drawImage(artFile(art), Math.max(0, talk.frames.indexOf(frame)) * SIZE, 0, SIZE, SIZE, 0, 0, SIZE, SIZE) };
}
export const icon = (itemId) => copy(`item:${itemId}`, () => artFile(`item/${itemId}`) ?? paintItem(content.items[itemId].icon));
