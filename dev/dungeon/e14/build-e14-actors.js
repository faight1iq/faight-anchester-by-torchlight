// Build E14 actors (Two Minutes to Midnight). Runs in the Foundry page (dnd5e 5.3). Rebuilds in place by flag slug.
// Runs in the Foundry page (dnd5e 5.3). Rebuilds in place by flag slug.
const MOD = 'faight-anchester-by-torchlight';
const rid = () => foundry.utils.randomID();
const P = s => `<p>${s}</p>`;
const ok = {};
async function icon(path, fallback = 'icons/svg/aura.svg') {
  if (ok[path] !== undefined) return ok[path] ? path : fallback;
  try { const r = await fetch('/' + path, { method: 'HEAD' }); ok[path] = r.ok; } catch (e) { ok[path] = false; }
  return ok[path] ? path : fallback;
}
const uses = (kind, n) => kind === 'recharge' ? { max: '1', spent: 0, recovery: [{ period: 'recharge', formula: String(n), type: 'recoverAll' }] }
  : kind === 'day' ? { max: '1', spent: 0, recovery: [{ period: 'day', type: 'recoverAll' }] } : { spent: 0, recovery: [] };
const consume = u => u ? { targets: [{ type: 'itemUses', target: '', value: '1', scaling: {} }], scaling: { allowed: false }, spellSlot: true } : { targets: [], scaling: { allowed: false }, spellSlot: true };
const dmgPart = (n, d, type) => ({ number: n, denomination: d, bonus: '', types: [type], custom: { enabled: false }, scaling: { number: 1 } });

async function passive(name, text, img) {
  return { name, type: 'feat', img: await icon(img), system: { type: { value: 'monster', subtype: '' }, description: { value: text } } };
}
async function attack(name, text, img, { bonus, reach, range, n, d, dtype, act = 'action', u }) {
  const id = rid();
  const sys = { type: { value: 'natural', baseItem: '' }, description: { value: text }, damage: { base: dmgPart(n, d, dtype) },
    range: range ? { value: range, units: 'ft' } : { reach: reach ?? 5, units: 'ft' }, uses: uses(u?.[0], u?.[1]), properties: [],
    activities: { [id]: { _id: id, type: 'attack', activation: { type: act, value: 1, override: false },
      attack: { flat: true, bonus: String(bonus), type: { value: range ? 'ranged' : 'melee', classification: 'weapon' }, critical: {} },
      damage: { includeBase: true, parts: [], critical: {} }, consumption: consume(u), range: { units: 'self', override: false } } } };
  return { name, type: 'weapon', img: await icon(img), system: sys };
}
async function save(name, text, img, { ability, dc, parts = [], onSave = 'none', act = 'action', u, conc = false }) {
  const id = rid();
  return { name, type: 'feat', img: await icon(img), system: { type: { value: 'monster', subtype: '' }, description: { value: text }, uses: uses(u?.[0], u?.[1]),
    activities: { [id]: { _id: id, type: 'save', activation: { type: act, value: 1, override: false }, save: { ability: [ability], dc: { calculation: '', formula: String(dc) } },
      damage: { onSave, parts }, consumption: consume(u), duration: conc ? { value: '1', units: 'minute', concentration: true, override: false } : { units: 'inst', concentration: false, override: false },
      range: { units: 'self', override: false } } } } };
}
async function util(name, text, img, { act = 'action', u, parts } = {}) {
  const id = rid();
  const a = parts ? { _id: id, type: 'damage', activation: { type: act, value: 1, override: false }, damage: { parts }, consumption: consume(u), range: { units: 'self', override: false } }
    : { _id: id, type: 'utility', activation: { type: act, value: 1, override: false }, consumption: consume(u), range: { units: 'self', override: false }, roll: { prompt: false, visible: false } };
  return { name, type: 'feat', img: await icon(img), system: { type: { value: 'monster', subtype: '' }, description: { value: text }, uses: uses(u?.[0], u?.[1]), activities: { [id]: a } } };
}
const ab = (s, d, c, i, w, ch, saves = []) => Object.fromEntries([['str', s], ['dex', d], ['con', c], ['int', i], ['wis', w], ['cha', ch]].map(([k, v]) => [k, { value: v, proficient: saves.includes(k) ? 1 : 0 }]));

