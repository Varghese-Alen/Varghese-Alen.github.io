/* =========================================================
   Bonsai on the home page desk
   - Each branch moves a little on its own in an uneven breeze; the trunk stays still.
   - Now and then one petal comes loose and lands on the moss.
   - Touch the tree: it rustles and sheds flowers, petals and leaves. They land on
     the printer's roof, the laptop, the moss and the desk.
   - Stops when off screen, in a hidden tab and with prefers-reduced-motion.
   Pictures come from tools/bonsai/bonsai.py (not part of the site).
   ========================================================= */
(function(){
  var svg=document.querySelector('#top .scene svg'),tree=svg&&svg.querySelector('.bonsai');if(!tree)return;
  var NS='http://www.w3.org/2000/svg',SPR='assets/home/bonsai/loose.webp';
  var air=svg.querySelector('.bz-air');
  // swing: how far a branch moves (degrees); w: its own slow speed; thin high branches move most
  tree.style.webkitTapHighlightColor='transparent';
  var conf={L:[.55,.62],L2:[.9,.95],U:[.85,.81],M:[.9,1.02],B:[.8,.9],R:[.6,.7],T:[.65,.57]};
  var pads=[].slice.call(tree.querySelectorAll('[data-pad]')).map(function(g,i){
    var k=g.getAttribute('data-pad'),c=conf[k];
    return{g:g,k:k,amp:c[0],w:c[1],ph:i*1.9,x:+g.getAttribute('data-x'),y:+g.getAttribute('data-y'),a:0,v:0}});
  var rm=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
  var vis=true,raf=0,last=0,t=Math.random()*50,bits=[],lastDraw=0,nextDrop=6,lastTouch=-9,lastBrush=-9,lastRig=null,pace=.02;
  function rnd(a,b){return a+Math.random()*(b-a)}
  function f(n){return Math.round(n*100)/100}

  /* ---------- falling pieces ---------- */
  // cell in the picture, width in drawing units, fall speed, sideways drift
  var KIND={flower:[0,16,34,6],rose:[1,16,34,6],petal:[2,11.5,22,13],pink:[3,11.5,22,13],leaf:[4,12,27,11],leaf2:[5,12,27,11]};
  // where a piece comes to rest, given where it lets go: [x, y]. Shapes match the desk drawing.
  function rest(x,y0){
    if(x>628){ // printer: on its roof from above, otherwise down past the glass to the desk
      if(y0<62)return[Math.min(Math.max(x,654),784),rnd(74,77.5)];
      return[Math.min(x,784),rnd(282,285)]}
    if(x>566)return[x,rnd(244,256)];                                       // moss
    if(x>552)return[x,rnd(282,285)];                                       // desk between pot and laptop
    if(x>428){if(y0<150&&x>438&&x<542&&Math.random()<.3)return[x,rnd(164,165.5)]; // top edge of the laptop
      return[Math.min(Math.max(x,436),544),rnd(251,264)]}                  // its keyboard
    return[x,rnd(282,285)]}                                                // desk
  function drop(kind,x,y,delay,land){
    if(bits.length>70)return;
    var K=KIND[kind],z=svg.getBoundingClientRect().width/800,s=K[1]*rnd(.85,1.12)*(z<.8?1.45:1),o=document.createElementNS(NS,'g'),v=document.createElementNS(NS,'svg'),im=document.createElementNS(NS,'image');
    v.style.overflow='hidden';v.setAttribute('viewBox',K[0]*20+' 0 20 20');v.setAttribute('width',f(s));v.setAttribute('height',f(s));v.setAttribute('x',f(-s/2));v.setAttribute('y',f(-s/2));
    im.setAttribute('href',SPR);im.setAttribute('width','120');im.setAttribute('height','20');v.appendChild(im);o.appendChild(v);o.style.opacity=0;air.appendChild(o);
    var at0=rest(land==null?x+rnd(-30,20):land,y),to=at0[0];
    bits.push({o:o,x0:x,y:y,to:to,gy:at0[1],t:-(delay||0),sp:K[2]*rnd(.85,1.2),sw:K[3]*rnd(.6,1.2),w:rnd(1.5,2.5),ph:rnd(0,6.3),r:rnd(0,360),vr:rnd(-90,90),fl:rnd(1.6,3.2),h0:y,flat:kind.indexOf('leaf')<0&&kind.length<6?.62:.5,life:rnd(7,11),down:0})}
  function bitStep(b,dt){
    b.t+=dt;if(b.t<0)return true;
    if(!b.down){
      var ease=Math.min(1,b.t/.7),q;b.y+=b.sp*ease*(1+.35*Math.sin(b.t*b.w*2+b.ph))*dt;q=Math.min(1,(b.y-b.h0)/Math.max(1,b.gy-b.h0));
      var side=Math.sin(b.t*b.w+b.ph)*b.sw*Math.min(1,b.t)*Math.min(1,(1-q)*4);
      b.x=b.x0+(b.to-b.x0)*q+side;b.r+=b.vr*dt*(1-q*.6);b.sc=.30+.70*Math.abs(Math.cos(b.t*b.fl+b.ph));
      b.o.style.opacity=Math.min(1,b.t/.15);
      if(q>=1){b.down=b.t;b.y=b.gy}
    }else{ // settle flat, rest a while, then fade
      var d=b.t-b.down;b.sc+=(b.flat-b.sc)*Math.min(1,dt*6);if(d>b.life)b.o.style.opacity=Math.max(0,1-(d-b.life)/1.6);
      if(d>b.life+1.6){b.o.remove();return false}
      if(d>1&&d<b.life)return true}
    b.o.setAttribute('transform','translate('+f(b.x)+' '+f(b.y)+') scale(1 '+f(b.sc)+') rotate('+f(b.r)+')');
    return true}
  // spots in the crown where pieces come loose: x, y, radius
  var CROWN=[[462,118,26],[520,72,20],[566,38,20],[640,20,26],[676,40,18],[618,-20,22],[610,20,16]];
  function spot(near){
    if(near&&Math.random()<.4)return[near[0]+rnd(-26,26),near[1]+rnd(-18,18)];
    var c=CROWN[Math.random()*CROWN.length|0],a=rnd(0,6.3),r=c[2]*Math.sqrt(Math.random());return[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]}
  function shed(list,near){list.forEach(function(k,i){if(pace>.045&&i%2)return; // fewer pieces on a slow computer
    var p=spot(near);if(p[1]>150)p=spot();drop(k,p[0],p[1],i*rnd(.03,.13))})}

  /* ---------- branches ---------- */
  function push(force,x,y){pads.forEach(function(p){
    var d=x==null?60:Math.hypot(x-p.x,y-p.y);p.v+=force*(.45+.9*Math.exp(-d/70))*(Math.random()<.5?-1:1)*rnd(.8,1.2)})}
  function step(dt){
    t+=dt;
    var gust=.55+.45*Math.sin(t*.23)*Math.sin(t*.101+1.3);gust=.35+gust*gust*1.1;
    pads.forEach(function(p){
      var want=p.amp*gust*(.55*Math.sin(t*p.w+p.ph)+.30*Math.sin(t*p.w*2.37+p.ph*1.7)+.13*Math.sin(t*p.w*5.1+p.ph*.6));
      p.v+=(-46*p.a-3.4*p.v)*dt;p.a+=p.v*dt;
      p.g.setAttribute('transform','rotate('+(want+p.a).toFixed(3)+' '+p.x+' '+p.y+')')});
    nextDrop-=dt;
    if(nextDrop<0){nextDrop=rnd(9,17);var s=spot();drop(Math.random()<.3?'pink':Math.random()<.75?'petal':'leaf',Math.max(s[0],540),s[1],0,rnd(562,622))}
    bits=bits.filter(function(b){return bitStep(b,dt)})}
  function frame(ts){
    raf=0;if(!vis||document.hidden||rm.matches||!svg.getClientRects().length){last=0;return}
    raf=requestAnimationFrame(frame);
    if(ts-lastDraw<(bits.length?15:30))return; // calm breeze needs only about 30 pictures a second
    lastDraw=ts;var dt=last?Math.min((ts-last)/1000,.25):.016;last=ts;pace+=(dt-pace)*.06;while(dt>0){step(Math.min(dt,.05));dt-=.05}}
  function kick(){if(!raf&&vis&&!document.hidden&&!rm.matches)raf=requestAnimationFrame(frame)}

  /* ---------- touch ---------- */
  function at(e){var m=air.getScreenCTM();if(!m)return null;var q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;q=q.matrixTransform(m.inverse());return[q.x,q.y]}
  tree.addEventListener('click',function(e){
    var now=performance.now()/1000;if(rm.matches||now-lastTouch<.35)return;lastTouch=now;
    var p=at(e);push(13,p&&p[0],p&&p[1]);
    shed(['petal','flower','petal','leaf','petal','leaf2','pink','petal','leaf','rose','petal','leaf2','flower','petal','leaf','pink','petal','leaf2'],p);kick()});
  tree.addEventListener('pointerover',function(e){ // a mouse brushing past
    var now=performance.now()/1000;if(rm.matches||e.pointerType!=='mouse'||now-lastBrush<2.5)return;lastBrush=now;
    var p=at(e);push(3.2,p&&p[0],p&&p[1]);shed(Math.random()<.5?['petal','leaf']:['petal'],p);kick()});
  // the crown lags a little when the desk goes up or down
  svg.addEventListener('rigprogress',function(e){
    var d=lastRig==null?0:e.detail-lastRig;lastRig=e.detail;if(Math.abs(d)<.2)pads.forEach(function(p,i){p.v+=d*26*(i%2?1:-1)})});

  if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;kick()}).observe(svg);
  document.addEventListener('visibilitychange',kick);window.addEventListener('hashchange',function(){setTimeout(kick,60)});
  if(rm.addEventListener)rm.addEventListener('change',function(){pads.forEach(function(p){p.g.removeAttribute('transform')});bits.forEach(function(b){b.o.remove()});bits=[];kick()});
  kick();
})();
