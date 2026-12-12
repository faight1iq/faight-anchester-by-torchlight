// The Tea Kettle (E14): vehicle players can ride. Built on Token Attacher + Monk's Active Tiles; no module code.
// Run once in Foundry as GM. Creates the actor "The Tea Kettle" and the macro "E14: Place the Tea Kettle".
// The macro puts the vehicle in the middle of the current view:
//   - an invisible 3 x 4 carrier token (GM only) that the GM moves;
//   - the top-down tile, attached to the carrier with Token Attacher;
//   - on the tile, a Monk's Active Tiles enter/exit trigger: a token that enters snaps to the nearest free
//     seat (rows 2 to 4, three per row) and is attached to the carrier; a token that leaves is detached.
const MOD = 'faight-anchester-by-torchlight';
const ART = `modules/${MOD}/assets/scenes/abtl-e14-fx/abtl-tea-kettle-topdown.webp`;
const CARRIER = `modules/${MOD}/assets/scenes/abtl-e14-fx/abtl-tea-kettle-carrier.webp`; // GM-only outline: grab this to drive
const AVATAR = `modules/${MOD}/assets/tokenizer/npc-images/the_tea_kettle.Avatar.webp`;

// --- seating code stored inside the tile (Monk's Active Tiles "Run Code", runs on the GM) ---
const SEAT_CODE = `const MOD='${MOD}'; const s=tile.parent; const g=s.grid.size;
const carrier=s.tokens.find(t=>t.flags?.['token-attacher']?.attached?.Tile?.includes(tile.id)) ?? s.tokens.get(tile.flags?.[MOD]?.carrier); if(!carrier?.object) return;
const list=(arguments[0]?.tokens??[token]).filter(Boolean).map(t=>t.document??t).filter(t=>t.id!==carrier.id&&t.id!==tile.id);
// Vehicle-local coordinates: origin at the tile centre, turned with the tile. Cells are 3 wide, 4 long; row 0 is the hood.
const th=Math.toRadians(tile.rotation||0), co=Math.cos(th), si=Math.sin(th);
const cx=tile.x+tile.width/2, cy=tile.y+tile.height/2;
const toLocal=(x,y)=>{const dx=x-cx, dy=y-cy; return {x:dx*co+dy*si, y:-dx*si+dy*co};};
const toWorld=(lx,ly)=>({x:cx+lx*co-ly*si, y:cy+lx*si+ly*co});
const cellOf=(t)=>{const p=toLocal(t.x+t.width*g/2, t.y+t.height*g/2); return {c:Math.floor((p.x+1.5*g)/g), r:Math.floor((p.y+2*g)/g)};};
const onBoard=(t)=>{const k=cellOf(t); return k.c>=0&&k.c<3&&k.r>=0&&k.r<4;};
for (const td of list) {
  await new Promise(r=>setTimeout(r,100)); await td.object?.movementAnimationPromise; // judge by where the token ends
  if (method==='exit') { if (!onBoard(td)) { await tokenAttacher.detachElementFromToken(td.object, carrier.object, true); await td.unsetFlag('token-attacher','unlocked'); } continue; }
  if (td.width!==1||td.height!==1||!onBoard(td)) continue;
  const me=cellOf(td);
  const taken=new Set(s.tokens.filter(t=>t.id!==td.id&&t.id!==carrier.id&&onBoard(t)).map(t=>{const k=cellOf(t); return k.c+','+k.r;}));
  const free=[]; for (let r=1;r<=3;r++) for (let c=0;c<3;c++) if(!taken.has(c+','+r)) free.push([c,r]);
  if (!free.length) { ui.notifications.warn('The Tea Kettle is full.'); continue; }
  free.sort((a,b)=>Math.hypot(a[0]-me.c,a[1]-me.r)-Math.hypot(b[0]-me.c,b[1]-me.r));
  const [c,r]=free[0]; const w=toWorld((c+0.5)*g-1.5*g,(r+0.5)*g-2*g); const x=Math.round(w.x-g/2), y=Math.round(w.y-g/2);
  if (Math.abs(x-td.x)>1||Math.abs(y-td.y)>1) await td.update({x,y},{animate:false});
  if (td.flags?.['token-attacher']?.parent!==carrier.id) {
    await tokenAttacher.attachElementToToken(td.object, carrier.object, true);
    await tokenAttacher.setElementsMoveConstrainedStatus([td.object], true, true, {type:1}); // riders may still move: change seats or climb out
    await td.setFlag('token-attacher','unlocked',true); // riders stay selectable (Token Attacher releases attached tokens otherwise)
  }
}`;

// --- building the vehicle once on a scene (used to store it in the actor's prototype) ---
async function buildOnScene(actor, x, y) {
  const s = canvas.scene, g = s.grid.size;
  const td = await actor.getTokenDocument({ x, y, hidden: true, alpha: 1, sort: -10000 });
  const [carrier] = await s.createEmbeddedDocuments('Token', [td.toObject()]);
  const [tile] = await s.createEmbeddedDocuments('Tile', [{ texture: { src: ART }, x, y, width: 3 * g, height: 4 * g, locked: true,
    flags: { [MOD]: { part: 'tea-kettle' }, 'monks-active-tiles': {
      active: true, record: false, restriction: 'all', controlled: 'all', trigger: ['enter', 'exit', 'create'], allowpaused: true,
      usealpha: false, pointer: false, vision: false, pertoken: false, minrequired: 0, cooldown: null, chance: 100, fileindex: 0,
      actions: [{ action: 'runcode', data: { code: SEAT_CODE }, id: foundry.utils.randomID() }] } } }]);
  await new Promise(r => setTimeout(r, 300));
  await tokenAttacher.attachElementToToken(tile.object, carrier.object, true);
  return carrier;
}

