// Cloud banks for 15.01: tokens, terrain walls (sight only), Token Attacher links, macro. Safe to run again.
const MOD = 'faight-anchester-by-torchlight', BASE = `modules/${MOD}/assets/scenes/`, K = 20, SIZE = 720;
const ART = {"a": {"w": 110, "h": 72.5, "ring": [[108.6, 43.0], [93.3, 58.2], [81.5, 65.3], [57.2, 71.6], [33.9, 69.2], [11.9, 60.3], [7.2, 56.7], [0.9, 36.7], [13.1, 20.6], [56.4, 0.0], [81.3, 9.6], [97.0, 24.1], [104.2, 32.6]]}, "b": {"w": 90, "h": 60.0, "ring": [[0.9, 40.7], [2.8, 33.0], [16.9, 8.6], [23.6, 3.5], [31.4, 0.3], [76.7, 17.6], [89.1, 29.7], [86.9, 40.2], [76.8, 50.0], [62.4, 56.2], [44.9, 59.5], [22.6, 55.5], [7.5, 47.6]]}, "c": {"w": 70, "h": 45.0, "ring": [[1.2, 26.8], [19.8, 2.2], [23.2, 0.0], [37.5, 3.6], [50.8, 9.8], [60.4, 15.6], [68.5, 23.4], [64.7, 32.4], [56.7, 39.2], [50.1, 40.8], [30.8, 43.9], [21.1, 43.0], [7.5, 37.0]]}};
// [art, entry height at the right edge (ft), start x (ft)]. Every lane misses the ship.
const LANES = [['a', 80, 520], ['b', 180, 250], ['b', 290, 560], ['c', 470, 110], ['c', 530, 480], ['a', 625, 250]];
const slope = Math.tan(Math.toRadians(10));
const scene = game.scenes.get('22O54LK9BqcEmPso');
if (canvas.scene?.id !== scene.id) throw new Error('View 15.01 first');
const mine = c => c.filter(x => x.flags[MOD]?.part === 'cloud').map(x => x.id);
const opt = { 'token-attacher': { update: true } };
await scene.unsetFlag(MOD, 'cloudDrift');
if (mine(scene.tokens).length) await scene.deleteEmbeddedDocuments('Token', mine(scene.tokens), opt);
if (mine(scene.walls).length) await scene.deleteEmbeddedDocuments('Wall', mine(scene.walls), opt);
const top = game.folders.find(f => f.type === 'Actor' && f.name === 'Faight: Anchester by Torchlight');
let folder = game.folders.find(f => f.type === 'Actor' && f.name === 'E15 Aces High') ?? await Folder.create({ name: 'E15 Aces High', type: 'Actor', folder: top?.id ?? null });
const proto = { name: 'Cloud Bank', actorLink: false, displayName: 0, displayBars: 0, disposition: 0, lockRotation: true, sight: { enabled: false }, width: 36, height: 24, texture: { src: BASE + 'abtl-e15-cloudtower-b.webp', fit: 'fill' } };
let actor = game.actors.find(a => a.flags[MOD]?.part === 'cloud') ?? await Actor.create({ name: 'Cloud Bank', type: 'npc', folder: folder.id, img: BASE + 'abtl-e15-cloudtower-b.webp', prototypeToken: proto, flags: { [MOD]: { part: 'cloud' } } });
await actor.update({ img: proto.texture.src, 'prototypeToken.texture.src': proto.texture.src });
const made = [];
for (const [art, entry, x] of LANES) {
  const A = ART[art], X = Math.round(x * K), Y = Math.round((entry - slope * (SIZE - x)) * K);
  const td = (await actor.getTokenDocument({ x: X, y: Y, width: A.w / 2.5, height: A.h / 2.5, sort: -10, hidden: false, texture: { src: BASE + `abtl-e15-cloudtower-${art}.webp`, fit: 'fill', scaleX: 1, scaleY: 1 }, flags: { [MOD]: { part: 'cloud', cloud: true } } })).toObject();
  const [t] = await scene.createEmbeddedDocuments('Token', [td]);
  const P = A.ring.map(([a, b]) => [Math.round(X + a * K), Math.round(Y + b * K)]);
  const walls = await scene.createEmbeddedDocuments('Wall', P.map((p, i) => ({ c: [...p, ...P[(i + 1) % P.length]], sight: CONST.WALL_SENSE_TYPES.LIMITED, light: 0, sound: 0, move: 0, flags: { [MOD]: { part: 'cloud' } } })));
  await new Promise(r => setTimeout(r, 150));
  await tokenAttacher.attachElementsToToken(walls.map(w => w.object), t.object, true);
  made.push([t.id, walls.length]);
}
const command = `// Starts or stops the drifting clouds on this scene. Change the pace with abtlCloudDrift.set({ step: 10, seconds: 3 })
if (!globalThis.abtlCloudDrift) { await import('/modules/${MOD}/scripts/cloud-drift.js'); await abtlCloudDrift.set({ on: true }); ui.notifications.info('Clouds moving.'); }
else await abtlCloudDrift.toggle();`;
const macro = game.macros.find(m => m.flags[MOD]?.part === 'cloud');
if (macro) await macro.update({ command }); else await Macro.create({ name: 'Cloud Drift: start or stop', type: 'script', img: 'icons/magic/air/fog-gas-smoke-dense-gray.webp', command, flags: { [MOD]: { part: 'cloud' } } });
return { actor: actor.id, folder: folder.id, made };
