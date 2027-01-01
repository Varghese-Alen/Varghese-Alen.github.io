/* =========================================================
   Hero workbench scene: rover lab motion
   - Standing desk: the top (and everything on it) rises and lowers on
     telescoping legs in step with the monitor arms: it comes down with them
     on load and rises to standing as you scroll and they fold away. The
     handset shows the height.
   - Resin printer: the platform dips into the tank, lifts a rover suspension
     arm out layer by layer, and the screen counts down.
   - Open notebook: one loose page lifts slowly in the breeze and settles back.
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

  /* ---------- standing desk: follows the monitor arms (hero-rig.js) ---------- */
  var LIFT=24,lifts=[$('lift-back'),$('lift-top')],dh=$('desk-h'),up=$('desk-up'),dn=$('desk-dn');
  var lastY=null,lastH=0,lastMove=0;
  function deskDraw(h){
    h=cl(h,0,1);
    var y=-f(h*LIFT);if(y===lastY)return;lastY=y;
    lifts.forEach(function(g){if(g)g.setAttribute('transform','translate(0 '+y+')')});
    setT(dh,(72+h*38).toFixed(1));
  }
  function deskFollow(h){
    var now=performance.now(),d=h-lastH;lastH=h;
    if(Math.abs(d)>.0005)lastMove=now;
    var moving=now-lastMove<120,blink=moving&&(now/220|0)%2;
    if(up)up.style.opacity=moving&&d>0&&blink?'.35':'1';
    if(dn)dn.style.opacity=moving&&d<0&&blink?'.35':'1';
    deskDraw(h);
  }
  svg.addEventListener('rigprogress',function(e){deskFollow(e.detail)});

  /* ---------- resin printer ---------- */
  var q={},CYCLE=15300;[].forEach.call(svg.querySelectorAll('.holo-pr [data-p]'),function(e){q[e.getAttribute('data-p')]=e});
  function T(e,x,y){e.setAttribute('transform','translate('+f(x)+' '+f(y)+')')}
  function smooth(v){v=cl(v,0,1);return v*v*(3-2*v)}
  function printerDraw(t,ph){
    if(!q.plate)return;
    var TOP=118,LOW=206,T0=3750,T1=9350,Z;
    if(ph<1150)Z=TOP;else if(ph<3050)Z=TOP+(LOW-TOP)*smooth((ph-1150)/1900);else if(ph<T0)Z=LOW;
    else if(ph<T1)Z=LOW-49*(ph-T0)/(T1-T0)-1.1*Math.pow(Math.max(0,Math.sin((ph-T0)/150)),4);else Z=LOW-49+(TOP-LOW+49)*smooth((ph-T1)/2200);
    var on=ph>=T0&&ph<T1,p=cl((ph-T0)/(T1-T0),0,1),fade=ph>14600?Math.min(1,(ph-14600)/700):0,done=ph>10100&&!fade,left=Math.round(113*(1-(fade?0:p))),mc=((ph-T0)%1120)/760;
    T(q.plate,0,Z);T(q.part,0,Z);q.part.style.opacity=ph<T0?0:1-fade;
    q.glow.style.opacity=on?.25+.3*Math.abs(Math.sin(t/240)):.05;q.tl.style.opacity=on?.35+.6*Math.abs(Math.sin(t/240)):0;
    T(q.mix,on&&mc<1?-88*(.5-.5*Math.cos(mc*2*Math.PI)):0,0);
    setT(q.time,(left>59?Math.floor(left/60)+'h ':'')+left%60+'min');q.bar.setAttribute('d','M719,258 h'+f(fade?0:58*p));setT(q.lay,'LAYER '+Math.round(fade?0:640*p)+'/640');
    q.s1.style.opacity=done?0:1;q.s2.style.opacity=done?1:0;setT(q.state,done?'DONE':'PRINTING');
  }

  /* ---------- open notebook: one loose page lifts slowly in the breeze, leans over and settles back ---------- */
  var pg=$('nb-page'),pk=pg?pg.children:[],PCY=26000,pLast='';
  function pageAng(ph){ // degrees from lying on the left page
    return ph<6000?3+3*Math.pow(Math.sin(ph/6000*Math.PI*2),2):ph<15000?3+109*smooth((ph-6000)/9000):ph<16000?112:112-109*smooth((ph-16000)/10000)}
  function pageDraw(ph){
    if(!pk.length)return;
    var a=pageAng(ph),v=(pageAng(Math.min(ph+60,PCY-1))-pageAng(Math.max(ph-60,0)))/120*1000,key=f(a)+'/'+f(v);if(key===pLast)return;pLast=key;
    var N=14,W=32.5,x=0,z=0,P=[[0,0]],rad=Math.PI/180,i,u,b,rx,k=Math.sin(Math.min(a,90)*rad);
    for(i=1;i<=N;i++){u=(i-.5)/N;b=(a-v*1.1*u-26*Math.cos(a*rad)*k*u+5*k*Math.sin(u*5-ph/1200))*rad;x-=Math.cos(b)*W/N;z+=Math.sin(b)*W/N;
      rx=Math.abs(x);P.push([x,Math.max(z,(rx<11?2.1*Math.sin(rx/11*Math.PI/2):2.1-1.5*Math.pow(Math.min(rx,W)/21.5-11/21.5,1.5))+.15)])}
    function line(d,s){return P.slice(s).map(function(p){return f(352.8+p[0]*(1-.1*d))+','+f(273.6-9.6*d-p[1])})}
    var o='M'+line(0,0).concat(line(1,0).reverse()).join('L')+'Z';
    pk[0].setAttribute('d',o);pk[1].setAttribute('d',o);pk[3].setAttribute('d',o);
    pk[2].setAttribute('d',[.18,.36,.54,.72,.88].map(function(d){return'M'+line(d,2).slice(0,-1).join('L')}).join(''));
  }

  /* ---------- multibody pane: rocker-bogie over a rock ---------- */
  var mw=[$('mbd-w0'),$('mbd-w1'),$('mbd-w2')],mb=$('mbd-body'),mb2=$('mbd-body2'),mrk=$('mbd-rk'),mbg=$('mbd-bg'),mp=$('mbd-p'),mbp=$('mbd-b'),mdot=$('mbd-dot');
  // Spirit and Opportunity carry the front wheel on the rocker and the other two on the bogie; the rock is one wheel high
  var mdk=$('mbd-deck'),mms=$('mbd-mast');
  function terrain(x){return 104.5-6.4*Math.exp(-Math.pow((x-44)/4,2))-2.6*Math.exp(-Math.pow((x-70)/7,2))+.9*Math.sin(x*.45)*.6}
  var A0=Math.atan2(3.6,18);
  function mbdDraw(xr){
    var r=3.2,W=[xr,xr+12,xr+24].map(function(x){return[x,terrain(x)-r]});
    var B=[(W[0][0]+W[1][0])/2,(W[0][1]+W[1][1])/2-3.6],R=W[2],ang=Math.atan2(R[1]-B[1],R[0]-B[0]);
    var px=(B[0]+R[0])/2,py=(B[1]+R[1])/2,P=[px+Math.sin(ang)*4.4,py-Math.cos(ang)*4.4];
    var ba=ang-A0,c=Math.cos(ba),s=Math.sin(ba),at=function(q){return f(P[0]+q[0]*c-q[1]*s)+','+f(P[1]+q[0]*s+q[1]*c)};
    var bd='M'+[[-7,1.6],[5,1.6],[8,-1],[8,-3.4],[-9,-3.4],[-9,-.6]].map(at).join(' L')+'Z';if(mb)mb.setAttribute('d',bd);if(mb2)mb2.setAttribute('d',bd);
    if(mdk)mdk.setAttribute('d','M'+at([-15,-3.9])+' L'+at([12,-3.9]));
    if(mms)mms.setAttribute('d','M'+at([7,-4])+' L'+at([7,-12.6])+' M'+at([4.2,-12.6])+' L'+at([10,-12.6]));
    if(mrk)mrk.setAttribute('d','M'+f(B[0])+','+f(B[1])+' L'+f(P[0])+','+f(P[1])+' L'+f(R[0])+','+f(R[1]));
    if(mbg)mbg.setAttribute('d','M'+f(W[0][0])+','+f(W[0][1])+' L'+f(B[0])+','+f(B[1])+' L'+f(W[1][0])+','+f(W[1][1]));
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
  function still(){deskDraw(svg.__rigP||0);printerDraw(5200,CYCLE*.55);pageDraw(9500);mbdDraw(32);mbdDot(32)}
  function frame(now){
    raf=0;if(!vis||document.hidden||rm.matches)return;
    if(!start)start=now;var t=now-start;
    printerDraw(t,(t+CYCLE*.1)%CYCLE);pageDraw(t%PCY);
    var xr=-28+((t/9500)%1)*100;mbdDraw(xr);mbdDot(xr);
    raf=requestAnimationFrame(frame);
  }
  function kick(){if(rm.matches){still();return}if(!raf&&vis&&!document.hidden)raf=requestAnimationFrame(frame)}
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;kick()}).observe(svg)}
  document.addEventListener('visibilitychange',kick);
  if(rm.addEventListener)rm.addEventListener('change',function(){if(rm.matches)still();else kick()});
  still();kick();
})();