// ---------- folders ----------
const top = game.folders.find(f => f.type === 'Actor' && f.name === 'E14 Two Minutes to Midnight');
const sub = async n => game.folders.find(f => f.type === 'Actor' && f.name === n && f.folder?.id === top.id) ?? await Folder.create({ name: n, type: 'Actor', folder: top.id });
const fCre = await sub('Creatures'), fNpc = await sub('NPCs');
const IMG = 'modules/faight-anchester-by-torchlight/assets/tokenizer/npc-images/';
const defs = [];
const I = {
  claw: 'icons/creatures/claws/claw-hooked-curved.webp', laugh: 'icons/magic/control/fear-fright-mask-orange.webp', jump: 'icons/skills/movement/feet-winged-boots-blue.webp',
  crowd: 'icons/environment/people/group.webp', hands: 'icons/skills/melee/unarmed-punch-fist.webp', torch: 'icons/sundries/lights/torch-black.webp', carry: 'icons/skills/movement/arrow-upward-yellow.webp',
  water: 'icons/magic/water/wave-water-blue.webp', drown: 'icons/magic/water/bubbles-air-water-blue.webp', voice: 'icons/magic/sonic/scream-wail-shout-teal.webp',
  gun: 'icons/weapons/guns/gun-pistol-flintlock-metal.webp', club: 'icons/weapons/clubs/club-baton-brown.webp', whistle: 'icons/tools/instruments/horn-white-gray.webp', line: 'icons/environment/people/infantry-army.webp',
  fire: 'icons/magic/fire/flame-burning-hand-orange.webp', light: 'icons/magic/light/explosion-star-glow-orange.webp', gasfire: 'icons/magic/fire/beam-jet-stream-embers.webp', burst: 'icons/magic/fire/explosion-fireball-large-orange.webp',
  tongue: 'icons/creatures/abilities/mouth-teeth-long-red.webp', gas: 'icons/magic/air/fog-gas-smoke-swirling-green.webp', quake: 'icons/magic/earth/projectile-stone-boulder-brown.webp', hole: 'icons/magic/movement/portal-vortex-orange.webp',
  cleaver: 'icons/weapons/axes/axe-broad-black.webp', hamstring: 'icons/skills/wounds/injury-pain-body-orange.webp', hook: 'icons/tools/hand/hook-steel.webp', brute: 'icons/skills/melee/strike-hammer-destructive-orange.webp',
};
const bio = (who, gm, intent) => P(who) + (gm ? P('<strong>GM:</strong> ' + gm) : '') + P('<em>Intent:</em> ' + intent);
const swarmCI = ['charmed', 'frightened', 'grappled', 'paralyzed', 'prone', 'restrained', 'stunned'];

defs.push({ slug: 'gassed-citizen', folder: fCre.id, name: 'Gassed Citizen', size: 'med', tok: 1, img: 'gassed_citizen',
  bio: bio('An ordinary citizen of Anchester driven mad by Orme\'s gas falling with the rain. Laughing and weeping. Used in groups of 4 to 8.', 'They are innocent people. Killing one is still killing a citizen.', 'reach whoever is loudest or brightest and laugh into their face.'),
  sys: { abilities: ab(14, 16, 12, 6, 6, 10), hp: 40, ac: 16, walk: 30, climb: 30, cr: 8, type: 'humanoid', subtype: 'Human', align: 'Chaotic Neutral', ci: ['frightened'], langs: [] },
  items: [
    await passive('Disposition: Swarmer', P('Runs at whoever is loudest or brightest, climbs anything in the way, and never retreats.'), I.crowd),
    await attack('Clawing Hands', P('<em>Melee Attack Roll:</em> +17, reach 5 ft. <em>Hit:</em> 15 (2d10 + 4) Slashing damage.'), I.claw, { bonus: 17, reach: 5, n: 2, d: 10, dtype: 'slashing' }),
    await save('Catching Laughter (Recharge 5–6)', P('The citizen laughs into the face of a creature within 5 feet. <em>Wisdom Saving Throw:</em> DC 19. <em>Failure:</em> 30 (5d10 + 2) Psychic damage, and the creature gains a Tormenting Hex. Until the Hex ends, it laughs aloud whenever it rolls a 1 on a d20.'), I.laugh, { ability: 'wis', dc: 19, parts: [dmgPart(5, 10, 'psychic')], u: ['recharge', 5] }),
    await util('Leap', P('<strong>Bonus Action.</strong> The citizen jumps up to 15 feet, onto a vehicle, a wall or another creature\'s back. It doesn\'t provoke Opportunity Attacks.'), I.jump, { act: 'bonus' }),
  ] });
