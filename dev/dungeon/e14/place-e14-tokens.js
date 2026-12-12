// Place E14 creature tokens on 14.01-14.12 (hidden; GM reveals). Rebuilds: removes tokens flagged part e14-token first.
const MOD = 'faight-anchester-by-torchlight';
const P = { // scene prefix: [[slug, xFt, yFt], ...]  (40 px per ft; token centred)
  '14.01': [['the-burning-man', 66, 30]],
  '14.03': [['drowned-hands', 60, 32]],
  '14.04': [['gassed-special-police-officer', 70, 50], ['gassed-special-police-officer', 80, 44], ['gassed-special-police-officer', 90, 50]],
  '14.05': [['the-mob', 70, 42]],
  '14.06': [['gassed-citizen', 96, 24], ['gassed-citizen', 98, 30], ['gassed-citizen', 96, 36], ['gassed-citizen', 100, 42]],
  '14.08': [['the-gullet', 54, 33]],
  '14.10': [['the-butcher', 58, 40], ['gassed-citizen', 20, 38], ['gassed-citizen', 100, 36]],
};
const bySlug = s => game.actors.find(a => a.flags?.[MOD]?.slug === s);
const out = [];
for (const [pre, list] of Object.entries(P)) {
  const sc = game.scenes.find(s => s.name.startsWith(pre + ' ') && s.flags?.[MOD]?.adventure === 'E14');
  if (!sc) { out.push([pre, 'no scene']); continue; }
  const old = sc.tokens.filter(t => t.flags?.[MOD]?.part === 'e14-token');
  if (old.length) await sc.deleteEmbeddedDocuments('Token', old.map(t => t.id));
  const n = {}; const docs = [];
  for (const [slug, xf, yf] of list) {
    const a = bySlug(slug); if (!a) { out.push([pre, 'missing ' + slug]); continue; }
    const t = (await a.getTokenDocument()).toObject();
    n[slug] = (n[slug] ?? 0) + 1;
    const many = list.filter(l => l[0] === slug).length > 1;
    Object.assign(t, { x: Math.round(xf * 40 - t.width * 50), y: Math.round(yf * 40 - t.height * 50), hidden: true, actorLink: false, name: a.name + (many ? ' ' + n[slug] : '') });
    foundry.utils.setProperty(t, `flags.${MOD}.part`, 'e14-token');
    docs.push(t);
  }
  await sc.createEmbeddedDocuments('Token', docs);
  out.push([sc.name, docs.length]);
}
return out;
