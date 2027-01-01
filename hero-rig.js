/* =========================================================
   Hero workbench scene: robotic monitor arms
   - On load the arms bring both monitors down and turn the screens to face you.
   - Scrolling down folds them up and back; scrolling up brings them back.
   - Respects prefers-reduced-motion (monitors simply stay facing forward).
   - Every frame it fires a 'rigprogress' event on the svg (0 = working pose,
     1 = folded) that hero-lab.js uses to drive the standing desk.
   Load at the end of <body> (or with defer), after the scene markup.
   ========================================================= */
(function(){
  var svg=document.querySelector('#top .scene svg');if(!svg)return;
  var hero=document.querySelector('#top .hero');
  // home is showing when the #top section is visible (works for one page and multi page sites)
  function isHome(){var t=document.getElementById('top');return !!t&&t.getClientRects().length>0}
  var L1=65,L2=65,SY=237,MY0=187,MY1=94;
  var glows=[].slice.call(svg.querySelectorAll('.mglow'));
  function q(g,c){return g.querySelector(c)}
  var rigs=[].slice.call(svg.querySelectorAll('.rig')).map(function(g){
    return{g:g,bx:+g.getAttribute('data-bx'),side:+g.getAttribute('data-side'),W:+g.getAttribute('data-w'),H:+g.getAttribute('data-h'),T:+g.getAttribute('data-t'),
      arm:q(g,'.arm'),mnt:q(g,'.mnt'),fr:q(g,'.mfront'),bk:q(g,'.mback'),edge:[].slice.call(g.querySelectorAll('.edge')),a1:q(g,'.a1'),a2:q(g,'.a2'),aw:q(g,'.aw'),armTop:null}});
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function ez(x){x=cl(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function f(n){return Math.round(n*100)/100}
  function draw(p){
    var lift=ez(p/.9),turn=ez((p-.18)/.6),depth=ez((p-.08)/.92);
    var th=Math.PI*turn,c=Math.cos(th),sn=Math.abs(Math.sin(th)),s=1-.38*depth;
    glows.forEach(function(e){e.style.opacity=f(1-.85*lift)});
    rigs.forEach(function(r){
      var my=MY0+(MY1-MY0)*lift,sw=Math.sin(Math.PI*lift)*10*r.side;
      var W=r.W,H=r.H,T=r.T,w=W*s*Math.abs(c),t=T*s*sn,tot=w+t,mx=r.bx+sw,left=mx-tot/2,es=-r.side,fx,ex;
      if(es>0){fx=left+w/2;ex=left+w}else{ex=left;fx=left+t+w/2}
      var hh=H*s/2,ed=t>.2?'M'+f(ex)+','+f(my-hh+2*s)+' H'+f(ex+t)+' V'+f(my+hh-2*s)+' H'+f(ex)+'Z':'';
      r.edge.forEach(function(e){e.setAttribute('d',ed)});
      var front=c>0;
      r.fr.style.display=front?'':'none';r.bk.style.display=front?'none':'';
      var tf='translate('+f(fx)+' '+f(my)+') scale('+f(Math.max(s*Math.abs(c),.001))+' '+f(s)+')';
      r.fr.setAttribute('transform',tf);r.bk.setAttribute('transform',tf);
      // two link arm: shoulder S, elbow E, wrist on the back of the display
      var sx=r.bx,sy=SY,wx=fx,wy=my,dx=wx-sx,dy=wy-sy,d=Math.hypot(dx,dy);
      d=cl(d,Math.abs(L1-L2)+.5,L1+L2-.5);
      var ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),aa=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(L1*L1-aa*aa,0));
      var px=sx+ux*aa,py=sy+uy*aa,e1x=px-uy*h,e1y=py+ux*h,e2x=px+uy*h,e2y=py-ux*h;
      var ex2=(e1x-sx)*r.side>(e2x-sx)*r.side?e1x:e2x,ey2=ex2===e1x?e1y:e2y;
      wx=sx+ux*d;wy=sy+uy*d;
      var deg=180/Math.PI;
      r.a1.setAttribute('transform','translate('+f(sx)+' '+f(sy)+') rotate('+f(Math.atan2(ey2-sy,ex2-sx)*deg)+')');
      r.a2.setAttribute('transform','translate('+f(ex2)+' '+f(ey2)+') rotate('+f(Math.atan2(wy-ey2,wx-ex2)*deg)+')');
      r.aw.setAttribute('transform','translate('+f(wx)+' '+f(wy)+')');
      // whichever faces the viewer is drawn last
      var top=front?'m':'a';
      if(r.armTop!==top){r.armTop=top;if(front)r.g.appendChild(r.mnt);else r.g.appendChild(r.arm)}
    });
    // share the progress so the standing desk (hero-lab.js) moves in step
    svg.__rigP=p;svg.dispatchEvent(new CustomEvent('rigprogress',{detail:p}));
  }
  var rm=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
  var p=0,v=0,intro=0,raf=0,last=0;
  function scrollP(){var hh=hero?hero.getBoundingClientRect().height:0;if(!hh||!isHome())return 0;return cl((window.scrollY-12)/(hh*.45),0,1)}
  function target(){return Math.max(intro,scrollP())}
  function tick(ts){
    var dt=last?Math.min((ts-last)/1000,.05):.016;last=ts;
    var tg=target(),k=14,cdamp=7.6;
    v+=(k*(tg-p)-cdamp*v)*dt;p+=v*dt;
    if(Math.abs(tg-p)<.0006&&Math.abs(v)<.001){p=tg;v=0;draw(p);raf=0;last=0;return}
    draw(cl(p,0,1));raf=requestAnimationFrame(tick)}
  function kick(){if(rm.matches){draw(0);return}if(!raf){last=0;raf=requestAnimationFrame(tick)}}
  function playIntro(){
    if(rm.matches){p=0;draw(0);return}
    intro=1;p=1;v=0;draw(1);
    setTimeout(function(){intro=0;kick()},450)}
  window.addEventListener('scroll',kick,{passive:true});
  window.addEventListener('resize',kick);
  window.addEventListener('hashchange',function(){if(isHome())playIntro()});
  if(rm.addEventListener)rm.addEventListener('change',function(){p=0;v=0;intro=0;draw(0)});
  if(isHome())playIntro();else draw(0);
})();
