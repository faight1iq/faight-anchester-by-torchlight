# E15 creature specs -> creatures.json (consumed by build-e15-creatures.js)
import json
A=lambda s,d,c,i,w,ch:dict(str=s,dex=d,con=c,int=i,wis=w,cha=ch)
def atk(name,dmg,types,desc,reach=10,icon='',recharge=None,act='action'):
    return dict(kind='attack',name=name,bonus=16,reach=reach,dmg=dmg,types=types,desc=desc,icon=icon,recharge=recharge,act=act)
def save(name,ab,dc,dmg,types,desc,onSave='half',icon='',recharge=None,tmpl=None,act='action'):
    return dict(kind='save',name=name,ab=ab,dc=dc,dmg=dmg,types=types,desc=desc,onSave=onSave,icon=icon,recharge=recharge,tmpl=tmpl,act=act)
def feat(name,desc,act=None,icon='',recharge=None):
    return dict(kind='feat',name=name,desc=desc,act=act,icon=icon,recharge=recharge)

RAIDER=("<p><strong>Disposition: Raider.</strong> Opens with its breath if charged, fights for two rounds, then flies into the nearest cloud tower and is gone. It leaves at once if it drops below half its hit points.</p>")
YOUNG=("<p><strong>Young Dragon (life stage).</strong> A Zeshagu lung dragon of the Young stage: serpentine body, long legs, small spines along its back. It flies through its qi. Gargantuan; on the Atlas it is about 80 feet long; its flying token is 22 by 8 squares (55 by 20 feet).</p>")
def qi(cantrip,spells):
    return feat('Qi Spellcasting',f"<p>The dragon casts spells through its qi, needing no components (spell save DC 18, +16 to hit with spell attacks).</p><p><strong>At will:</strong> {cantrip}</p><p><strong>1/day each:</strong> {', '.join(spells)}</p>",act='action',icon='icons/magic/control/energy-stream-link-spiral-blue.webp')
def dragon(slug,name,color,role,imm,cond,items,cantrip,spells,img):
    return dict(slug=slug,name=name,type='dragon',size='grg',tokenW=22,tokenH=8,cr=15,hp=198,hpFormula='12d20 + 72',ac=18,
        abilities=A(26,18,22,16,16,18),saves=['dex','con','wis'],skills={'prc':1,'ste':1},
        speed=dict(walk=30,fly=120,hover=True),senses=dict(blindsight=60,darkvision=120),languages=['draconic','common'],
        di=imm,ci=cond,dr=[],align='Lawful Evil',img=img,
        bio=f"<p><em>{role}</em></p>"+YOUNG+RAIDER,
        spellDC=18,spellAtk=16,cantrip=cantrip,spells=spells,
        items=[feat('Young Dragon',YOUNG,icon='icons/creatures/reptiles/dragon-horned-blue.webp'),feat('Disposition: Raider',RAIDER,icon='icons/magic/movement/trail-streak-zigzag-yellow.webp')]+items+[qi(cantrip,spells)])
