// 14.13 Midnight Square (E14 finale): scene, walls, hidden searchlight, hidden waves, Rook, journal page and note.
// Re-runnable: replaces the scene's walls, lights, notes and its e14-13 tokens, and the journal page.
const MOD = 'faight-anchester-by-torchlight';
const J = game.journal.get('Nc7kz8SHdAWIT6vk');
const html = await (await fetch(`/modules/${MOD}/dev/dungeon/e14/e14-13-page.html?` + Date.now())).text();
let page = J.pages.getName('14.13 Midnight Square');
if (page) await page.update({ 'text.content': html });
else [page] = await J.createEmbeddedDocuments('JournalEntryPage', [{ name: '14.13 Midnight Square', type: 'text', text: { content: html, format: 1 }, sort: 140013 }]);

const F = 40, ft = v => v * F;
const folder = game.folders.get('gcGuOh2Mkx7pRdSY');
const ref = game.scenes.get('pWFo1YMz4XbF1eb7');
const data = {
  name: '14.13 Midnight Square', navName: 'Midnight Square', folder: folder.id, navigation: false,
  background: { src: `modules/${MOD}/assets/scenes/abtl-e14-14-13-midnight-square.webp` },
  width: 4800, height: 2700, padding: 0, backgroundColor: '#000000',
  grid: { type: 0, size: 100, distance: 2.5, units: 'ft', alpha: 0.12 },
  tokenVision: true, environment: foundry.utils.duplicate(ref.environment), weather: ref.weather,
  journal: J.id, journalEntryPage: page.id, initial: { x: 2400, y: 1350, scale: 0.4 }
};
let sc = game.scenes.getName('14.13 Midnight Square');
if (sc) { await sc.update(data); for (const k of ['Wall', 'AmbientLight', 'Note']) { const c = sc.getEmbeddedCollection(k); if (c.size) await sc.deleteEmbeddedDocuments(k, c.map(x => x.id)); }
  const old = sc.tokens.filter(t => t.flags?.[MOD]?.part === 'e14-13').map(t => t.id); if (old.length) await sc.deleteEmbeddedDocuments('Token', old); }
else sc = await Scene.create(data);

// Building blocks (feet): sight- and move-blocking rectangles.
const blocks = [[0, 0, 29, 20], [88, 0, 120, 19], [0, 43, 29, 67.5], [91, 43, 120, 67.5], [30, 0, 48, 5], [70, 0, 88, 8], [30, 60, 47, 67.5], [73, 60, 91, 67.5]];
const walls = [];
for (const [x0, y0, x1, y1] of blocks) {
  const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; walls.push({ c: [ft(a[0]), ft(a[1]), ft(b[0]), ft(b[1])] }); }
}
// the clock plinth blocks movement only
const R = 10, cx = 60, cy = 33, n = 16;
for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, b = 2 * Math.PI * (i + 1) / n;
  walls.push({ c: [ft(cx + R * Math.cos(a)), ft(cy + R * Math.sin(a)), ft(cx + R * Math.cos(b)), ft(cy + R * Math.sin(b))], sight: 0, light: 0, sound: 0 }); }
// the clock tower body (square, about 19 ft) blocks sight too
for (const [a, b] of [[[-9.5, -9.5], [9.5, -9.5]], [[9.5, -9.5], [9.5, 9.5]], [[9.5, 9.5], [-9.5, 9.5]], [[-9.5, 9.5], [-9.5, -9.5]]])
  walls.push({ c: [ft(cx + a[0]), ft(cy + a[1]), ft(cx + b[0]), ft(cy + b[1])] });
await sc.createEmbeddedDocuments('Wall', walls);
// top-down clock tower tile over the painted clock face
const oldTower = sc.tiles.filter(t => t.flags?.[MOD]?.part === 'e14-13-tower').map(t => t.id); if (oldTower.length) await sc.deleteEmbeddedDocuments('Tile', oldTower);
await sc.createEmbeddedDocuments('Tile', [{ texture: { src: `modules/${MOD}/assets/scenes/abtl-e14-14-13-clock-tower.webp` }, x: ft(cx - 11), y: ft(cy - 11), width: ft(22), height: ft(22), locked: true, flags: { [MOD]: { part: 'e14-13-tower' } } }]);

