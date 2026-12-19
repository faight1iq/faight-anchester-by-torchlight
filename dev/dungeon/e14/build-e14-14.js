// 14.14 Need a Lift: closing image of E14 (the Atlas). A plain image scene, last in the EP14 folder.
const MOD = 'faight-anchester-by-torchlight';
const folder = game.folders.get('gcGuOh2Mkx7pRdSY');
const J = game.journal.get('Nc7kz8SHdAWIT6vk');
const page = J?.pages.getName('14.13 Midnight Square');
const data = {
  name: '14.14 Need a Lift', navName: 'Need a Lift', folder: folder.id, navigation: false,
  background: { src: `modules/${MOD}/assets/scenes/abtl-e14-14-14-need-a-lift.webp` },
  width: 1670, height: 941, padding: 0, backgroundColor: '#000000',
  grid: { type: 0, size: 100, distance: 5, units: 'ft', alpha: 0 },
  tokenVision: false, fog: { exploration: false },
  environment: { darknessLevel: 0, globalLight: { enabled: true } },
  initial: { x: 835, y: 470, scale: 1 },
  journal: J?.id ?? null, journalEntryPage: page?.id ?? null, sort: 1400014
};
let sc = game.scenes.getName('14.14 Need a Lift');
if (sc) await sc.update(data); else sc = await Scene.create(data);
const th = await sc.createThumbnail({ width: 300, height: 169 }); await sc.update({ thumb: th.thumb });
return { scene: sc.id };