C=[]
C.append(dragon('cinder-lung','Cinder Lung (Young Red Dragon)','red','Brute. Sets the ship on fire.',['fire'],[],[
 atk('Furnace Bite','10d8',['fire'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 45 (10d8) fire damage.</p>",icon='icons/creatures/abilities/mouth-teeth-fire-orange.webp'),
 save('Kindling Breath','dex',18,'20d8',['fire'],"<p>60-foot cone. Dexterity saving throw, DC 18. <em>Failure:</em> 90 (20d8) fire damage. <em>Success:</em> half damage.</p><p>The deck, sails and rigging in the cone catch fire. A creature that starts its turn in a burning 5-foot square takes 22 (5d8) fire damage. A creature puts out one square with an action (a bucket from the rail, a blanket, a cloak). Burning squares spread 5 feet at the end of each round until put out.</p>",recharge=5,tmpl=('cone',60),icon='icons/magic/fire/beam-jet-stream-embers.webp'),
 feat('Climb on the Heat',"<p>The dragon flies up to 40 feet straight up or away from the ship. It doesn't provoke Opportunity Attacks.</p>",act='bonus',icon='icons/magic/fire/flame-burning-skeleton-explosion.webp'),
 feat('Ash Shroud',"<p>When the dragon is hit by a ranged attack, it exhales soot around itself. Ranged attacks against it have Disadvantage until the start of its next turn.</p>",act='reaction',icon='icons/magic/air/fog-gas-smoke-swirling-gray.webp'),
],'Fire Bolt',['Scorching Ray','Fireball'],'cinder-lung'))
C.append(dragon('thunder-lung','Thunder Lung (Young Blue Dragon)','blue','Skirmisher. Calls down a bolt the players can see coming.',['lightning'],[],[
 atk('Rake','7d10',['slashing'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 38 (7d10) slashing damage, and the target can't take Reactions until the start of its next turn.</p>",icon='icons/creatures/claws/claw-talons-glowing-orange.webp'),
 save('Marked by the Storm','dex',18,'14d10',['lightning'],"<p>A crackling halo forms over one creature the dragon can see. At the start of the dragon's next turn, lightning strikes the marked creature and everything within 10 feet of it. Dexterity saving throw, DC 18. <em>Failure:</em> 76 (14d10) lightning damage, and the creature has the Deafened condition until it finishes a Long Rest (burst eardrums; <em>Lesser Restoration</em> or a medic's kit with a DC 15 Medicine check ends it). <em>Success:</em> half damage.</p><p>The marked creature knows it is marked and can move away from its friends.</p>",recharge=5,tmpl=('radius',10),icon='icons/magic/lightning/bolt-strike-blue.webp'),
 feat('Lightning Pass',"<p>The dragon flies up to 60 feet in a straight line. It doesn't provoke Opportunity Attacks this turn.</p>",act='bonus',icon='icons/magic/lightning/bolt-forked-blue.webp'),
 feat('Arc',"<p>When a creature within 10 feet of the dragon hits it with a metal weapon, lightning jumps to that creature: 19 (3d12) lightning damage.</p>",act='reaction',icon='icons/magic/lightning/bolts-salvo-clouds-sky.webp'),
],'Shocking Grasp',['Thunderwave','Lightning Bolt'],'thunder-lung'))
C.append(dragon('miasma-lung','Miasma Lung (Young Green Dragon)','green','Controller. Blinds the deck and hunts from the fog.',['poison'],['poisoned'],[
 atk('Bite','7d10',['piercing'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 38 (7d10) piercing damage, and the target has the Poisoned condition until the end of its next turn.</p>",icon='icons/creatures/abilities/mouth-teeth-long-red.webp'),
 save('Green Shroud','con',18,'14d10',['poison'],"<p>The dragon breathes a 30-foot-radius cloud centred on a point within 120 feet. Constitution saving throw, DC 18, for each creature in it. <em>Failure:</em> 76 (14d10) poison damage. <em>Success:</em> half damage.</p><p>The cloud is Heavily Obscured and stays until a strong wind clears it: the helm turns the Atlas into the wind (an action and a DC 15 check with vehicles or Strength), or 1 minute passes. A creature that starts its turn in the cloud takes 19 (3d12) poison damage.</p>",recharge=5,tmpl=('radius',30),icon='icons/magic/air/fog-gas-smoke-dense-green.webp'),
 feat('Fade',"<p>While the dragon is in fog, cloud or a cloud tower, it takes the Hide action and flies up to 30 feet.</p>",act='bonus',icon='icons/magic/perception/silhouette-stealth-shadow.webp'),
 feat('Slip the Net',"<p>When the dragon drops below half its hit points, it flies up to 60 feet without provoking Opportunity Attacks.</p>",act='reaction',icon='icons/magic/movement/trail-streak-impact-blue.webp'),
],'Poison Spray',['Misty Step','Stinking Cloud'],'miasma-lung'))
C.append(dragon('tar-lung','Tar Lung (Young Black Dragon)','black','Ambusher and grappler. Snatches a crewman off the deck.',['acid'],[],[
 atk('Tar Bite','7d10',['acid'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 38 (7d10) acid damage, and the target has the Grappled condition (escape DC 18).</p>",icon='icons/creatures/abilities/mouth-teeth-sharp.webp'),
 atk('Snatch and Climb','14d10',['piercing','acid'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 76 (14d10) piercing and acid damage, the target has the Grappled condition (escape DC 18), and the dragon flies up to 60 feet carrying it.</p><p>If the dragon takes 40 or more damage in one turn, it drops the creature. A dropped creature away from the ship falls; a dart pilot, a rope from the rail or <em>Feather Fall</em> can catch it.</p>",recharge=5,icon='icons/creatures/claws/claw-hooked-curved.webp'),
 feat('Tar Spit',"<p>A 10-foot square within 60 feet becomes sticky tar: difficult terrain, and a creature that ends its turn there can't move until it frees itself with an action. A creature scrapes a square clean with an action.</p>",act='bonus',icon='icons/magic/acid/projectile-faceted-glob.webp'),
 feat('Plummet',"<p>When the dragon is targeted by an attack, it drops 20 feet. The attack has Disadvantage.</p>",act='reaction',icon='icons/magic/movement/abstract-ribbons-red-orange.webp'),
],'Acid Splash',['Darkness','Acid Arrow'],'tar-lung'))
C.append(dragon('rime-lung','Rime Lung (Young White Dragon)','white','Duelist. Freezes crew to the deck.',['cold'],[],[
 atk('Ice Claw','7d10',['cold'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 38 (7d10) cold damage, and the target's Speed is halved until the end of its next turn.</p>",icon='icons/magic/water/ice-crystal-white.webp'),
 atk('Hoarfrost Breath','14d10',['cold'],"<p>60-foot line, 10 feet wide. The dragon makes one attack roll (+16) against each creature in the line. <em>Hit:</em> 76 (14d10) cold damage, and the creature is encased in ice: it has the Restrained condition until a creature uses an action to break the ice, or it takes 10 or more fire damage. <em>Miss:</em> half damage.</p>",reach=60,recharge=5,icon='icons/magic/water/projectile-icecicle-glowing.webp'),
 feat('Frost Step',"<p>The dragon flies up to 30 feet, and it can land on and cling to the hull or rigging.</p>",act='bonus',icon='icons/magic/water/snowflake-ice-blue-white.webp'),
 feat('Tail Parry',"<p>When a melee attack would hit the dragon, it adds 4 to its AC against that attack.</p>",act='reaction',icon='icons/equipment/shield/heater-steel-boss-red.webp'),
],'Ray of Frost',['Misty Step','Sleet Storm'],'rime-lung'))
PH_F=("<p><strong>Disposition: Formation.</strong> Rides through the ship in straight lines and never splits up. Withdraws with the dragons, or when it drops below half its hit points.</p>")
C.append(dict(slug='stormcavalry-phalanx',name='Chyzen Stormcavalry Phalanx',type='celestial',subtype='Dragonborn',swarm='med',size='huge',tokenW=8,tokenH=8,cr=19,hp=237,hpFormula='22d12 + 94',ac=18,
 abilities=A(22,14,22,12,16,14),saves=['str','con','wis'],skills={},speed=dict(walk=60,fly=120,hover=False),senses=dict(darkvision=60),languages=['draconic'],
 di=['lightning'],dr=['bludgeoning','piercing','slashing'],drBypass=['mgc'],ci=['charmed','frightened','grappled','paralyzed','petrified','prone','restrained'],align='Lawful Neutral',img='stormcavalry-phalanx',
 bio="<p>A disciplined block of Chyzen samurai mounted on storm-bred kirin, advancing as one body of steel and thunder. The air hums with restrained lightning. They do not break formation.</p>"+PH_F+"<p>On the Atlas it fills its 20 by 20 foot swarm space (8 by 8 squares).</p>",
 items=[feat('Disposition: Formation',PH_F,icon='icons/magic/movement/chevrons-down-yellow.webp'),
  feat('Swarm',"<p>The phalanx can move through Large or smaller spaces. It can't regain hit points or gain temporary hit points. Its damage is halved while it has half its hit points or fewer.</p>",icon='icons/environment/people/charge.webp'),
  feat('Disciplined Formation',"<p>The phalanx can't be knocked Prone and can't be forcibly moved unless the effect could move a Gargantuan creature.</p>",icon='icons/equipment/shield/oval-wooden-boss-steel.webp'),
  feat('Storm Discipline',"<p>A creature that ends its turn within 30 feet of the phalanx takes 15 (3d10) lightning damage.</p>",icon='icons/magic/lightning/orb-ball-blue.webp'),
  atk('Lance Rank','4d10 + 8',['piercing'],"<p><em>Melee Attack Roll:</em> +16, reach 10 ft. <em>Hit:</em> 30 (4d10 + 8) piercing damage.</p>",icon='icons/weapons/polearms/spear-flared-steel.webp'),
  atk('Thunder Charge','11d10',['piercing','lightning'],"<p>The phalanx flies up to 120 feet in a straight line and can pass through creatures' spaces. It makes one Lance Rank attack roll (+16) against each creature whose space it passes through. <em>Hit:</em> 60 (11d10) piercing and lightning damage, and the creature has the Prone condition and is pushed 10 feet in the direction of the charge, which can carry it over the rail. <em>Miss:</em> half damage.</p>",recharge=5,icon='icons/magic/lightning/bolt-strike-forked-blue.webp'),
  feat('Rolling Momentum',"<p>If the phalanx used Thunder Charge this turn, creatures it hit have Disadvantage on their next attack roll against it.</p>",icon='icons/skills/movement/arrows-up-trio-red.webp'),
  feat('Reform',"<p>The phalanx wheels and flies up to 30 feet. It doesn't provoke Opportunity Attacks.</p>",act='bonus',icon='icons/skills/movement/arrow-upward-yellow.webp'),
  feat('Shield Wall',"<p>When the phalanx is hit by a ranged attack, it adds 3 to its AC against that attack.</p>",act='reaction',icon='icons/equipment/shield/round-wooden-boss-steel-brown.webp')]))

EB=dict(slug='cinder-lung-adult',name='Adult Cinder Lung (Red Dragon)',type='dragon',size='grg',tokenW=36,tokenH=12,cr=18,hp=474,hpFormula='26d20 + 201',ac=22,
 abilities=A(28,14,26,18,16,22),saves=['dex','con','wis','cha'],skills={'prc':1},speed=dict(walk=40,fly=120,hover=True),senses=dict(blindsight=60,darkvision=120),
 languages=['draconic','common'],di=['fire'],dr=[],ci=[],align='Lawful Evil',img='cinder-lung-adult',spellDC=19,spellAtk=17,cantrip='Fire Bolt',
 spells=['Scorching Ray','Fireball','Wall of Fire','Flame Strike'],epic=True,
 bio="<p><em>Epic Boss. The lighthouse dragon.</em></p><p><strong>Adult Dragon (life stage).</strong> A Zeshagu lung dragon of the Adult stage, about 125 feet long. Colossal; its flying token on the Atlas is 36 by 12 squares (90 by 30 feet). Flies without effort.</p>",
 items=[
  feat('Init 10 (Epic Boss)',"<p>The dragon does not roll initiative. On initiative count 10 it rolls its recharges, moves up to its Speed and takes one action. After each player character's turn it may take one Response. On its own turn it only moves and acts as above.</p>",icon='icons/magic/time/clock-stopwatch-white-blue.webp'),
  feat('Epic Boss Resistance',"<p>When the dragon would suffer an effect, it rolls a d20. On an 11 or higher, the effect ends.</p>",icon='icons/magic/defensive/shield-barrier-glowing-triangle-orange.webp'),
  feat('Disposition: Lighthouse Hunter',"<p>Fights within sight of the lighthouse. Burns the sails and the helm first, then whoever hurt it last. Never leaves the fight while the Atlas flies.</p>",icon='icons/magic/fire/flame-burning-eye.webp'),
  feat('Cracked Kiln',"<p>While Bloodied, the dragon's scales split and glow, and Kiln Breath recharges on a 4-6.</p>",icon='icons/magic/fire/explosion-embers-evade-silhouette.webp'),
  atk('Furnace Maw','9d10 + 1',['fire'],"<p>The dragon moves up to 10 feet. <em>Melee Attack Roll:</em> +17, reach 15 ft. <em>Hit:</em> 50 (9d10 + 1) fire damage.</p>",reach=15,icon='icons/creatures/abilities/mouth-teeth-fire-orange.webp'),
  save('Kiln Breath','dex',19,'18d10 + 1',['fire'],"<p>The dragon moves up to 10 feet and breathes a 90-foot cone. Dexterity saving throw, DC 19. <em>Failure:</em> 100 (18d10 + 1) fire damage, and the creature is Seared: it can't regain hit points above half its hit point maximum until it finishes a Long Rest (<em>Lesser Restoration</em>, or a medic's kit and a DC 17 Medicine check, ends it). <em>Success:</em> half damage only.</p><p>The deck, sails and rigging in the cone catch fire. A creature that starts its turn in a burning 5-foot square takes 22 (5d8) fire damage. A creature puts out one square with an action. Burning squares spread 5 feet at the end of each round until put out.</p>",recharge=5,tmpl=('cone',90),icon='icons/magic/fire/beam-jet-stream-embers.webp'),
  feat('Tail Sweep (Response)',"<p>The dragon moves up to 10 feet. One creature within 20 feet takes 25 (5d10 - 2) bludgeoning damage and is pushed 10 feet.</p>",act='response',icon='icons/creatures/abilities/tail-strike-bone-orange.webp'),
  feat('Ember Rain (Response)',"<p>The dragon moves up to 10 feet. Three 10-foot squares within 120 feet catch fire as Kiln Breath; each creature in them makes a DC 19 Dexterity saving throw, taking 25 (5d10 - 2) fire damage on a failure or half on a success.</p>",act='response',recharge=5,icon='icons/magic/fire/projectile-meteor-salvo-strong-red.webp'),
  feat('Qi Spellcasting',"<p>The dragon moves up to 10 feet and casts a spell through its qi, needing no components (spell save DC 19, +17 to hit with spell attacks).</p><p><strong>At will:</strong> Fire Bolt</p><p><strong>1/day each:</strong> Scorching Ray, Fireball, Wall of Fire, Flame Strike</p>",act='action',icon='icons/magic/control/energy-stream-link-spiral-blue.webp')])
for it in EB['items']:
    if it['kind']=='attack': it['bonus']=17
C.append(EB)
json.dump(C,open('creatures.json','w'),indent=1)
icons=sorted({i['icon'] for c in C for i in c['items']})
json.dump(icons,open('icons.json','w'))
print(len(C),len(icons))
