import json
W,H=120,67.5
def base(name): return {"name":name,"canvas":[W,H],"gpt":[1672,941],"ppf":40,"IN":0.75,"OUT":1.0,"floors":[],"roofs":[],"outer":[],"walls":[],"doors":[],"stairs":[]}
def out(s,r): s["floors"].append({"rect":r,"outdoor":True})
def ind(s,r): s["floors"].append({"rect":r})
def box(x0,y0,x1,y1): return [x0,y0,x1,y0,x1,y1,x0,y1,x0,y0]
S=[]
# 1 Burning Street
s=base("e14-01-burning-street"); out(s,[0,16,120,52]); out(s,[70,0,80,16])
s["roofs"]=[[0,0,70,16],[80,0,120,16],[0,52,120,H]]
s["outer"]=[[0,16,70,16,70,0],[80,0,80,16,120,16],[0,52,120,52]]; S.append(s)
# 2 Stampede crossroads
s=base("e14-02-stampede"); out(s,[0,22,120,46]); out(s,[46,0,74,H])
s["roofs"]=[[0,0,46,22],[74,0,120,22],[0,46,46,H],[74,46,120,H]]
s["outer"]=[[0,22,46,22,46,0],[74,0,74,22,120,22],[0,46,46,46,46,H],[74,H,74,46,120,46]]; S.append(s)
# 3 Drowned Underpass
s=base("e14-03-drowned-underpass"); out(s,[36,0,84,H])
s["roofs"]=[[0,0,36,H],[84,0,120,H]]
s["outer"]=[[36,0,36,H],[84,0,84,H]]
s["walls"]=[box(48,22,53,27),box(67,22,72,27),box(48,40.5,53,45.5),box(67,40.5,72,45.5)]; S.append(s)
# 4 Runaway Lorry T-junction
s=base("e14-04-runaway-lorry"); out(s,[0,30,120,58]); out(s,[50,0,80,30])
s["roofs"]=[[0,0,50,30],[80,0,120,30],[0,58,120,H]]
s["outer"]=[[0,30,50,30,50,0],[80,0,80,30,120,30],[0,58,120,58]]; S.append(s)
# 5 Mob square
s=base("e14-05-the-mob"); out(s,[16,10,104,58]); out(s,[0,28,16,40]); out(s,[104,28,120,40]); out(s,[54,0,66,10])
s["roofs"]=[[0,0,54,10],[66,0,120,10],[0,10,16,28],[104,10,120,28],[0,40,16,H],[104,40,120,H],[16,58,104,H]]
s["outer"]=[[0,28,16,28,16,10,54,10,54,0],[66,0,66,10,104,10,104,28,120,28],[120,40,104,40,104,58,16,58,16,40,0,40]]
s["arcs"]=[[60,34,7,0,360,"inner"]]; S.append(s)
# 6 Barricade
s=base("e14-06-barricade"); out(s,[0,24,120,44])
s["roofs"]=[[0,0,120,24],[0,44,120,H]]
s["outer"]=[[0,24,120,24],[0,44,120,44]]; S.append(s)
# 7 Arcade
s=base("e14-07-the-arcade"); ind(s,[0,22,120,46])
for i in range(8):
    x0=i*15; ind(s,[x0,6,x0+15,22]); ind(s,[x0,46,x0+15,62])
    s["walls"].append([x0+15,6,x0+15,22]); s["walls"].append([x0+15,46,x0+15,62])
    s["doors"].append([x0+5,22,x0+10,22,"double"]); s["doors"].append([x0+5,46,x0+10,46,"double"])
s["walls"]=s["walls"][:-2]+[[0,22,120,22],[0,46,120,46]]
s["roofs"]=[[0,0,120,6],[0,62,120,H]]
s["outer"]=[[0,6,120,6],[0,62,120,62]]; S.append(s)
# 8 Sinkhole
s=base("e14-08-sinkhole"); out(s,[0,18,120,50]); out(s,[20,4,44,18])
s["roofs"]=[[0,0,20,18],[44,0,120,18],[20,0,44,4],[0,50,120,H]]
s["outer"]=[[0,18,20,18,20,4,44,4,44,18,120,18],[0,50,120,50]]; S.append(s)
# 9 Dragon Fire
s=base("e14-09-dragon-fire"); out(s,[0,38,120,H]); out(s,[70,0,100,38])
s["roofs"]=[[0,0,70,38],[100,0,120,38]]
s["outer"]=[[0,38,70,38,70,0],[100,0,100,38,120,38]]; S.append(s)
# 10 Butcher
s=base("e14-10-the-butcher"); out(s,[0,30,120,46]); ind(s,[20,8,50,30]); ind(s,[50,8,62,30])
s["roofs"]=[[0,0,20,30],[20,0,62,8],[62,0,120,30],[0,46,120,H]]
s["outer"]=[[0,30,20,30,20,8,62,8,62,30,120,30],[0,46,120,46]]
s["walls"]=[[50,8,50,30]]; s["doors"]=[[32,30,38,30,"door"],[50,16,50,20,"door"]]; S.append(s)
# 11 Low Street
s=base("e14-11-low-street"); out(s,[0,16,50,40]); out(s,[62,6,120,62])
s["stairs"]=[{"rect":[50,18,62,38],"dir":"w"}]; out(s,[50,16,62,40])
s["roofs"]=[[0,0,62,16],[0,40,62,H],[62,0,120,6],[62,62,120,H]]
s["outer"]=[[0,16,62,16,62,6,120,6],[0,40,62,40,62,62,120,62]]; S.append(s)
# 12 Thing in the Fog
s=base("e14-12-thing-in-the-fog"); out(s,[0,10,120,40]); out(s,[0,40,120,H])
s["roofs"]=[[0,0,120,10]]
s["outer"]=[[0,10,120,10]]; s["walls"]=[[0,40,52,40],[62,40,120,40]]; S.append(s)
for s in S: json.dump(s,open(s["name"]+".json","w"))
print(len(S))