defs.push({ slug: 'the-mob', folder: fCre.id, name: 'The Mob', size: 'grg', tok: 4, img: 'the_mob',
  bio: bio('A street crowd gone mad together under the gas rain: hundreds of laughing, weeping citizens moving as one body.', 'A loud noise or bright light pulls it (Follow the Noise). Performance or Persuasion DC 20 can turn its madness onto something else.', 'roll over whatever is in its way.'),
  sys: { abilities: ab(20, 10, 14, 4, 6, 12), hp: 237, ac: 18, walk: 30, cr: 16, type: 'humanoid', subtype: 'Swarm', align: 'Chaotic Neutral', dr: ['bludgeoning', 'piercing', 'slashing'], ci: swarmCI, langs: [] },
  items: [
    await passive('Disposition: Tide', P('Moves toward the loudest sound and the brightest light. It never chooses a target; it rolls over whatever is there.'), I.crowd),
    await passive('Swarm', P('The mob can occupy another creature\'s space and vice versa, and move through any opening large enough for a Medium humanoid. It can\'t regain Hit Points or gain Temporary Hit Points.'), I.crowd),
    await passive('Follow the Noise', P('A creature that uses its action to make a great noise or light (a gunshot into the air, a thunder or light spell, a Performance check of 20 or higher) pulls the mob up to 30 feet toward a point it chooses.'), I.voice),
    await attack('Many Hands', P('<em>Melee Attack Roll:</em> +17, reach 5 ft. <em>Hit:</em> 30 (4d10 + 8) Bludgeoning damage. The target makes a DC 19 Strength saving throw. <em>Failure:</em> one object it is holding (the GM\'s choice) is pulled away into the crowd and is lost until the mob is destroyed.'), I.hands, { bonus: 17, reach: 5, n: 4, d: 10, dtype: 'bludgeoning' }),
    await save('Carried Off (Recharge 5–6)', P('<em>Strength Saving Throw:</em> DC 19, each creature in the mob\'s space. <em>Failure:</em> 60 (10d10 + 5) Bludgeoning damage, and the creature is carried 30 feet in a direction the GM chooses and has the Prone condition. <em>Success:</em> Half damage only.'), I.carry, { ability: 'str', dc: 19, parts: [dmgPart(10, 10, 'bludgeoning')], onSave: 'half', u: ['recharge', 5] }),
    await util('Torches', P('<strong>Bonus Action.</strong> One object or vehicle in the mob\'s space catches fire. A creature that starts its turn touching it takes 11 (2d10) Fire damage.'), I.torch, { act: 'bonus', parts: [dmgPart(2, 10, 'fire')] }),
  ] });
defs.push({ slug: 'drowned-hands', folder: fCre.id, name: 'Drowned Hands', size: 'huge', tok: 3, img: 'drowned_hands',
  bio: bio('The gassed citizens who walked into the flooded underpass and stayed there: pale hands and faces under black water.', 'They can\'t leave the water. The Kettle can\'t move until the swarm is broken or it is pulled free (Athletics DC 20).', 'hold anything that enters the water and drag it down.'),
  sys: { abilities: ab(20, 12, 16, 3, 8, 6), hp: 158, ac: 17, walk: 10, swim: 40, cr: 15, type: 'humanoid', subtype: 'Swarm', align: 'Neutral Evil', dr: ['bludgeoning', 'piercing', 'slashing'], ci: swarmCI, dv: 120, langs: [] },
  items: [
    await passive('Disposition: Ambusher', P('Waits under the surface until something enters the water, then comes up all at once.'), I.water),
    await passive('Black Water', P('The hands have Total Cover while they are underwater and haven\'t attacked since the start of their last turn. They can\'t leave the water.'), I.water),
    await passive('Swarm', P('The hands can occupy another creature\'s space and vice versa, and move through any opening in the water large enough for a Medium humanoid. They can\'t regain Hit Points or gain Temporary Hit Points.'), I.water),
    await attack('Cold Grip', P('<em>Melee Attack Roll:</em> +17, reach 10 ft. <em>Hit:</em> 23 (4d8 + 5) Bludgeoning damage, and the target\'s Speed is 0 until the start of its next turn.'), I.hands, { bonus: 17, reach: 10, n: 4, d: 8, dtype: 'bludgeoning' }),
    await save('Down Among Us (Recharge 5–6)', P('<em>Strength Saving Throw:</em> DC 19, one creature in the water or at its edge within 10 feet. <em>Failure:</em> 46 (8d10 + 2) Necrotic damage, the creature is dragged 20 feet into deep water, and it swallows the poisoned water: it gains a Rotting Hex. <em>Success:</em> Half damage only.'), I.drown, { ability: 'str', dc: 19, parts: [dmgPart(8, 10, 'necrotic')], onSave: 'half', u: ['recharge', 5] }),
    await save('Voices of the Drowned', P('<strong>Bonus Action.</strong> The faces under the water speak in the voice of someone one creature within 60 feet has lost. <em>Wisdom Saving Throw:</em> DC 19. <em>Failure:</em> it has Disadvantage on its next attack roll.'), I.voice, { ability: 'wis', dc: 19, act: 'bonus' }),
  ] });
