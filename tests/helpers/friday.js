/** What a place or a conversation can say before Friday: no rule, choice or "!" that waits for Act 3, and no node only they lead to. */
export function beforeFriday(x) {
  const late = (y) => (y?.if ?? y)?.all?.some?.((c) => c.actAtLeast >= 3);
  const cut = (y) => (Array.isArray(y) ? y.filter((z) => !late(z)).map(cut) : y && typeof y === 'object' ? Object.fromEntries(Object.entries(y).map(([k, v]) => [k, cut(v)])) : y);
  const out = cut(x);
  if (!out.nodes) return out;
  const reach = new Set();
  const walk = (id) => { if (!id || reach.has(id)) return; reach.add(id); [...out.nodes[id].choices, ...(out.nodes[id].present ?? [])].forEach((c) => walk(c.next)); };
  [out.start, ...(out.starts ?? []).map((s) => s.node)].forEach(walk);
  return { ...out, nodes: Object.fromEntries(Object.entries(out.nodes).filter(([id]) => reach.has(id))) };
}
