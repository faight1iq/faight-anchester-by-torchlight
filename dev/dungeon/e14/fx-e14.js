// E14 fire and smoke FX. Run in Foundry as GM. Re-runnable: removes earlier e14-fx tiles/lights first.
const MOD = 'faight-anchester-by-torchlight';
const DIR = `modules/${MOD}/assets/scenes/abtl-e14-fx`;
const SRC = `${DIR}/abtl-e14-fx-fire.webm`;
// 1. copy the webm from dev into assets
try { await FilePicker.createDirectory('data', DIR); } catch (e) {}
const blob = await (await fetch(`/modules/${MOD}/dev/dungeon/e14/fx/abtl-e14-fx-fire.webm`)).blob();
await FilePicker.upload('data', DIR, new File([blob], 'abtl-e14-fx-fire.webm', { type: 'video/webm' }), {}, { notify: false });
// 2. fire positions in feet [x, y, size ft]
const FIRES = {
  'pWFo1YMz4XbF1eb7': { group: 'crater', fires: [[60, 27, 13], [58, 31, 7], [16, 24.5, 3], [24, 24.5, 3], [32, 24.5, 3], [42, 24.5, 3.5], [50, 24.5, 3], [68, 24.5, 3], [75, 24.5, 3.5], [92, 24.5, 3], [98, 24.5, 3]] },
  'ESbseTYHfyWMTNKz': { group: 'bonfire', fires: [[77, 31, 13], [74, 33, 6]] },
  'B4agg0W4oe92hCxG': { group: 'barricade', fires: [[87, 23, 6], [87, 35, 5], [84.5, 41, 5]] },
  'S2nqq4WbgpVVdmHZ': { group: 'street', fires: [[43, 18, 11], [55, 15, 9], [62, 13, 7], [40, 30, 5], [65, 31, 4], [102, 20, 11], [104, 10, 6], [99, 30, 5], [84, 49, 7], [68, 56, 4], [83, 13, 3], [83, 32, 3]] },
};
const tag = (g) => ({ [MOD]: { part: 'e14-fx', fire: g } });
const out = {};
for (const [id, cfg] of Object.entries(FIRES)) {
  const s = game.scenes.get(id); const d = s.dimensions; const px = (f) => f * 40;
  const oldT = s.tiles.filter(t => t.flags?.[MOD]?.part === 'e14-fx').map(t => t.id);
  const oldL = s.lights.filter(l => l.flags?.[MOD]?.part === 'e14-fx').map(l => l.id);
  if (oldT.length) await s.deleteEmbeddedDocuments('Tile', oldT);
  if (oldL.length) await s.deleteEmbeddedDocuments('AmbientLight', oldL);
  const tiles = [], lights = [];
  cfg.fires.forEach(([x, y, sz], i) => {
    const w = px(sz);
    tiles.push({ texture: { src: SRC }, x: d.sceneX + px(x) - w / 2, y: d.sceneY + px(y) - w / 2, width: w, height: w,
      rotation: (i * 137) % 360, alpha: 0.95, video: { loop: true, autoplay: true, volume: 0 }, flags: tag(cfg.group) });
    if (sz >= 4) lights.push({ x: d.sceneX + px(x), y: d.sceneY + px(y), walls: true, flags: tag(cfg.group),
      config: { bright: sz * 0.6, dim: sz * 2.2, color: '#ff7a24', alpha: 0.45, attenuation: 0.6, luminosity: 0.55,
        animation: { type: 'flame', speed: 4 + (i % 3), intensity: 6, reverse: false } } });
  });
  await s.createEmbeddedDocuments('Tile', tiles); await s.createEmbeddedDocuments('AmbientLight', lights);
  out[s.name] = `${tiles.length} tiles, ${lights.length} lights`;
}
// 3. 14.04 lorry boiler smoke: animated light effects only
{
  const s = game.scenes.get('sO7seEX5Lgzrf7vG'); const d = s.dimensions;
  const old = s.lights.filter(l => l.flags?.[MOD]?.part === 'e14-fx').map(l => l.id);
  if (old.length) await s.deleteEmbeddedDocuments('AmbientLight', old);
  const L = (x, y, dim, type, color, alpha, speed, extra = {}) => ({ x: d.sceneX + x * 40, y: d.sceneY + y * 40, walls: false, flags: tag('lorry-smoke'),
    config: { bright: dim * 0.3, dim, color, alpha, attenuation: 0.9, luminosity: 0.45, coloration: 1, animation: { type, speed, intensity: 9, reverse: false }, ...extra } });
  await s.createEmbeddedDocuments('AmbientLight', [
    L(85, 42, 6, 'smokepatch', '#c9ccd1', 0.95, 6),                 // boiler vent
    L(89, 37, 9, 'smokepatch', '#aeb3b8', 0.95, 4),                // plume
    L(93, 33, 12, 'fog', '#9ba0a6', 0.95, 3),                      // drift
    L(84, 44, 4, 'torch', '#ff9a3c', 0.35, 5, { bright: 1, luminosity: 0.4, animation: { type: 'torch', speed: 5, intensity: 5, reverse: false } }), // firebox glow
  ]);
  out[s.name] = '4 smoke lights';
}
// 4. GM macro to put out / relight the fire on the viewed scene
const mName = 'E14: Toggle Fire (this scene)';
const cmd = `const MOD='${MOD}'; const s=canvas.scene;
const t=s.tiles.filter(x=>x.flags?.[MOD]?.part==='e14-fx'&&x.flags[MOD].fire!=='lorry-smoke');
const l=s.lights.filter(x=>x.flags?.[MOD]?.part==='e14-fx'&&x.flags[MOD].fire!=='lorry-smoke');
if(!t.length&&!l.length) return ui.notifications.warn('No E14 fire on this scene.');
const out=!t.some(x=>x.hidden);
await s.updateEmbeddedDocuments('Tile',t.map(x=>({_id:x.id,hidden:out})));
await s.updateEmbeddedDocuments('AmbientLight',l.map(x=>({_id:x.id,hidden:out})));
ui.notifications.info(out?'The fire is out.':'The fire burns again.');`;
let m = game.macros.getName(mName);
if (m) await m.update({ command: cmd }); else m = await Macro.create({ name: mName, type: 'script', img: 'icons/magic/fire/flame-burning-campfire-orange.webp', command: cmd });
out.macro = m.id;
return out;
