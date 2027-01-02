// Real art, when it exists. Any row in data/assets.json whose status is not "graybox" is loaded from
// public/assets/ and used instead of the drawn placeholder. No code changes needed to swap art in.
const ready = new Map();
const walks = new Map();
const talks = new Map();

export async function preloadArt(manifest, base = '/assets/') {
  const rows = (manifest?.assets ?? []).filter((a) => a.status !== 'graybox');
  await Promise.all(rows.map((a) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      ready.set(a.id, c);
      if (a.walk) walks.set(a.id, a.walk);
      if (a.talk) talks.set(a.id, a.talk);
      resolve();
    };
    img.onerror = resolve; // a missing file falls back to the placeholder
    img.src = base + a.file;
  })));
}
export const artFile = (id) => ready.get(id) ?? null;
/** How a walking sheet is laid out, or null for the plain three-frame kind. */
export const artWalk = (id) => walks.get(id) ?? null;
/** The mouth shapes in a talking face, or null for a face that is one still picture. */
export const artTalk = (id) => talks.get(id) ?? null;