defs.push({ slug: 'gassed-special-police-officer', folder: fCre.id, name: 'Gassed Special Police Officer', size: 'med', tok: 1, img: 'gassed_special_police_officer',
  bio: bio('A Special Police officer still on duty after the gas took him. Grinning and weeping, in a black greatcoat and breastplate with no insignia.', 'Three climb out of the wrecked lorry (14.04).', 'hold the line and shoot rioters; everyone not in uniform is a rioter.'),
  sys: { abilities: ab(16, 16, 18, 8, 10, 10), hp: 119, ac: 17, walk: 30, cr: 14, type: 'humanoid', subtype: 'Human', align: 'Lawful Evil', ci: ['frightened'], langs: ['common'] },
  items: [
    await passive('Disposition: Line', P('Holds a firing line from cover with the other officers and advances only when the line advances.'), I.line),
    await passive('Still on Duty', P('The officer treats anyone not in a Special Police uniform as a rioter.'), I.line),
    await attack('Service Revolver', P('<em>Ranged Attack Roll:</em> +17, range 90/180 ft. <em>Hit:</em> 23 (4d8 + 5) Piercing damage.'), I.gun, { bonus: 17, range: 90, n: 4, d: 8, dtype: 'piercing' }),
    await attack('Truncheon (Recharge 5–6)', P('<em>Melee Attack Roll:</em> +17, reach 5 ft. <em>Hit:</em> 46 (8d10 + 2) Bludgeoning damage, and the target gains a head Trauma: it has Disadvantage on Wisdom (Perception) checks and on Concentration saving throws until it finishes a Long Rest.'), I.club, { bonus: 17, reach: 5, n: 8, d: 10, dtype: 'bludgeoning', u: ['recharge', 5] }),
    await util('Whistle (1/Day)', P('<strong>Bonus Action.</strong> Two Gassed Citizens arrive at the edge of the map at the start of the next round.'), I.whistle, { act: 'bonus', u: ['day'] }),
    await util('Shoot the Runner', P('<strong>Reaction.</strong> <em>Trigger:</em> a creature the officer can see moves more than 20 feet on its turn. <em>Response:</em> the officer makes one Service Revolver attack against it.'), I.gun, { act: 'reaction' }),
  ] });
