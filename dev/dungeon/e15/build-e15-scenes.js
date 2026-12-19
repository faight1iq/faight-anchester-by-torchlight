// Build E15 Aces High: journal, scene folder, 15.00 landing (cloned from 14.00), 15.01 The Atlas (scrolling storm, ship tile, weather).
// Run in the Foundry page as GM. Rebuilds its own pieces in place; leaves tokens and anything unflagged alone.
const MOD = 'faight-anchester-by-torchlight', BASE = `modules/${MOD}/assets/scenes/`;
const F = (part, x = {}) => ({ [MOD]: { adventure: 'E15', part, ...x } });
// journal
const jTop = game.folders.find(f => f.type === 'JournalEntry' && f.name === 'Faight: Anchester by Torchlight');
const jf = game.folders.find(f => f.type === 'JournalEntry' && f.name === 'E15 Aces High') ?? await Folder.create({ name: 'E15 Aces High', type: 'JournalEntry', folder: jTop?.id ?? null, sorting: 'a' });
const PAGES = [
  ['15.00 Aces High', `<p>The landing page. Level 19. The players are aboard the Atlas with Sir Reginald Stowe, Constance Sharp and Rook. The Lighthouse is one mile away across open sky.</p>`],
  ['15.01 The Atlas', `<p>Stowe's private air yacht. She flies under sail and has no engine. Hull 55 ft long, 20 ft across. 1 grid square is 2.5 ft. The bow is to the right. The map is 720 ft square with the ship at the centre: more than 300 ft of open sky past the deck on every side.</p>
<ul><li><strong>Helm.</strong> The wheel and compass, directly in front of the lounge.</li><li><strong>Lounge.</strong> Two doors to the deck, two to the staterooms, windows on three sides.</li><li><strong>Staterooms.</strong> Two, side by side at the stern. Each opens only into the lounge.</li><li><strong>Wing sail winches.</strong> One each side of the open deck. They work the two large sails.</li><li><strong>Bow sail winches.</strong> One each side near the bow.</li><li><strong>Lift column.</strong> The gas valves and pressure gauge, in the middle of the deck.</li><li><strong>Hatch.</strong> To the hold.</li><li><strong>Rope ladder.</strong> Coiled on the starboard side.</li><li><strong>Searchlight.</strong> At the bow.</li></ul>
<p><strong>The edge.</strong> The open deck has a brass rail and no wall, so creatures can go over the side. The cabin walls and doors block movement and sight; its windows block movement only.</p>
<p><strong>The storm.</strong> Two scrolling tiles under the ship. To change her speed, open a storm tile and change Scroll Speed (0 stops it). Clouds and fog are FXMaster weather on the scene.</p>
<p><strong>Ship statistics and encounters.</strong> TBD (John).</p>`],
];
const J = game.journal.find(x => x.name === 'E15 Aces High' && x.folder?.id === jf.id) ?? await JournalEntry.create({ name: 'E15 Aces High', folder: jf.id, ownership: { default: 0 }, flags: { [MOD]: { adventure: 'E15' } } });
for (const [i, [name, content]] of PAGES.entries()) {
  const p = J.pages.getName(name);
  if (p) await p.update({ 'text.content': content });
  else await J.createEmbeddedDocuments('JournalEntryPage', [{ name, type: 'text', sort: (i + 1) * 100, text: { content, format: 1 } }]);
}
const page = n => J.pages.getName(n).id;
// scene folder and landing page
const s14 = game.scenes.getName('14.00 Two Minutes to Midnight');
const sf = game.folders.find(f => f.type === 'Scene' && f.name === 'EP15: Aces High') ?? await Folder.create({ name: 'EP15: Aces High', type: 'Scene', folder: s14.folder?.folder?.id ?? null, sorting: 'a' });
let land = game.scenes.getName('15.00 Aces High');
if (!land) {
  const d = s14.toObject(); delete d._id;
  Object.assign(d, { name: '15.00 Aces High', navName: 'Aces High', folder: sf.id, active: false, navigation: true, tokens: [], notes: [] });
  d.background.src = BASE + 'abtl-e15-15-00-landing-page.webp';
  // 14.00's purple and teal lights recolour the art: use our own (art px of the 2003 x 1128 image)
  const LL = (x, y, r, color, alpha, speed) => ({ x: Math.round(x * 1600 / 2003), y: Math.round(y * 900 / 1128), config: { dim: r / 20, bright: r / 50, color, alpha, attenuation: 0.8, animation: { type: 'pulse', speed, intensity: 3 } }, flags: F('landing-light') });
  d.lights = [LL(150, 690, 190, '#e6d34a', 0.35, 2), LL(660, 390, 150, '#ff8a3c', 0.22, 1), LL(870, 365, 130, '#cfe04a', 0.22, 1), LL(125, 425, 130, '#cfe04a', 0.2, 1)];
  foundry.utils.setProperty(d, `flags.${MOD}.adventure`, 'E15');
  land = await Scene.create(d);
}
await land.update({ journal: J.id, journalEntryPage: page('15.00 Aces High') });
await land.update({ thumb: (await land.createThumbnail()).thumb });
// 15.01 The Atlas. 720 x 720 ft, so there is more than 300 ft of sky past the deck on every side. 20 px per ft; the plan's deck centre (60, 32.5 ft) sits at the map centre.
const K = 20, SIZE = 720 * K, OX = 360 - 60, OY = 360 - 32.5;
const opt = o => ({ belowTokens: true, belowTiles: false, belowForeground: false, soundFxEnabled: false, darknessActivationEnabled: false, darknessActivationRange: { min: 0, max: 1 }, ...o });
const fx = {
  effects: {
    core_clouds: { type: 'clouds', options: opt({ tint: { apply: true, value: '#8e8aa6' }, scale: 1.6, direction: 180, speed: 3, lifetime: 1.5, density: 0.02, alpha: 0.4, dropShadow: false }) },
    core_fog: { type: 'fog', options: opt({ tint: { apply: true, value: '#a3ad9f' }, scale: 1.5, speed: 2, lifetime: 1, density: 0.04, alpha: 0.3 }) },
  }, filters: {}, stack: [{ uid: 'scene:particle:core_clouds' }, { uid: 'scene:particle:core_fog' }],
};
const data = {
  name: '15.01 The Atlas', navName: 'The Atlas', folder: sf.id, navigation: false, width: SIZE, height: SIZE, padding: 0, backgroundColor: '#0b0b12',
  grid: { type: 0, size: 50, distance: 2.5, units: 'ft', alpha: 0.12 }, initial: { x: SIZE / 2, y: SIZE / 2, scale: 0.7 },
  tokenVision: true, fog: { exploration: false }, weather: '',
  environment: { darknessLevel: 0.4, globalLight: { enabled: true } },
  journal: J.id, journalEntryPage: page('15.01 The Atlas'),
  flags: { [MOD]: { adventure: 'E15', role: 'battle-map', slug: 'e15-01' }, fxmaster: fx },
};
let sc = game.scenes.getName('15.01 The Atlas');
if (sc) {
  await sc.update({ 'flags.-=fxmaster': null }); await sc.update(data);
  for (const k of ['Tile', 'Wall', 'AmbientLight', 'Note']) { const ids = sc.getEmbeddedCollection(k).filter(x => x.flags[MOD]?.part).map(x => x.id); if (ids.length) await sc.deleteEmbeddedDocuments(k, ids); }
} else sc = await Scene.create(data);
// direction 0 moves the picture right to left, so the ship flies toward the right
const scroll = (speed, n) => ({ 'tile-scroll': { enableScroll: true, enableRotate: false, scrollDirection: 10 /* degrees: mostly sideways, slow vertical drift (about 1/6) */, scrollSpeed: speed, repeatx: n, repeaty: n, pivotx: 0.5, pivoty: 0.5, offsetx: 0, offsety: 0, parallax: 0 } });
await sc.createEmbeddedDocuments('Tile', [
  { texture: { src: BASE + 'abtl-e15-storm-sky.webp' }, x: 0, y: 0, width: SIZE, height: SIZE, sort: 0, locked: true, flags: { ...F('storm-clouds'), ...scroll(0.2, 2) } },
  { texture: { src: BASE + 'abtl-e15-storm-wisps.webp' }, x: 0, y: 0, width: SIZE, height: SIZE, sort: 10, locked: true, flags: { ...F('storm-wisps'), ...scroll(0.5, 2) } },
  { texture: { src: BASE + 'abtl-e15-atlas-deck.webp' }, x: (16.5 + OX) * K, y: (2.5 + OY) * K, width: 90 * K, height: 60 * K, sort: 100, locked: true, flags: F('atlas') },
]);
// walls
const cy = 32.5, hb = x => x < 45 ? 10 * (1 - ((45 - x) / 12.5) ** 2.6) ** (1 / 2.2) : 10, X = v => Math.round((v + OX) * K), Y = v => Math.round((v + OY) * K);
const W = [], add = (a, b, x = {}) => W.push({ c: [X(a[0]), Y(a[1]), X(b[0]), Y(b[1])], flags: { ...F('atlas-wall'), 'wall-height': { bottom: 0, top: 10 } }, ...x });
const win = { sight: 0, light: 0, sound: 20, move: 20 }, door = { door: 1, ds: 0 };
for (const m of [-1, 1]) {
  const xs = [32.5, 32.7, 33.1, 33.8, 34.6, 36.6, 38.3, 40, 41.5, 48.5, 50];
  for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; add([a, cy + m * hb(a)], [b, cy + m * hb(b)], (a === 34.6 || a === 41.5) ? win : {}); }
  for (const [x, c, end] of [[40, 5.5, hb(40)], [50, 6.25, 10]]) {
    add([x, cy + m * (c - 1.5)], [x, cy + m * (c + 1.5)], door); add([x, cy + m * (c + 1.5)], [x, cy + m * end]);
    if (x === 40) add([x, cy], [x, cy + m * (c - 1.5)]); else { add([x, cy + m * 3.6], [x, cy + m * (c - 1.5)]); add([x, cy], [x, cy + m * 3.6], win); }
  }
}
add([32.5, cy], [40, cy]);
await sc.createEmbeddedDocuments('Wall', W);
// lights: rail lanterns, cabin lamps, searchlight
const L = (x, y, dim, bright, color, alpha, extra = {}) => ({ x: X(x), y: Y(y), config: { dim, bright, color, alpha, attenuation: 0.6, animation: { type: 'torch', speed: 2, intensity: 2 }, ...extra }, flags: F('atlas-light') });
await sc.createEmbeddedDocuments('AmbientLight', [
  ...[-1, 1].flatMap(m => [L(51.5, cy + m * 9.4, 15, 5, '#ffb45a', 0.3), L(66, cy + m * 9.3, 15, 5, '#ffb45a', 0.3), L(75.5, cy + m * 6.8, 12, 4, '#ffb45a', 0.3), L(36.8, cy + m * 5, 8, 4, '#ffc77d', 0.3)]),
  L(45.3, cy, 12, 6, '#ffc77d', 0.35), L(84.5, cy, 60, 30, '#fff0c0', 0.35, { angle: 35, animation: {} }),
].map((l, i, a) => i === a.length - 1 ? { ...l, rotation: 270 } : l));
await sc.createEmbeddedDocuments('Note', [{ x: X(60), y: Y(72), entryId: J.id, pageId: page('15.01 The Atlas'), text: '15.01 The Atlas', iconSize: 60, fontSize: 28, texture: { src: 'icons/svg/book.svg', tint: '#b388ff' }, flags: F('e15-note') }]);
return { journal: J.id, folder: sf.id, landing: land.id, atlas: sc.id, tiles: sc.tiles.size, walls: sc.walls.size, lights: sc.lights.size };