// Lights: street lamps, two small fires, and the hidden searchlight (reveal at the top of round 3).
const lamp = (x, y) => ({ x: ft(x), y: ft(y), config: { bright: 6, dim: 18, color: '#ffb35c', alpha: 0.4, animation: { type: 'torch', speed: 2, intensity: 2 } } });
const fire = (x, y) => ({ x: ft(x), y: ft(y), config: { bright: 4, dim: 14, color: '#ff7a24', alpha: 0.45, animation: { type: 'flame', speed: 5, intensity: 6 } } });
await sc.createEmbeddedDocuments('AmbientLight', [
  lamp(27, 18), lamp(48, 4), lamp(72, 4), lamp(91, 18), lamp(27, 42), lamp(92, 42), lamp(48, 61), lamp(72, 61), lamp(60, 21), lamp(71, 31), lamp(60, 43),
  fire(34, 13), fire(84, 57),
  { x: ft(60), y: ft(33), hidden: true, walls: false, flags: { [MOD]: { part: 'e14-13-searchlight' } },
    config: { bright: 20, dim: 30, color: '#e8f4ff', alpha: 0.6, luminosity: 0.8, attenuation: 0.3, animation: { type: 'sunburst', speed: 1, intensity: 3 } } }
]);

// Tokens: hidden waves at the street mouths, Rook by the wreck.
const tok = async (id, x, y, hidden = true, extra = {}) => { const a = game.actors.get(id); if (!a) return null;
  const td = await a.getTokenDocument({ x: ft(x) - 50, y: ft(y) - 50, hidden, ...extra }); const o = td.toObject(); o.flags = foundry.utils.mergeObject(o.flags ?? {}, { [MOD]: { part: 'e14-13' } }); return o; };
const CIT = 'HyuGBDDI7p65PF1d', MOB = 'dMNLU5dLk6NTtKEf', POL = 'NZHAoQLlYQs536x4';
const list = [
  await tok(CIT, 55, 3, true, { name: 'Gassed Citizen (round 1)' }), await tok(CIT, 65, 3, true, { name: 'Gassed Citizen (round 1)' }),
  await tok(CIT, 55, 64, true, { name: 'Gassed Citizen (round 1)' }), await tok(CIT, 65, 64, true, { name: 'Gassed Citizen (round 1)' }),
  await tok(MOB, 4, 31, true, { name: 'The Mob (round 2, west)' }), await tok(MOB, 116, 31, true, { name: 'The Mob (round 2, east)' }),
  await tok(POL, 52, 9, true, { name: 'Gassed Special Police Officer (round 3)' }), await tok(POL, 60, 7, true, { name: 'Gassed Special Police Officer (round 3)' }), await tok(POL, 68, 9, true, { name: 'Gassed Special Police Officer (round 3)' }),
];
const rook = game.actors.find(a => /rook/i.test(a.name) && a.type !== 'character' && !a.getFlag(MOD, 'teaKettle'));
if (rook) list.push(await tok(rook.id, 44, 37, false));
await sc.createEmbeddedDocuments('Token', list.filter(Boolean));

await sc.createEmbeddedDocuments('Note', [{ x: ft(52), y: ft(47), entryId: J.id, pageId: page.id, text: '14.13 Midnight Square', iconSize: 100, fontSize: 36, texture: { src: 'icons/svg/book.svg', tint: '#b388ff' }, flags: { [MOD]: { part: 'e14-note' } } }]);
const th = await sc.createThumbnail({ width: 300, height: 169 }); await sc.update({ thumb: th.thumb });
return { scene: sc.id, page: page.id, tokens: list.filter(Boolean).length, rook: rook?.name ?? null };