defs.push({ slug: 'the-burning-man', folder: fCre.id, name: 'The Burning Man', size: 'med', tok: 1, img: 'the_burning_man',
  bio: bio('A gas-works man who walked out of a burst gas main still burning and laughing.', 'Water puts out a creature he has set alight. He explodes when he drops (Last Laugh).', 'walk straight at the nearest living creature and take it into the fire.'),
  sys: { abilities: ab(18, 12, 18, 6, 6, 8), hp: 119, ac: 17, walk: 30, cr: 14, type: 'humanoid', subtype: 'Human', align: 'Chaotic Neutral', di: ['fire'], ci: ['frightened', 'prone'], langs: [] },
  items: [
    await passive('Disposition: Hunter', P('Walks straight at the nearest living creature. He never runs and never stops.'), I.fire),
    await passive('Living Torch', P('The man sheds Bright Light in a 60-foot radius. No creature in that light can be Hidden.'), I.light),
    await attack('Burning Hands', P('<em>Melee Attack Roll:</em> +17, reach 5 ft. <em>Hit:</em> 18 (4d6 + 4) Fire damage, and the target catches fire: it takes 11 (2d10) Fire damage at the start of each of its turns until it or another creature uses an action to put it out, or it enters water.'), I.fire, { bonus: 17, reach: 5, n: 4, d: 6, dtype: 'fire' }),
    await save('Open the Main (Recharge 5–6)', P('The man tears open a gas pipe or lamp and the gas lights in a 60-foot line, 5 feet wide. <em>Dexterity Saving Throw:</em> DC 19, each creature in the line. <em>Failure:</em> 36 (8d8) Fire damage, and the creature gains a Fumbling Hex from its burned hands. <em>Success:</em> Half damage only.'), I.gasfire, { ability: 'dex', dc: 19, parts: [dmgPart(8, 8, 'fire')], onSave: 'half', u: ['recharge', 5] }),
    await save('Last Laugh', P('When the man drops to 0 Hit Points, the gas in him lights. <em>Dexterity Saving Throw:</em> DC 19, each creature within 15 feet. <em>Failure:</em> 36 (8d8) Fire damage. <em>Success:</em> Half damage.'), I.burst, { ability: 'dex', dc: 19, parts: [dmgPart(8, 8, 'fire')], onSave: 'half', act: 'special' }),
  ] });
defs.push({ slug: 'the-gullet', folder: fCre.id, name: 'The Gullet', size: 'huge', tok: 3, img: 'the_gullet',
  bio: bio('Something living in the sewers that grew fat on Orme\'s gas: huge, pale and eyeless, all mouth and tongue.', 'It drags the Tea Kettle 5 feet into the sinkhole each round; at 15 feet the Kettle falls. Athletics or Tinker\'s Tools DC 20 (an action) hauls it back 5 feet.', 'pull whatever is at the rim down into the hole.'),
  sys: { abilities: ab(24, 10, 16, 5, 12, 4), hp: 237, ac: 18, walk: 20, climb: 20, swim: 40, cr: 16, type: 'aberration', subtype: 'Mythos', align: 'Unaligned', dr: ['poison'], ci: ['prone'], bs: 30, langs: [] },
  items: [
    await passive('Disposition: Lurker', P('Stays in the sinkhole and feeds on whatever falls in. It won\'t climb out.'), I.hole),
    await passive('Below', P('The Gullet has Three-Quarters Cover from creatures at the rim.'), I.hole),
    await passive('Dragging the Kettle', P('At the end of each of the Gullet\'s turns, the Tea Kettle slides 5 feet further into the sinkhole. When it has slid 15 feet, it falls in. A creature can use an action to make a DC 20 Strength (Athletics) or Tinker\'s Tools check to haul it back 5 feet.'), I.hole),
    await attack('Tongue', P('<em>Melee Attack Roll:</em> +18, reach 30 ft. <em>Hit:</em> 30 (4d10 + 8) Acid damage, and the target is pulled 20 feet straight toward the sinkhole.'), I.tongue, { bonus: 18, reach: 30, n: 4, d: 10, dtype: 'acid' }),
    await save('Sewer Breath (Recharge 5–6)', P('The Gullet breathes out the gas it has fed on in a 60-foot cone. <em>Constitution Saving Throw:</em> DC 19, each creature in the cone. <em>Failure:</em> 60 (10d10 + 5) Poison damage, and the creature has the Poisoned condition until it finishes a Short Rest. <em>Success:</em> Half damage only.'), I.gas, { ability: 'con', dc: 19, parts: [dmgPart(10, 10, 'poison')], onSave: 'half', u: ['recharge', 5] }),
    await save('Shake the Street', P('<strong>Bonus Action.</strong> The rim cracks. <em>Dexterity Saving Throw:</em> DC 19, each creature within 10 feet of the rim. <em>Failure:</em> it slides 10 feet toward the hole and has the Prone condition.'), I.quake, { ability: 'dex', dc: 19, act: 'bonus' }),
  ] });
