// Builds the E15 creatures from creatures.json. Rebuilds an actor in place (same id) when its slug exists, so placed tokens stay linked.
const MOD = 'faight-anchester-by-torchlight', DIR = `modules/${MOD}/dev/dungeon/e15/actors/`, ART = `modules/${MOD}/assets/actors/e15/`;
const specs = await (await fetch('/' + DIR + 'creatures.json?' + Date.now())).json();
const id = () => foundry.utils.randomID();
const exists = new Map();
async function iconOk(p) {
  if (!p) return false;
  const dir = p.slice(0, p.lastIndexOf('/'));
  if (!exists.has(dir)) { try { exists.set(dir, new Set((await foundry.applications.apps.FilePicker.implementation.browse('public', dir)).files)); } catch { exists.set(dir, new Set()); } }
  return exists.get(dir).has(p);
}
const FALL = { feat: 'icons/svg/aura.svg', attack: 'icons/svg/sword.svg', save: 'icons/svg/explosion.svg' };
const used = { fallback: [] };
const recharge = r => r ? { uses: { max: '1', spent: 0, recovery: [{ period: 'recharge', formula: String(r), type: 'recoverAll' }] } } : { uses: { spent: 0, recovery: [] } };
const consume = r => r ? { targets: [{ type: 'itemUses', value: '1', scaling: {} }], scaling: { allowed: false }, spellSlot: false } : { targets: [], scaling: { allowed: false }, spellSlot: false };
const part = (f, types) => { const m = f.replace(/\s/g, '').match(/^(\d+)d(\d+)(?:\+(\d+))?$/); return m ? { number: +m[1], denomination: +m[2], bonus: m[3] ?? '', types, custom: { enabled: false } } : { types, custom: { enabled: true, formula: f } }; };
async function item(s) {
  const img = (await iconOk(s.icon)) ? s.icon : (used.fallback.push(s.icon), FALL[s.kind]);
  const aid = id(), act = { type: s.act === 'response' ? 'special' : (s.act ?? 'action'), value: 1, override: false };
  const base = { _id: aid, sort: 0, activation: act, consumption: consume(s.recharge), duration: { units: 'inst', concentration: false, override: false }, range: { override: false, units: 'self' }, uses: { spent: 0, recovery: [] }, description: {}, effects: [] };
  if (s.kind === 'feat') {
    const acts = s.act ? { [aid]: { ...base, type: 'utility', roll: { prompt: false, visible: false } } } : {};
    return { name: s.name, type: 'feat', img, system: { description: { value: s.desc }, activities: acts, ...recharge(s.recharge), type: { value: 'monster', subtype: '' } } };
  }
  if (s.kind === 'attack') {
    const a = { ...base, type: 'attack', attack: { ability: 'none', bonus: String(s.bonus), flat: true, type: { value: s.reach > 15 ? 'ranged' : 'melee', classification: 'weapon' }, critical: {} }, damage: { includeBase: false, parts: [part(s.dmg, s.types)], critical: {} }, range: { override: true, value: String(s.reach), units: 'ft' } };
    return { name: s.name, type: 'weapon', img, system: { description: { value: s.desc }, activities: { [aid]: a }, ...recharge(s.recharge), type: { value: 'natural', baseItem: '' }, equipped: true, proficient: 1, range: { value: s.reach, units: 'ft' }, damage: { base: { types: [] } } } };
  }
  const a = { ...base, type: 'save', save: { ability: [s.ab], dc: { calculation: '', formula: String(s.dc) } }, damage: { onSave: s.onSave, parts: [part(s.dmg, s.types)] },
    target: s.tmpl ? { template: { type: s.tmpl[0], size: String(s.tmpl[1]), units: 'ft', contiguous: false, stationary: false }, affects: { choice: false }, override: true, prompt: true } : { template: { units: 'ft', contiguous: false, stationary: false }, affects: { choice: false }, override: false, prompt: true } };
  return { name: s.name, type: 'feat', img, system: { description: { value: s.desc }, activities: { [aid]: a }, ...recharge(s.recharge), type: { value: 'monster', subtype: '' } } };
}
async function spells(c) {
  const pack = game.packs.get('dnd5e.spells24'); const idx = await pack.getIndex();
  const out = [], missing = [];
  for (const [n, daily] of [[c.cantrip, false], ...c.spells.map(n => [n, true])]) {
    const e = idx.find(i => i.name.toLowerCase() === n.toLowerCase()); if (!e) { missing.push(n); continue; }
    const d = (await pack.getDocument(e._id)).toObject(); delete d._id;
    d.system.method = 'innate'; d.system.prepared = 1;
    if (daily) d.system.uses = { max: '1', spent: 0, recovery: [{ period: 'lr', type: 'recoverAll' }] };
    for (const a of Object.values(d.system.activities ?? {})) if (daily) a.consumption = { targets: [{ type: 'itemUses', value: '1', scaling: {} }], scaling: { allowed: false }, spellSlot: false };
    d.flags = { ...(d.flags ?? {}), [MOD]: { part: 'e15-creature' } }; out.push(d);
  }
  return { out, missing };
}
const folder = game.folders.find(f => f.type === 'Actor' && f.name === 'E15 Aces High');
const report = [];
const only = globalThis.e15Only;   // optional: array of slugs to rebuild
for (const c of specs) {
  if (only && !only.includes(c.slug)) continue;
  const items = []; for (const s of c.items) items.push(await item(s));
  let missing = [];
  if (c.spells) { const sp = await spells(c); items.push(...sp.out); missing = sp.missing; }
  const prof = Math.max(2, Math.floor((c.cr - 1) / 4) + 2), wis = Math.floor((c.abilities.wis - 10) / 2);
  const abil = Object.fromEntries(Object.entries(c.abilities).map(([k, v]) => [k, { value: v, proficient: c.saves.includes(k) ? 1 : 0 }]));
  const sys = {
    abilities: abil,
    attributes: { ac: { calc: 'flat', flat: c.ac }, hp: { value: c.hp, max: c.hp, formula: c.hpFormula }, movement: { walk: c.speed.walk, fly: c.speed.fly, hover: c.speed.hover, units: 'ft' },
      senses: { ranges: { darkvision: c.senses.darkvision ?? null, blindsight: c.senses.blindsight ?? null }, units: 'ft' }, spellcasting: c.spells ? 'wis' : '' },
    details: { cr: c.cr, alignment: c.align, type: { value: c.type, subtype: c.subtype ?? '', swarm: c.swarm ?? '' }, biography: { value: c.bio } },
    traits: { size: c.size, di: { value: c.di }, dr: { value: c.dr, bypasses: c.drBypass ?? [] }, ci: { value: c.ci }, languages: { value: c.languages } },
    skills: Object.fromEntries(Object.entries(c.skills).map(([k, v]) => [k, { value: v }])),
    bonuses: c.spells ? { spell: { dc: String(c.spellDC - (8 + prof + wis)) }, msak: { attack: String(c.spellAtk - (prof + wis)) }, rsak: { attack: String(c.spellAtk - (prof + wis)) } } : {},
    source: { custom: 'ABTL E15', rules: '2024' }
  };
  const img = ART + `abtl-e15-${c.img}.webp`, tok = ART + `abtl-e15-${c.img}-token.webp`;
  const data = { name: c.name, type: 'npc', img, folder: folder.id, system: sys, items,
    prototypeToken: { name: c.name, width: c.tokenW, height: c.tokenH, texture: { src: tok, fit: 'fill' }, disposition: -1, actorLink: false, displayName: 20, displayBars: 20, bar1: { attribute: 'attributes.hp' }, sight: { enabled: false }, lockRotation: false },
    flags: { [MOD]: { part: 'e15-creature', slug: c.slug } } };
  let a = game.actors.find(x => x.flags[MOD]?.slug === c.slug);
  if (a) { await a.deleteEmbeddedDocuments('Item', a.items.map(i => i.id)); await a.update({ ...data, items: undefined }); await a.createEmbeddedDocuments('Item', items); }
  else a = await Actor.create(data);
  report.push({ name: a.name, id: a.id, hp: a.system.attributes.hp.max, ac: a.system.attributes.ac.value, dc: a.system.attributes.spell?.dc, items: a.items.size, missingSpells: missing });
}
return { report, iconFallbacks: used.fallback };
