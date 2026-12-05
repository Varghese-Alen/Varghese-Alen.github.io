/* =========================================================
   Hero workbench scene: rover lab motion
   - Standing desk: the top (and everything on it) rises and lowers on
     telescoping legs; the handset shows the height. Click the handset to
     toggle sit / stand yourself.
   - Ring printer: two laser heads print the rover layer by layer inside its
     hologram, while an arm scans the part. The display on the ring shows progress.
   - Right monitor, multibody pane: the rocker-bogie drives over a rock.
   - Respects prefers-reduced-motion (a still frame is drawn instead) and
     pauses while the scene is off screen or the tab is hidden.
   Load at the end of <body> (or with defer), after the scene markup.
   ========================================================= */
(function(){
  var svg=document.querySelector('#top .scene svg');if(!svg)return;
  function $(id){return document.getElementById(id)}
  function f(n){return Math.round(n*100)/100}
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function ez(x){x=cl(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function cap(ax,ay,bx,by,w){var dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,r=w/2,nx=-dy/l*r,ny=dx/l*r;
    return 'M'+f(ax+nx)+','+f(ay+ny)+' L'+f(bx+nx)+','+f(by+ny)+' A'+r+','+r+' 0 0 0 '+f(bx-nx)+','+f(by-ny)+' L'+f(ax-nx)+','+f(ay-ny)+' A'+r+','+r+' 0 0 0 '+f(ax+nx)+','+f(ay+ny)+'Z'}
  function setC(e,x,y){if(e){e.setAttribute('cx',f(x));e.setAttribute('cy',f(y))}}
  function setT(e,s){if(e&&e.textContent!==s)e.textContent=s}

  /* ---------- standing desk ---------- */
  var LIFT=24,lifts=[$('lift-back'),$('lift-top')],dh=$('desk-h'),pad=$('desk-pad'),up=$('desk-up'),dn=$('desk-dn');
  var desk={h:0,from:0,to:0,t0:0,dur:3200,hold:4200,next:0,manual:0};
  function deskGo(to,now){desk.from=desk.h;desk.to=to;desk.t0=now;desk.dur=3200*Math.max(Math.abs(to-desk.h),.15)}
  var lastY=null;
  function deskDraw(h){
    var y=-f(h*LIFT);if(y===lastY)return;lastY=y;
    lifts.forEach(function(g){if(g)g.setAttribute('transform','translate(0 '+y+')')});
    setT(dh,(72+h*38).toFixed(1));
  }
  function deskTick(now){
    if(desk.t0){
      var k=cl((now-desk.t0)/desk.dur,0,1);desk.h=desk.from+(desk.to-desk.from)*ez(k);
      var moving=k<1,goingUp=desk.to>desk.from;
      if(up)up.style.opacity=moving&&goingUp&&(now/220|0)%2?'.35':'1';
      if(dn)dn.style.opacity=moving&&!goingUp&&(now/220|0)%2?'.35':'1';
      if(!moving){desk.t0=0;desk.next=now+(desk.manual>now?desk.manual-now:(desk.to?5600:4200))}
    }else if(!desk.next)desk.next=now+desk.hold;
    else if(now>=desk.next){desk.next=0;deskGo(desk.h>.5?0:1,now)}
    deskDraw(desk.h);
  }
  if(pad)pad.addEventListener('click',function(){
    var now=performance.now();desk.manual=now+14000;deskGo(desk.to>.5||(!desk.t0&&desk.h>.5)?0:1,now);kick()});

  /* ---------- ring printer ---------- */
  var PR={cx:708,cy:170,R:74,r:66,py:252,rx:670.5,rs:.88,H:70};
  var crect=$('pr-cliprect'),layer=$('pr-layer'),solid=$('pr-solid'),spot=$('pr-spot');
  var heads=[$('pr-e1'),$('pr-e2')],beams=[$('pr-b1'),$('pr-b2')],glows=[$('pr-bg1'),$('pr-bg2')];
  var pct=$('pr-pct'),pct2=$('pr-pct2'),lay=$('pr-lay'),bar=$('pr-bar'),bar2=$('pr-bar2');
  var l1=$('pr-l1'),l2=$('pr-l2'),j1=$('pr-j1'),j2=$('pr-j2'),tool=$('pr-tool'),fan=$('pr-fan');
  var PRINT=17000,HOLD=3200,FADE=900,CYCLE=PRINT+HOLD+FADE;
  function show(e,v){if(e)e.style.opacity=v}
  function printerDraw(t,phase){
    // phase in ms within the cycle
    var p=cl(phase/PRINT,0,1),printing=phase<PRINT,fade=phase>PRINT+HOLD?cl((phase-PRINT-HOLD)/FADE,0,1):0;
    var ly=PR.py-p*PR.H;
    if(crect){crect.setAttribute('y',f(ly));crect.setAttribute('height',f(PR.py+6-ly))}
    var lk=p*PR.H/PR.rs<50?1:.16,lc=lk<1?PR.rx+PR.rs*64:PR.cx;
    if(layer)layer.setAttribute('transform','translate('+f(lc)+' '+f(ly)+') scale('+lk+' 1) translate('+(-PR.cx)+' 0)');
    show(solid,f(1-fade));show(layer,printing?1:0);show(spot,printing?1:0);
    // where the melt pool is: across the chassis, then on the mast
    var lh=p*PR.H/PR.rs,sx,sy=ly;
    if(lh<50){sx=PR.cx-1+47*Math.sin(t/260)*Math.sin(t/1900+1)}
    else{sx=PR.rx+PR.rs*64+3.2*Math.sin(t/180)}
    if(spot)spot.setAttribute('transform','translate('+f(sx)+' '+f(sy)+')');
    var rad=(PR.R+PR.r)/2;
    [-148,-32].forEach(function(base,i){
      var a=base+11*Math.sin(t/2300+i*2.1),ar=a*Math.PI/180;
      if(heads[i])heads[i].setAttribute('transform','translate('+PR.cx+' '+PR.cy+') rotate('+f(a)+') translate('+rad+' 0)');
      var tx=PR.cx+Math.cos(ar)*(rad-11),ty=PR.cy+Math.sin(ar)*(rad-11),d='M'+f(tx)+','+f(ty)+' L'+f(sx)+','+f(sy);
      if(beams[i]){beams[i].setAttribute('d',d);show(beams[i],printing?1:0)}
      if(glows[i]){glows[i].setAttribute('d',d);show(glows[i],printing?.9+.1*Math.sin(t/70+i):0)}
    });
    var pc=Math.round(p*100);
    setT(pct,printing?pc+'%':'DONE');setT(pct2,pc+'%');
    setT(lay,printing?'LAYER '+Math.round(p*640)+'/640':'SCAN + TEST');
    if(bar)bar.setAttribute('d','M704,83.4 H'+f(704+36*p));
    if(bar2)bar2.setAttribute('d','M656,273.6 H'+f(656+12*p));
    // inspection arm: shoulder S, elbow E, wrist W; scanner aims at the part
    var Sx=778,Sy=246,L1=40,L2=30,Wx=752+9*Math.sin(t/2600),Wy=197+6*Math.sin(t/1700+.8);
    var dx=Wx-Sx,dy=Wy-Sy,d0=Math.hypot(dx,dy),dd=cl(d0,Math.abs(L1-L2)+.5,L1+L2-.5);
    var ux=dx/d0,uy=dy/d0,aa=(L1*L1-L2*L2+dd*dd)/(2*dd),hh=Math.sqrt(Math.max(L1*L1-aa*aa,0));
    var px=Sx+ux*aa,py=Sy+uy*aa,Ex=px-uy*hh,Ey=py+ux*hh;
    if(Ex<px+uy*hh){Ex=px+uy*hh;Ey=py-ux*hh}
    Wx=Sx+ux*dd;Wy=Sy+uy*dd;
    if(l1)l1.setAttribute('d',cap(Sx,Sy,Ex,Ey,7));if(l2)l2.setAttribute('d',cap(Ex,Ey,Wx,Wy,5.5));
    setC(j1,Ex,Ey);setC(j2,Wx,Wy);
    var Tx=PR.cx+4+22*Math.sin(t/1300),Ty=226+4*Math.sin(t/900),ang=Math.atan2(Ty-Wy,Tx-Wx);
    if(tool)tool.setAttribute('transform','translate('+f(Wx)+' '+f(Wy)+') rotate('+f(ang*180/Math.PI)+')');
    var ox=Wx+Math.cos(ang)*8,oy=Wy+Math.sin(ang)*8,nx=-Math.sin(ang)*9,ny=Math.cos(ang)*9;
    if(fan)fan.setAttribute('d','M'+f(ox)+','+f(oy)+' L'+f(Tx+nx)+','+f(Ty+ny)+' L'+f(Tx-nx)+','+f(Ty-ny)+'Z');
  }

  /* ---------- multibody pane: rocker-bogie over a rock ---------- */
  var mw=[$('mbd-w0'),$('mbd-w1'),$('mbd-w2')],mb=$('mbd-body'),mb2=$('mbd-body2'),mrk=$('mbd-rk'),mbg=$('mbd-bg'),mp=$('mbd-p'),mbp=$('mbd-b'),mdot=$('mbd-dot');
  function terrain(x){return 104.5-6.8*Math.exp(-Math.pow((x-44)/4,2))-2.6*Math.exp(-Math.pow((x-70)/7,2))+.9*Math.sin(x*.45)*.6}
  var A0=Math.atan2(-4.2,16.5);
  function mbdDraw(xr){
    var r=3.6,W=[xr,xr+11,xr+22].map(function(x){return[x,terrain(x)-r]});
    var B=[(W[1][0]+W[2][0])/2,(W[1][1]+W[2][1])/2-4.2],R=W[0],ang=Math.atan2(B[1]-R[1],B[0]-R[0]);
    var px=R[0]+(B[0]-R[0])*.46,py=R[1]+(B[1]-R[1])*.46,P=[px+Math.sin(ang)*4.6,py-Math.cos(ang)*4.6];
    var ba=ang-A0,c=Math.cos(ba),s=Math.sin(ba),pts=[[-9,-1.2],[8,-1.2],[11,-3.4],[11,-5.6],[-9,-5.6]].map(function(q){return f(P[0]+q[0]*c-q[1]*s)+','+f(P[1]+q[0]*s+q[1]*c)});
    var bd='M'+pts.join(' L')+'Z';if(mb)mb.setAttribute('d',bd);if(mb2)mb2.setAttribute('d',bd);
    if(mrk)mrk.setAttribute('d','M'+f(R[0])+','+f(R[1])+' L'+f(P[0])+','+f(P[1])+' L'+f(B[0])+','+f(B[1]));
    if(mbg)mbg.setAttribute('d','M'+f(W[1][0])+','+f(W[1][1])+' L'+f(B[0])+','+f(B[1])+' L'+f(W[2][0])+','+f(W[2][1]));
    W.forEach(function(w,i){if(mw[i])mw[i].setAttribute('transform','translate('+f(w[0])+' '+f(w[1])+') rotate('+f(xr/r*57.3)+')')});
    setC(mp,P[0],P[1]);setC(mbp,B[0],B[1]);
    if(mdot)mdot.style.opacity=xr<2||xr>62?0:1;
  }
  // the pitch history points are already drawn; read them back so the dot rides the curve
  var curve=null;(function(){var dot=$('mbd-dot');if(!dot)return;var pl=dot.previousElementSibling;
    if(pl&&pl.getAttribute('d')){curve=pl.getAttribute('d').replace(/[ML]/g,' ').trim().split(/\s+/).map(function(s){var a=s.split(',');return[+a[0],+a[1]]})}})();
  function mbdDot(xr){if(!mdot||!curve||curve.length<2)return;var k=cl((xr-2)/60,0,1)*(curve.length-1),i=Math.floor(k),u=k-i,a=curve[i],b=curve[Math.min(i+1,curve.length-1)];
    mdot.setAttribute('cx',f(a[0]+(b[0]-a[0])*u));mdot.setAttribute('cy',f(a[1]+(b[1]-a[1])*u))}

  /* ---------- loop ---------- */
  var rm=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
  var raf=0,vis=true,start=0;
  function still(){desk.h=0;desk.t0=0;deskDraw(0);printerDraw(5200,PRINT*.64);mbdDraw(32);mbdDot(32)}
  function frame(now){
    raf=0;if(!vis||document.hidden||rm.matches)return;
    if(!start)start=now;var t=now-start;
    deskTick(now);
    printerDraw(t,t%CYCLE);
    var xr=-28+((t/9500)%1)*100;mbdDraw(xr);mbdDot(xr);
    raf=requestAnimationFrame(frame);
  }
  function kick(){if(rm.matches){still();return}if(!raf&&vis&&!document.hidden)raf=requestAnimationFrame(frame)}
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;kick()}).observe(svg)}
  document.addEventListener('visibilitychange',kick);
  if(rm.addEventListener)rm.addEventListener('change',function(){if(rm.matches)still();else kick()});
  still();kick();
})();