// --- the placing macro: drops the actor at the view centre; Token Attacher brings the tile with it ---
const PLACE = `const MOD='${MOD}';
const actor=game.actors.find(a=>a.getFlag(MOD,'teaKettle')); if(!actor) return ui.notifications.error('Actor The Tea Kettle not found.');
const g=canvas.scene.grid.size;
const p=canvas.grid.getTopLeftPoint({x:canvas.stage.pivot.x-1.5*g, y:canvas.stage.pivot.y-2*g});
const td=await actor.getTokenDocument({x:p.x, y:p.y});
await canvas.scene.createEmbeddedDocuments('Token',[td.toObject()]);
ui.notifications.info('The Tea Kettle is here. Move the invisible carrier to drive it.');`;


// --- the dismount macro: selected tokens leave their seat and step off beside the vehicle ---
const DISMOUNT = `const MOD='${MOD}';
const sel=canvas.tokens.controlled.filter(t=>t.document.flags?.['token-attacher']?.parent);
if(!sel.length) return ui.notifications.warn('Select the tokens to take off the Tea Kettle.');
for (const t of sel) {
  const td=t.document, car=canvas.scene.tokens.get(td.flags['token-attacher'].parent); if(!car?.object) continue;
  const g=canvas.scene.grid.size, th=Math.toRadians(car.rotation||0), co=Math.cos(th), si=Math.sin(th);
  const cx=car.x+car.width*g/2, cy=car.y+car.height*g/2, dx=td.x+g/2-cx, dy=td.y+g/2-cy;
  const lx=dx*co+dy*si, ly=-dx*si+dy*co;                // seat in vehicle-local coordinates
  const ox=(lx>0.25*g?1:-1)*(1.5*g+0.5*g+4);              // step out on the nearer side (middle seats go left)
  const wx=cx+ox*co-ly*si, wy=cy+ox*si+ly*co;
  await tokenAttacher.detachElementFromToken(t, car.object, true);
  await td.unsetFlag('token-attacher','unlocked');
  await td.update({x:Math.round(wx-g/2), y:Math.round(wy-g/2), rotation:0}, {animate:true});
}
ui.notifications.info(sel.length+' off the Tea Kettle.');`;

// --- actor ---
const folder = game.folders.find(f => f.type === 'Actor' && f.name === 'NPCs' && f.folder?.name === 'E14') ?? null;
let actor = game.actors.find(a => a.getFlag(MOD, 'teaKettle'));
const proto = { name: 'The Tea Kettle', width: 3, height: 4, alpha: 1, hidden: true, lockRotation: false, actorLink: false,
  texture: { src: CARRIER }, displayName: CONST.TOKEN_DISPLAY_MODES.NONE, disposition: CONST.TOKEN_DISPOSITIONS.NEUTRAL, sort: -10000 };
if (actor) await actor.update({ img: AVATAR, prototypeToken: proto });
else actor = await Actor.create({ name: 'The Tea Kettle', type: 'vehicle', folder: folder?.id, img: AVATAR,
  flags: { [MOD]: { teaKettle: true } }, prototypeToken: proto });

// --- store tile + seating in the actor's prototype token (Token Attacher prototypeAttached) ---
// Needs a scene open. Builds the vehicle in the scene's top-left corner, assigns it to the prototype, removes it.
{
  const s = canvas.scene; const g = s.grid.size; const d = s.dimensions;
  const carrier = await buildOnScene(actor, d.sceneX, d.sceneY);
  await new Promise(r => setTimeout(r, 300));
  const data = carrier.toObject();
  for (const k of ['_id', 'x', 'y', 'actorId', 'delta', 'elevation', 'sort']) delete data[k];
  await actor.update({ 'prototypeToken.flags.-=token-attacher': null });   // drop the old stored vehicle, or Token Attacher keeps both
  await actor.update({ prototypeToken: { ...data, hidden: true, alpha: 1, name: 'The Tea Kettle' } });
  await new Promise(r => setTimeout(r, 300));
  const tiles = actor.prototypeToken.flags?.['token-attacher']?.prototypeAttached?.Tile ?? [];
  if (tiles.length > 1) await actor.update({ 'prototypeToken.flags.token-attacher.prototypeAttached.Tile': [tiles.at(-1)] }); // keep only the new tile
  await new Promise(r => setTimeout(r, 500));
  await carrier.delete();   // Token Attacher removes the attached tile with it
}

// --- macros ---
const mk = async (name, command, img) => { let m = game.macros.getName(name); if (m) await m.update({ command, img }); else m = await Macro.create({ name, type: 'script', img, command }); return m; };
const m = await mk('E14: Place the Tea Kettle', PLACE, AVATAR);
const md = await mk('E14: Dismount from the Tea Kettle', DISMOUNT, 'icons/skills/movement/feet-winged-boots-brown.webp');
return { actor: actor.id, macro: m.id, dismount: md.id };
