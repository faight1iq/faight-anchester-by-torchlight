// Cloud Drift: moves every token flagged flags[MOD].cloud, together with its Token Attacher walls, along the scroll direction of the sky.
// Scene flag flags[MOD].cloudDrift = { on, step (ft), seconds, angle (degrees, same as the sky tile) }.
// Runs on one GM client that is viewing the scene. At the trailing edge a cloud jumps back to the front in the lane it entered by.
const MOD = 'faight-anchester-by-torchlight', TA = 'token-attacher';
const DEFAULTS = { on: true, step: 10, seconds: 3, angle: 10 };
let timer = null, busy = false;
const settings = scene => ({ ...DEFAULTS, ...(scene?.getFlag(MOD, 'cloudDrift') ?? { on: false }) });
function isDriver() {
  if (!game.user.isGM) return false;
  if (api.force) return true;
  const gms = game.users.filter(u => u.active && u.isGM && u.viewedScene === canvas.scene?.id).sort((a, b) => a.id.localeCompare(b.id));
  return (gms.find(u => u.id === settings(canvas.scene).driver) ?? gms[0])?.isSelf;   // the GM who last used the macro, otherwise the first GM here
}

async function tick() {
  const scene = canvas.scene, s = settings(scene);
  if (busy || !canvas.ready || !s.on || !isDriver()) return;
  const clouds = scene.tokens.filter(t => t.getFlag(MOD, 'cloud'));
  if (!clouds.length) return;
  busy = true;
  try {
    const d = canvas.dimensions, px = d.size / d.distance, rad = Math.toRadians(s.angle), slope = Math.tan(rad);
    const own = { [TA]: { update: true } };   // the walls are moved here, in one batch, so Token Attacher does not move them again
    const glide = [], jump = [], before = new Map();
    for (const t of clouds) {
      const { x, y } = t._source;             // t.x is the half-way value while a token is gliding
      before.set(t.id, [x, y]);
      const gone = x + t.width * d.size <= d.sceneX;
      const dx = gone ? d.sceneX + d.sceneWidth - x : -s.step * px * Math.cos(rad);
      (gone ? jump : glide).push({ _id: t.id, x: Math.round(x + dx), y: Math.round(y + slope * dx) });
    }
    const move = async (set, opts) => {
      if (!set.length) return;
      // isUndo: Foundry otherwise stops any token whose centre would leave the scene. It also keeps the clouds out of the GM's Ctrl+Z history.
      await scene.updateEmbeddedDocuments('Token', set, { ...own, ...opts, isUndo: true });
      const walls = [];
      for (const { _id } of set) {
        const t = scene.tokens.get(_id), [x, y] = before.get(_id), mx = t._source.x - x, my = t._source.y - y;
        if (mx || my) for (const id of t.getFlag(TA, 'attached')?.Wall ?? []) {
          const c = scene.walls.get(id)?._source.c;
          if (c) walls.push({ _id: id, c: [c[0] + mx, c[1] + my, c[2] + mx, c[3] + my] });
        }
      }
      if (walls.length) await scene.updateEmbeddedDocuments('Wall', walls, { ...own, isUndo: true });
    };
    await move(jump, { animate: false });
    await move(glide, { animation: { duration: s.seconds * 1000 } });
  } catch (e) { console.error(MOD, '| cloud drift', e); }
  finally { busy = false; }
}
function restart() {
  clearInterval(timer); timer = null;
  const s = settings(canvas.scene);
  if (game.user.isGM && s.on) timer = setInterval(tick, Math.max(1, s.seconds) * 1000);
}
export const api = globalThis.abtlCloudDrift ?? {
  force: false, tick, restart,
  async set(changes) { await canvas.scene.setFlag(MOD, 'cloudDrift', { ...DEFAULTS, ...canvas.scene.getFlag(MOD, 'cloudDrift'), driver: game.user.id, ...changes }); restart(); },
  async toggle() { const on = !settings(canvas.scene).on; await this.set({ on }); ui.notifications.info(`Clouds ${on ? 'moving' : 'stopped'}.`); }
};
if (!globalThis.abtlCloudDrift) {
  globalThis.abtlCloudDrift = api;
  Hooks.on('canvasReady', restart);
  Hooks.on('updateScene', (scene, change) => { if (scene === canvas.scene && change.flags?.[MOD]?.cloudDrift) restart(); });
  if (globalThis.canvas?.ready) restart();
}
