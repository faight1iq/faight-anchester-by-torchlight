// E14 clickable fire switches (Monk's Active Tiles). GM-only tile next to each main fire; click toggles that scene's fire.
// Re-runnable: removes earlier switches first. Needs fx-e14.js to have been run.
const MOD = 'faight-anchester-by-torchlight';
const ON = 'icons/magic/fire/flame-burning-campfire-orange.webp';
const OFF = 'icons/magic/air/fog-gas-smoke-swirling-gray.webp';
const SPOTS = { 'pWFo1YMz4XbF1eb7': [68.5, 27], 'ESbseTYHfyWMTNKz': [85.5, 31], 'B4agg0W4oe92hCxG': [92, 23], 'S2nqq4WbgpVVdmHZ': [50, 22] };
const code = `const MOD='${MOD}'; const s=tile.parent;
const fx=(c)=>s[c].filter(x=>x.flags?.[MOD]?.part==='e14-fx'&&x.flags[MOD].fire!=='lorry-smoke');
const t=fx('tiles'), l=fx('lights');
const out=!t.some(x=>x.hidden);
await s.updateEmbeddedDocuments('Tile',t.map(x=>({_id:x.id,hidden:out})));
await s.updateEmbeddedDocuments('AmbientLight',l.map(x=>({_id:x.id,hidden:out})));
await tile.update({'texture.src': out ? '${OFF}' : '${ON}'});
if(!out) setTimeout(()=>{ for (const p of canvas.tiles.placeables) if (p.document.flags?.[MOD]?.part==='e14-fx') p.sourceElement?.play?.(); }, 500);
ui.notifications.info(out?'The fire is out.':'The fire burns again.');`;
const out = {};
for (const [id, [x, y]] of Object.entries(SPOTS)) {
  const s = game.scenes.get(id); const d = s.dimensions;
  const old = s.tiles.filter(t => t.flags?.[MOD]?.part === 'e14-fire-switch').map(t => t.id);
  if (old.length) await s.deleteEmbeddedDocuments('Tile', old);
  const lit = !s.tiles.some(t => t.flags?.[MOD]?.part === 'e14-fx' && t.hidden);
  const [t] = await s.createEmbeddedDocuments('Tile', [{
    texture: { src: lit ? ON : OFF }, x: d.sceneX + x * 40 - 50, y: d.sceneY + y * 40 - 50, width: 100, height: 100,
    hidden: true, sort: 1000,
    flags: { [MOD]: { part: 'e14-fire-switch' }, 'monks-active-tiles': {
      active: true, record: false, restriction: 'all', controlled: 'gm', trigger: ['click'], allowpaused: true,
      usealpha: false, pointer: true, vision: false, pertoken: false, minrequired: 0, cooldown: null, chance: 100, fileindex: 0,
      actions: [{ action: 'runcode', data: { code }, id: foundry.utils.randomID() }] } } }]);
  out[s.name] = t.id;
}
return out;
