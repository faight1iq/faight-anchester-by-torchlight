// Build E14 Two Minutes to Midnight: journal, scene folder, 14.00 landing (cloned from 13.00), 14.01-14.12 battle maps.
// Run in the Foundry page as GM. Rebuilds in place. Creatures are placed later, once John approves the stat blocks.
const MOD = 'faight-anchester-by-torchlight';
const BASE = `modules/${MOD}/dev/dungeon/e14/`;
const get = async f => (await fetch('/' + BASE + f + '?' + Date.now(), { cache: 'no-store' })).json();
const PAGES = await get('e14-journal.json'), SC = await get('e14-scenes.json');
// journal
const jTop = game.folders.find(f => f.type === 'JournalEntry' && f.name === 'Faight: Anchester by Torchlight');
let jf = game.folders.find(f => f.type === 'JournalEntry' && f.name === 'E14 Two Minutes to Midnight');
if (!jf) jf = await Folder.create({ name: 'E14 Two Minutes to Midnight', type: 'JournalEntry', folder: jTop?.id ?? null, sorting: 'a' });
let J = game.journal.find(x => x.name === 'E14 Two Minutes to Midnight' && x.folder?.id === jf.id);
if (J) await J.deleteEmbeddedDocuments('JournalEntryPage', J.pages.map(p => p.id));
else J = await JournalEntry.create({ name: 'E14 Two Minutes to Midnight', folder: jf.id, ownership: { default: 0 }, flags: { [MOD]: { adventure: 'E14' } } });
await J.createEmbeddedDocuments('JournalEntryPage', PAGES.map((p, i) => ({ name: p.name, type: 'text', sort: (i + 1) * 100, text: { content: p.html, format: 1 } })));
const page = n => J.pages.find(p => p.name.startsWith(n)).id;
// scene folder
const s13 = game.scenes.get('p9kQF8nUMBVtCuvG');
let sf = game.folders.find(f => f.type === 'Scene' && f.name === 'EP14: Two Minutes to Midnight');
if (!sf) sf = await Folder.create({ name: 'EP14: Two Minutes to Midnight', type: 'Scene', folder: s13.folder?.folder?.id ?? null, sorting: 'a' });
// 14.00 landing
let land = game.scenes.find(s => s.name === '14.00 Two Minutes to Midnight');
if (!land) {
  const data = s13.toObject(); delete data._id;
  Object.assign(data, { name: '14.00 Two Minutes to Midnight', navName: 'Two Minutes to Midnight', folder: sf.id, active: false, navigation: true, tokens: [], notes: [] });
  data.background.src = `modules/${MOD}/assets/scenes/abtl-e14-14-00-landing-page.webp`;
  foundry.utils.setProperty(data, `flags.${MOD}.adventure`, 'E14');
  land = await Scene.create(data);
}
await land.update({ journal: J.id, journalEntryPage: page('14.00') });
const tl = await land.createThumbnail(); await land.update({ thumb: tl.thumb });
// battle maps
const out = [];
for (const d of SC) {
  const walls = await get(d.walls);
  let sc = game.scenes.find(s => s.name === d.name);
  const sceneData = {
    name: d.name, navName: d.nav, folder: sf.id, navigation: false, width: 4800, height: 2700, padding: 0,
    background: { src: `modules/${MOD}/assets/scenes/${d.img}` },
    grid: { type: 0, size: 100, distance: 2.5, units: 'ft', alpha: 0.12 },
    tokenVision: true, fog: { exploration: false }, weather: 'rainStorm',
    environment: { darknessLevel: 0.7, globalLight: { enabled: false } },
    journal: J.id, journalEntryPage: page(d.name.slice(0, 5)),
    flags: { [MOD]: { adventure: 'E14', role: 'battle-map', slug: 'e14-' + d.n } },
  };
  if (sc) { await sc.update(sceneData); for (const k of ['Wall', 'AmbientLight', 'Note']) { const c = sc.getEmbeddedCollection(k); if (c.size) await sc.deleteEmbeddedDocuments(k, c.map(x => x.id)); } }
  else sc = await Scene.create(sceneData);
  await sc.createEmbeddedDocuments('Wall', walls.map(w => ({ c: w.c, door: w.door ?? 0, ds: w.ds ?? 0, ...(w.sight === 0 ? { sight: 0, light: 0, sound: 0 } : {}) })));
  // street lamps: soft cold light down the middle; fires from the data
  const L = [];
  for (let x = 600; x < 4800; x += 1200) L.push({ x, y: 1350, config: { dim: 30, bright: 10, color: '#b8c6a0', alpha: 0.25, attenuation: 0.7 } });
  for (const [xf, yf, dim, bright, color] of d.lights) L.push({ x: xf * 40, y: yf * 40, config: { dim, bright, color, alpha: 0.45, attenuation: 0.6, animation: { type: 'torch', speed: 4, intensity: 5 } } });
  await sc.createEmbeddedDocuments('AmbientLight', L.map(l => ({ ...l, flags: { [MOD]: { part: 'e14-light' } } })));
  await sc.createEmbeddedDocuments('Note', [{ x: 1600, y: 1360, entryId: J.id, pageId: page(d.name.slice(0, 5)), text: d.name, iconSize: 100, fontSize: 36, texture: { src: 'icons/svg/book.svg', tint: '#b388ff' }, flags: { [MOD]: { part: 'e14-note' } } }]);
  const th = await sc.createThumbnail(); await sc.update({ thumb: th.thumb });
  out.push([d.name, sc.id, sc.walls.size, sc.lights.size]);
}
return { journal: [J.id, J.pages.size], landing: land.id, folder: sf.id, scenes: out };