defs.push({ slug: 'the-butcher', folder: fCre.id, name: 'The Butcher', size: 'med', tok: 1, img: 'the_butcher',
  bio: bio('A Brasshold butcher the gas has made into something stronger than a man, but still a man. Cleaver and meat hook.', 'If the players drive on, the family under the carriage dies; each player makes a DC 16 Wisdom save or gains a Tormenting Nox.', 'go for whoever looks weakest and stay on them.'),
  sys: { abilities: ab(22, 14, 13, 6, 8, 6), hp: 198, ac: 18, walk: 40, cr: 15, type: 'humanoid', subtype: 'Human', align: 'Chaotic Evil', ci: ['frightened'], langs: ['common'] },
  items: [
    await passive('Disposition: Brute', P('Goes for whoever looks weakest and stays on them until they stop moving.'), I.brute),
    await passive('Not Done Yet (1/Day)', P('When the Butcher drops to 0 Hit Points, he drops to 1 Hit Point instead.'), I.brute),
    await attack('Cleaver', P('<em>Melee Attack Roll:</em> +18, reach 5 ft. <em>Hit:</em> 30 (4d10 + 8) Slashing damage.'), I.cleaver, { bonus: 18, reach: 5, n: 4, d: 10, dtype: 'slashing' }),
    await attack('Hamstring (Recharge 5–6)', P('<em>Melee Attack Roll:</em> +18, reach 5 ft. <em>Hit:</em> 60 (10d10 + 5) Slashing damage, and the target gains a leg Trauma: its Speed is halved until it receives magical healing or finishes a Long Rest.'), I.hamstring, { bonus: 18, reach: 5, n: 10, d: 10, dtype: 'slashing', u: ['recharge', 5] }),
    await save('Meat Hook', P('<strong>Bonus Action.</strong> The Butcher swings a hook at one creature within 15 feet. <em>Strength Saving Throw:</em> DC 19. <em>Failure:</em> it is pulled 10 feet toward him.'), I.hook, { ability: 'str', dc: 19, act: 'bonus' }),
  ] });

const report = [];
for (const d of defs) {
  const s = d.sys;
  const system = {
    abilities: s.abilities,
    attributes: { ac: { calc: 'flat', flat: s.ac }, hp: { value: s.hp, max: s.hp }, movement: { walk: s.walk, climb: s.climb ?? 0, swim: s.swim ?? 0, units: 'ft' }, senses: { darkvision: s.dv ?? 0, blindsight: s.bs ?? 0, units: 'ft' } },
    details: { cr: s.cr, type: { value: s.type, subtype: s.subtype ?? '' }, alignment: s.align, biography: { value: d.bio } },
    traits: { size: d.size, di: { value: s.di ?? [] }, dr: { value: s.dr ?? [] }, ci: { value: s.ci ?? [] }, languages: { value: s.langs ?? [], custom: '' } },
  };
  const flags = { [MOD]: { adventure: 'E14', role: d.folder === fNpc.id ? 'npc' : 'monster', slug: d.slug } };
  const has = async p => { try { return (await fetch('/' + p, { method: 'HEAD' })).ok; } catch (e) { return false; } };
  const tex = d.img && await has(IMG + d.img + '.Token.webp') ? IMG + d.img + '.Token.webp' : 'icons/svg/mystery-man.svg';
  const proto = { width: d.tok, height: d.tok, disposition: -1, actorLink: false, displayName: 20, displayBars: 20, bar1: { attribute: 'attributes.hp' }, texture: { src: tex } };
  const aimg = d.img && await has(IMG + d.img + '.Avatar.webp') ? IMG + d.img + '.Avatar.webp' : tex;
  let a = game.actors.find(x => x.flags?.[MOD]?.slug === d.slug);
  if (a) { await a.deleteEmbeddedDocuments('Item', a.items.map(i => i.id)); await a.update({ name: d.name, folder: d.folder, img: aimg, system, flags, prototypeToken: proto }); }
  else a = await Actor.create({ name: d.name, type: 'npc', folder: d.folder, img: aimg, system, flags, prototypeToken: proto });
  await a.createEmbeddedDocuments('Item', d.items);
  const up = a.items.filter(i => i.type === 'weapon').map(w => ({ _id: w.id, [`system.activities.${w.system.activities.contents[0].id}.attack.ability`]: 'none' }));
  if (up.length) await a.updateEmbeddedDocuments('Item', up);
  report.push([d.name, a.id, a.items.size]);
}
report.push(['icon fallbacks', Object.entries(ok).filter(([k, v]) => !v).map(([k]) => k)]);
return report;
