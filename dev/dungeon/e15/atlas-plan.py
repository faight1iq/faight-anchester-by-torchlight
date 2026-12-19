import sys,math,cairosvg
S=20;W,H=120,67.5;cy=32.5
def P(x,y):return f'{x*S:.1f},{y*S:.1f}'
def hb(x):
    if x<45:return 10*(1-((45-x)/12.5)**2.6)**(1/2.2)
    if x<=64:return 10
    return 10*(1-((x-64)/23.5)**1.9)
xs=[32.5+i*.25 for i in range(int(55/.25)+1)]
hull=[(x,cy-hb(x)) for x in xs]+[(x,cy+hb(x)) for x in reversed(xs)]
def poly(p,**k):return '<polygon points="'+' '.join(P(*q) for q in p)+'" '+att(k)+'/>'
def att(k):return ' '.join(f'{a.replace("_","-")}="{v}"' for a,v in k.items())
def line(a,b,**k):return f'<line x1="{a[0]*S}" y1="{a[1]*S}" x2="{b[0]*S}" y2="{b[1]*S}" {att(k)}/>'
def rect(x,y,w,h,r=0,**k):return f'<rect x="{x*S}" y="{y*S}" width="{w*S}" height="{h*S}" rx="{r*S}" {att(k)}/>'
def circ(x,y,r,**k):return f'<circle cx="{x*S}" cy="{y*S}" r="{r*S}" {att(k)}/>'
INK='#2b2119';BR='#a9782c'
def draw(labels):
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*S}" height="{H*S}" viewBox="0 0 {W*S} {H*S}">',rect(0,0,W,H,fill='#dfe6ea')]
    if labels:
        for i in range(49):o.append(line((i*2.5,0),(i*2.5,H),stroke='#c3ced5',stroke_width=1))
        for i in range(28):o.append(line((0,i*2.5),(W,i*2.5),stroke='#c3ced5',stroke_width=1))
    def sail(root_f,tips,root_a,m):
        # scalloped batwing: straight leading spar, curved trailing edge between spar tips
        f=lambda p:(p[0],cy+m*p[1]);pts=[f(t) for t in tips];a=f(root_f);z=f(root_a)
        d=f'M{P(*a)} L{P(*pts[0])} ';seq=pts+[z]
        for p,q in zip(seq,seq[1:]):
            mx,my=(p[0]+q[0])/2,(p[1]+q[1])/2;c=(mx+(a[0]-mx)*.28,my+(a[1]-my)*.28);d+=f'Q{P(*c)} {P(*q)} '
        o.append(f'<path d="{d}Z" fill="#ecdcb4" stroke="{INK}" stroke-width="3"/>')
        for t in pts:o.append(line(a,t,stroke=BR,stroke_width=9,stroke_linecap='round'));o.append(circ(*t,.45,fill=BR,stroke=INK,stroke_width=2))
    for m in(-1,1):
        sail((63.5,9.5),[(60,29),(47,26.5),(38,19.5)],(44.5,9.6),m)
        sail((82,3.9),[(95,12.5),(86,14.5)],(75.5,7.2),m)
    # bowsprit and rudder
    o.append(line((86,cy),(101,cy),stroke=BR,stroke_width=12,stroke_linecap='round'))
    o.append(poly([(33,cy-.45),(22,cy-.3),(22,cy+.3),(33,cy+.45)],fill='#ecdcb4',stroke=INK,stroke_width=3))
    o.append(poly(hull,fill='#c99f68',stroke=INK,stroke_width=12,stroke_linejoin='round'))
    o.append('<clipPath id="h"><polygon points="'+' '.join(P(*q) for q in hull)+'"/></clipPath><g clip-path="url(#h)">')
    y=cy-10
    while y<cy+10:o.append(line((32,y),(88,y),stroke='#a97f4b',stroke_width=1.5));y+=.625
    if labels:
        for i in range(49):o.append(line((i*2.5,0),(i*2.5,H),stroke='#5b4228',stroke_width=1.2,opacity=.55))
        for i in range(28):o.append(line((0,i*2.5),(W,i*2.5),stroke='#5b4228',stroke_width=1.2,opacity=.55))
    o.append('</g>')
    o.append(poly(hull,fill='none',stroke=INK,stroke_width=12,stroke_linejoin='round'))
    # brass rail inside hull edge, gates at the ladder
    inn=lambda m:[(x,cy+m*(hb(x)-.55)) for x in xs if 50.5<=x<=85.8]
    for m in(-1,1):
        p=inn(m);segs=[p] if m<0 else [[q for q in p if q[0]<=69.9],[q for q in p if q[0]>=73.1]]
        for s in segs:o.append('<polyline points="'+' '.join(P(*q) for q in s)+f'" fill="none" stroke="{BR}" stroke-width="5"/>')
    # rigging posts to the gasbag
    for x in(51.5,58,66,75.5,82):
        for m in(-1,1):o.append(circ(x,cy+m*(hb(x)-.55),.38,fill='#e8c15a',stroke=INK,stroke_width=2))
    # enclosed stern: two staterooms aft, lounge forward
    fl=[(x,cy-hb(x)) for x in xs if x<=50]+[(x,cy+hb(x)) for x in reversed(xs) if x<=50]
    o.append('<g clip-path="url(#h)">')
    o.append(poly(fl,fill='#93474a'));o.append(rect(32,cy-10,8,20,fill='#6f7f63'))
    if labels:
        for i in range(13,21):o.append(line((i*2.5,cy-10),(i*2.5,cy+10),stroke=INK,stroke_width=1.2,opacity=.35))
        for i in range(9,18):o.append(line((32.5,i*2.5),(50,i*2.5),stroke=INK,stroke_width=1.2,opacity=.35))
    o.append('</g>')
    w=dict(stroke=INK,stroke_width=10)
    o.append(poly(hull,fill='none',stroke=INK,stroke_width=12,stroke_linejoin='round'))
    o.append(line((32.6,cy),(40,cy),**w));o.append(line((40,cy-9.4),(40,cy+9.4),**w));o.append(line((50,cy-10),(50,cy+10),stroke=INK,stroke_width=12))
    # glass: stern ports and lounge side windows, front windows
    for m in(-1,1):
        o.append(line((41.5,cy+m*hb(41.5)),(48.5,cy+m*10),stroke='#8fd0df',stroke_width=5))
        o.append(line((34.6,cy+m*hb(34.6)),(36.6,cy+m*hb(36.6)),stroke='#8fd0df',stroke_width=5))
    o.append(line((50,cy-3.6),(50,cy+3.6),stroke='#8fd0df',stroke_width=5))
    # doors
    for m in(-1,1):
        o.append(rect(39.55,cy+m*5.5-1.5,.9,3,fill='#e8c15a',stroke=INK,stroke_width=2))
        o.append(rect(49.55,cy+m*6.25-1.5,.9,3,fill='#e8c15a',stroke=INK,stroke_width=2))
        # bunk, pillow, washstand
        y=cy+.5 if m>0 else cy-3.1
        o.append(rect(33.6,y,6,2.6,.2,fill='#d9cfb8',stroke=INK,stroke_width=2.5));o.append(rect(33.9,y+.35,1.1,1.9,.2,fill='#fff',stroke=INK,stroke_width=1.5))
        o.append(rect(37.7,cy+m*7.75-.55,1.6,1.1,.1,fill='#8a5a30',stroke=INK,stroke_width=2.5))
        # settees along the lounge sides
        o.append(rect(41.6,cy+m*8.65-.8,6,1.6,.5,fill='#d9b06a',stroke=INK,stroke_width=2.5))
    o.append(rect(40.6,cy-2,1.5,4,.1,fill='#5a3a20',stroke=INK,stroke_width=2.5))
    o.append(circ(45.3,cy,1.5,fill='#5a3a20',stroke=INK,stroke_width=2.5))
    for dx,dy in((0,-2.4),(0,2.4),(2.4,0)):o.append(circ(45.3+dx,cy+dy,.6,fill='#d9b06a',stroke=INK,stroke_width=2))
    # helm, immediately forward of the lounge
    o.append(rect(54.2,cy-2,.6,4,.3,fill=BR,stroke=INK,stroke_width=2.5))
    for k in(-1.6,-.8,0,.8,1.6):o.append(circ(54.5,cy+k,.22,fill='#5a3a20'))
    o.append(rect(55.2,cy-.55,1.1,1.1,.1,fill='#8a5a30',stroke=INK,stroke_width=2.5))
    # sail winches
    for m in(-1,1):
        o.append(circ(63.5,cy+m*7.6,1.05,fill=BR,stroke=INK,stroke_width=3));o.append(circ(63.5,cy+m*7.6,.4,fill=INK))
        o.append(circ(79,cy+m*3.9,.7,fill=BR,stroke=INK,stroke_width=3));o.append(circ(79,cy+m*3.9,.27,fill=INK))
    # lift control column
    o.append(circ(65,cy,1.2,fill='#b98a3a',stroke=INK,stroke_width=3));o.append(circ(65,cy,.65,fill='#cfe4e8',stroke=INK,stroke_width=2))
    # bench, hatch, ladder
    o.append(rect(67,cy-7.4,5,1.6,.2,fill='#8a5a30',stroke=INK,stroke_width=2.5))
    o.append(rect(72.5,cy-2,4,4,.1,fill='#8a5a30',stroke=INK,stroke_width=3));o.append(line((74.5,cy-2),(74.5,cy+2),stroke=INK,stroke_width=2))
    for x in(70.2,72.8):o.append(line((x,cy+7.4),(x,cy+14),stroke='#6b4a28',stroke_width=4))
    for k in range(7):o.append(line((70.2,cy+8.2+k*.95),(72.8,cy+8.2+k*.95),stroke='#8a5a30',stroke_width=5))
    # searchlight
    o.append(circ(84.3,cy,.95,fill='#e8c15a',stroke=INK,stroke_width=3));o.append(circ(84.3,cy,.5,fill='#fff7d8'))
    if labels:
        o.append(f'<ellipse cx="{60*S}" cy="{cy*S}" rx="{32.5*S}" ry="{12.5*S}" fill="none" stroke="#b3262d" stroke-width="4" stroke-dasharray="18 12"/>')
        def tag(n,x,y):
            o.append(circ(x,y,1.15,fill='#fff',stroke='#b3262d',stroke_width=4));o.append(f'<text x="{x*S}" y="{y*S+10}" font-family="DejaVu Sans" font-weight="bold" font-size="28" text-anchor="middle" fill="#b3262d">{n}</text>')
        for n,x,y in((1,52.1,cy),(2,44,cy-5.4),(3,36.6,cy-5.2),(3,36.6,cy+5.2),(4,63.5,cy-5),(4,63.5,cy+5),(5,67.6,cy),(6,71.5,cy+5.4),(7,74.5,cy-3.6),(8,81.8,cy),(9,50,cy-17.5),(9,50,cy+17.5),(10,89,cy-10),(10,89,cy+10),(11,26,cy-2)):tag(n,x,y)
        T=lambda x,y,s,z=26,w='normal',c=INK,a='start':o.append(f'<text x="{x*S}" y="{y*S}" font-family="DejaVu Sans" font-size="{z}" font-weight="{w}" fill="{c}" text-anchor="{a}">{s}</text>')
        T(2,4,'THE ATLAS',44,'bold');T(2,6,'Stowe’s air yacht. Deck plan, draft 2',25)
        for i,s in enumerate(('1  Helm','2  Lounge','3  Staterooms','4  Wing sail winches','5  Lift column (gas valves)','6  Ladder gate','7  Hatch to the hold','8  Searchlight','9  Wing sails','10 Bow sails','11 Rudder')):T(2,9.2+i*1.75,s,25)
        T(95,61.4,'1 square = 2.5 ft',25,'bold')
        o.append(line((95,62.5),(105,62.5),stroke=INK,stroke_width=6));
        for x in(95,100,105):o.append(line((x,62),(x,63),stroke=INK,stroke_width=4))
        T(95,64.5,'0',22,a='middle');T(100,64.5,'5',22,a='middle');T(105,64.5,'10 ft',22,a='middle')
        o.append(line((95,57.6),(99,57.6),stroke='#b3262d',stroke_width=4,stroke_dasharray='18 12'));T(100,58.1,'Gasbag overhead',25)
        # dimensions
        o.append(line((32.5,63.5),(87.5,63.5),stroke=INK,stroke_width=3))
        for x in(32.5,87.5):o.append(line((x,62.8),(x,64.2),stroke=INK,stroke_width=3))
        T(60,65.3,'Hull 55 ft',25,'bold',a='middle')
        o.append(line((110,cy-10),(110,cy+10),stroke=INK,stroke_width=3))
        for q in(-10,10):o.append(line((109.4,cy+q),(110.6,cy+q),stroke=INK,stroke_width=3))
        T(111,cy-.2,'Beam',25,'bold');T(111,cy+1.4,'20 ft',25,'bold')
        T(103,cy+.4,'BOW',25,'bold');T(16,cy+.4,'STERN',25,'bold')
    o.append('</svg>');return '\n'.join(o)
for n,l in(('abtl-e15-atlas-floorplan-v2-labeled',True),('abtl-e15-atlas-floorplan-v2-clean',False)):
    open(n+'.svg','w').write(draw(l));cairosvg.svg2png(bytestring=draw(l).encode(),write_to=n+'.png')
