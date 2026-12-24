/* Research paper page: live figures, page viewer, citations. Every plotted value is read from data.json
   or computed here from the paper's own equation (3). Nothing is typed in by hand. */
(function(){
  'use strict';
  var art=document.getElementById('art-single-elastic-element');if(!art)return;
  var BASE='assets/research/single-elastic-element/',NS='http://www.w3.org/2000/svg',root=document.documentElement;
  var calm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  function $(s,p){return(p||art).querySelector(s)}function $$(s,p){return[].slice.call((p||art).querySelectorAll(s))}
  function el(t,a,p,txt){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e}
  function open(){return art.classList.contains('open')&&!document.hidden}
  function pct(v){return(v>=10?v.toFixed(1):v>=1?v.toFixed(2):v>=.1?v.toFixed(2):v.toFixed(3))+'%'}

  /* equation (3): p = |cos|^3 + rho sin cos. Exact increase in mean positive power, as a fraction of the air power. */
  function extra(r){r=Math.abs(r);var x=(-r+Math.sqrt(r*r+4))/2;return .75*(r*(1-x*x)/2-(1-x)+(1-x*x*x)/3)}
  /* best single spring against a perfect spring at each of three frequencies 1-s, 1, 1+s (equal time) */
  function benefit(N,s){
    var w=[1-s,1,1+s],ideal=0;w.forEach(function(x){ideal+=x*x*x});
    function cost(k){var t=0;w.forEach(function(x){t+=x*x*x*(1+extra((k-N*x*x)/(x*x)))});return t}
    var a=0,b=3*N+3,g=(Math.sqrt(5)-1)/2;for(var i=0;i<90;i++){var c=b-g*(b-a),d=a+g*(b-a);if(cost(c)<cost(d))b=d;else a=c}
    var f=cost((a+b)/2);return 100*(f-ideal)/f
  }
  window.rsCheck={extra:extra,benefit:benefit};

  /* ---- small chart helpers ---- */
  function chart(box,o){
    box.textContent='';var small=innerWidth<=640,W=small?390:o.w||640,H=small?Math.min(o.h||340,340):o.h||340,m=o.m||{l:58,r:14,t:14,b:46};
    var s=el('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':o.label});box.appendChild(s);
    var L=o.log?Math.log10:function(v){return v};
    var X=function(v){return m.l+(L(v)-L(o.x[0]))/(L(o.x[1])-L(o.x[0]))*(W-m.l-m.r)},Y=function(v){return H-m.b-(L(v)-L(o.y[0]))/(L(o.y[1])-L(o.y[0]))*(H-m.t-m.b)};
    (o.yt||[]).forEach(function(v){el('line',{x1:m.l,x2:W-m.r,y1:Y(v),y2:Y(v),stroke:v===0?'var(--ink-3)':'var(--rs-grid)','stroke-width':1},s);el('text',{x:m.l-9,y:Y(v)+4,'text-anchor':'end'},s,o.yf?o.yf(v):v)});
    (o.xt||[]).forEach(function(v){el('text',{x:X(v),y:H-m.b+20,'text-anchor':'middle'},s,o.xf?o.xf(v):v)});
    el('text',{x:(m.l+W-m.r)/2,y:H-6,'text-anchor':'middle'},s,o.xl);el('text',{transform:'translate(14 '+((m.t+H-m.b)/2)+') rotate(-90)','text-anchor':'middle'},s,o.yl);
    var tip=document.createElement('div');tip.className='rs-tip';box.appendChild(tip);
    return{s:s,X:X,Y:Y,W:W,H:H,m:m,
      line:function(xs,ys,c,w,extraA){var d='';xs.forEach(function(x,i){d+=(i?'L':'M')+X(x).toFixed(2)+' '+Y(ys[i]).toFixed(2)});var a={d:d,fill:'none',stroke:c,'stroke-width':w||2,'stroke-linejoin':'round'};for(var k in extraA||{})a[k]=extraA[k];return el('path',a,s)},
      tip:function(px,py,html){var r=s.getBoundingClientRect(),q=box.getBoundingClientRect();tip.innerHTML=html;tip.style.opacity=1;var x=px/W*r.width+r.left-q.left+14,y=py/H*r.height+r.top-q.top-12;x=Math.min(x,q.width-tip.offsetWidth-4);tip.style.transform='translate('+Math.max(0,x)+'px,'+Math.max(0,y-tip.offsetHeight)+'px)'},
      hide:function(){tip.style.opacity=0},
      at:function(e){var r=s.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}}
  }

  /* ---- live figure 1: one wing, one spring, the motor power ---- */
  (function(){
    var box=$('#rs-live');if(!box)return;var slider=$('input',box),out=$('output',box),btn=$('.rs-play',box),o=$$('.rs-out b',box),say=$('.rs-say2',box);
    var C=chart($('.rs-curve',box),{w:430,h:260,x:[0,1],y:[-.8,1.6],xt:[0,.25,.5,.75,1],yt:[-.5,0,.5,1,1.5],xl:'One wing beat',yl:'Motor power (relative)',label:'Motor power over one wing beat, with negative power shaded'});
    var neg=el('path',{fill:'var(--rs-neg)',stroke:'none'},C.s),air=C.line([0],[0],'var(--rs-c)',1.8,{'stroke-dasharray':'5 5'}),cur=C.line([0],[0],'var(--rs-a)',2.6),dot=el('circle',{r:6.5,fill:'var(--rs-a)',stroke:'var(--bg)','stroke-width':2},C.s);
    var w=el('svg',{viewBox:'0 0 300 260',role:'img','aria-label':'A wing turning to and fro about its hinge, with a coil spring'});$('.rs-wing',box).appendChild(w);
    el('path',{d:'M83 46A150 150 0 0 1 83 214',fill:'none',stroke:'var(--rs-grid)','stroke-width':1.5,'stroke-dasharray':'3 5',transform:'translate(95 0)'},w);
    var coil=el('path',{fill:'none',stroke:'var(--rs-b)','stroke-width':3,'stroke-linecap':'round'},w),wing=el('g',{},w);
    el('path',{d:'M0 -5L196 -3Q204 0 196 3L0 5Z',fill:'var(--ink)'},wing);el('path',{d:'M26 5L196 3L188 16L40 20Z',fill:'var(--rs-c)',opacity:.45},wing);
    el('circle',{cx:48,cy:130,r:9,fill:'var(--bg)',stroke:'var(--ink)','stroke-width':3},w);var lab=el('text',{x:150,y:250,'text-anchor':'middle'},w,'');
    var rho=0,ph=.08,run=!calm.matches,seen=false,last=0,raf=0;
    function p(t){var a=2*Math.PI*t,c=Math.cos(a);return Math.abs(c*c*c)+rho*Math.sin(a)*c}
    function place(){
      var a=26*Math.sin(2*Math.PI*ph),v=p(ph);wing.setAttribute('transform','translate(48 130) rotate('+(-a).toFixed(2)+')');
      var d='',n=70,end=Math.PI*2*2.4-a*Math.PI/180;for(var i=0;i<=n;i++){var q=i/n*end,r=11+17*i/n;d+=(i?'L':'M')+(48-r*Math.cos(q)).toFixed(1)+' '+(130-r*Math.sin(q)).toFixed(1)}coil.setAttribute('d',d);
      dot.setAttribute('cx',C.X(ph));dot.setAttribute('cy',C.Y(v));dot.setAttribute('fill',v<-.002?'var(--ink)':'var(--rs-a)');lab.textContent=v<-.002?'Motor is holding the wing back':'Motor is pushing the wing'
    }
    function draw(){
      rho=+slider.value;out.textContent=rho.toFixed(2);slider.setAttribute('aria-valuetext','mistuning '+rho.toFixed(2));
      var xs=[],ys=[],as=[],d='M'+C.X(0)+' '+C.Y(0);for(var i=0;i<=400;i++){var t=i/400,v=p(t);xs.push(t);ys.push(v);as.push(Math.pow(Math.abs(Math.cos(2*Math.PI*t)),3));d+='L'+C.X(t).toFixed(2)+' '+C.Y(Math.min(0,v)).toFixed(2)}
      neg.setAttribute('d',d+'L'+C.X(1)+' '+C.Y(0)+'Z');[[cur,ys],[air,as]].forEach(function(z){var q='';xs.forEach(function(x,i){q+=(i?'L':'M')+C.X(x).toFixed(2)+' '+C.Y(z[1][i]).toFixed(2)});z[0].setAttribute('d',q)});
      var ex=100*extra(rho),es=100*3*rho*rho/16;o[0].textContent=pct(ex);o[1].textContent=pct(es);o[2].textContent=(100*(extra(rho)*4/(3*Math.PI))/(4/(3*Math.PI)*(1+extra(rho)))).toFixed(1)+'%';
      say.textContent=Math.abs(rho)<.01?'A perfect match. The motor only pays for moving air.':Math.abs(rho)<=.3?'A small mismatch costs very little. This is why one good spring goes a long way.':'Now the motor has to brake the wing after each turn, and that work is lost.';place()
    }
    function step(t){raf=0;if(!run||!seen||!open())return;if(last)ph=(ph+Math.min(t-last,60)/3600)%1;last=t;place();raf=requestAnimationFrame(step)}
    function kick(){last=0;if(!raf&&run&&seen&&open())raf=requestAnimationFrame(step)}
    function label(){btn.textContent=run?'Pause':'Play';btn.setAttribute('aria-pressed',run?'true':'false')}
    btn.addEventListener('click',function(){run=!run;label();kick()});slider.addEventListener('input',draw);
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;kick()}).observe(box);document.addEventListener('visibilitychange',kick);window.addEventListener('hashchange',function(){setTimeout(kick,60)});label();draw()
  })();

  /* ---- figures drawn from the stored results ---- */
  fetch(BASE+'data.json?v=1').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(D){
    var K=[['none','No spring','var(--rs-c)'],['fixed','Best single spring','var(--rs-a)'],['menu','Spring set for 20 Hz','var(--rs-b)']];
    /* one cycle */
    (function(){
      var box=$('#rs-cycle .rs-chart'),bs=$$('#rs-cycle .rs-pick button'),ph=D.cycle.phase;
      function draw(q){
        var P=q==='power',C=chart(box,P?{w:760,h:360,x:[0,1],y:[-4,12],xt:[0,.25,.5,.75,1],yt:[-4,0,4,8,12],xl:'One turn of the crank',yl:'Power, both drives (W)',label:'Input power over one crank turn at 20 Hz'}:{w:760,h:360,x:[0,1],y:[-1,2.5],xt:[0,.25,.5,.75,1],yt:[-1,0,1,2],xl:'One turn of the crank',yl:'Motor torque (mN·m)',label:'Motor torque over one crank turn at 20 Hz'});
        K.forEach(function(k){C.line(ph,D.cycle[k[0]][q],k[2],2.3)});var g=el('line',{y1:C.m.t,y2:C.H-C.m.b,stroke:'var(--ink-3)','stroke-width':1,opacity:0},C.s);
        C.s.addEventListener('pointermove',function(e){var x=C.at(e)[0],i=Math.round((x-C.m.l)/(C.W-C.m.l-C.m.r)*(ph.length-1));if(i<0||i>=ph.length){C.hide();g.setAttribute('opacity',0);return}
          g.setAttribute('x1',C.X(ph[i]));g.setAttribute('x2',C.X(ph[i]));g.setAttribute('opacity',1);C.tip(C.X(ph[i]),C.H*.45,'Wing at '+D.cycle.angle[i].toFixed(1)+'°<br>'+K.map(function(k){return k[1]+': '+D.cycle[k[0]][q][i].toFixed(2)+(P?' W':' mN·m')}).join('<br>'))});
        C.s.addEventListener('pointerleave',function(){C.hide();g.setAttribute('opacity',0)})
      }
      bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});draw(b.dataset.q)})});draw('power')
    })();
    /* drag sweep */
    (function(){
      var C=chart($('#rs-sweep .rs-chart'),{w:760,h:350,x:[1.1,3.5],y:[0,40],xt:[1.2,1.6,2,2.6,3.4],yt:[0,10,20,30,40],yf:function(v){return v+'%'},xl:'Assumed air drag coefficient',yl:'Motor power saved',label:'Saving from one spring and extra saving from three springs, against drag coefficient'});
      var hi=D.sweep.filter(function(r){return r[1]===1}),lo=D.sweep.filter(function(r){return r[1]<1}),X=function(a){return a.map(function(r){return r[0]})};
      [[hi,2,'var(--rs-a)',''],[lo,2,'var(--rs-a)','6 5'],[hi,3,'var(--rs-b)',''],[lo,3,'var(--rs-b)','6 5']].forEach(function(z){
        C.line(X(z[0]),z[0].map(function(r){return r[z[1]]}),z[2],2.3,z[3]?{'stroke-dasharray':z[3]}:{});
        z[0].forEach(function(r){var c=el('circle',{cx:C.X(r[0]),cy:C.Y(r[z[1]]),r:5,fill:z[2],stroke:'var(--bg)','stroke-width':2},C.s),h=el('circle',{cx:C.X(r[0]),cy:C.Y(r[z[1]]),r:15,fill:'transparent'},C.s);
          h.addEventListener('pointerenter',function(){C.tip(+c.getAttribute('cx'),+c.getAttribute('cy'),'Drag '+r[0]+', added air '+r[1].toFixed(2)+'<br>One spring saves '+r[2].toFixed(1)+'%<br>Three springs add '+r[3].toFixed(2)+'%')});h.addEventListener('pointerleave',C.hide)})})
    })();
    /* the bound, with the calculator marker */
    (function(){
      var f=$('#rs-bound'),T=[.01,.1,1,10,100];
      var C=chart($('.rs-chart',f),{w:760,h:440,log:true,x:[.003,300],y:[.001,100],xt:T,yt:[.001].concat(T),xf:function(v){return v+'%'},yf:function(v){return v+'%'},xl:'The simple limit, ½N²s²',yl:'Saving found by the full calculation',label:'114 computed cases, all below the limit line'});
      el('path',{d:'M'+C.X(.003)+' '+C.Y(.003)+'L'+C.X(100)+' '+C.Y(100)+'L'+C.X(.003)+' '+C.Y(100)+'Z',fill:'var(--surface)'},C.s);C.line([.003,100],[.003,100],'var(--ink)',1.6,{'stroke-dasharray':'6 5'});
      el('text',{x:C.X(.006),y:C.Y(12)},C.s,'No case lands up here');
      function pt(r){var x=C.X(r[2]),y=C.Y(r[3]);el('circle',{cx:x,cy:y,r:4.4,fill:'var(--rs-b)',opacity:.85},C.s);var q=el('circle',{cx:x,cy:y,r:9,fill:'transparent'},C.s);
        q.addEventListener('pointerenter',function(){C.tip(x,y,'This robot’s linkage'+'<br>N '+r[0]+', frequency ±'+(100*r[1]).toFixed(r[1]===.0811?1:0)+'%<br>Limit '+pct(r[2])+', found '+pct(r[3]))});q.addEventListener('pointerleave',C.hide)}
      D.fourbar.forEach(pt);
      var mk=el('path',{d:'M0 -9L9 0L0 9L-9 0Z',fill:'var(--rs-a)',stroke:'var(--bg)','stroke-width':2,'pointer-events':'none'},C.s);
      var n=$('#rs-n'),s=$('#rs-s'),O=$$('output',f),B=$$('.rs-out b',f),say=$('.rs-say2',f),pk=$$('.rs-pick button',f);
      function upd(){var N=+n.value,S=+s.value/100,lim=50*N*N*S*S,ex=benefit(N,S);O[0].textContent=N.toFixed(2);O[1].textContent='±'+(100*S).toFixed(1)+'%';B[0].textContent=lim>100?'over 100%':pct(lim);B[1].textContent=pct(ex);
        mk.setAttribute('transform','translate('+C.X(Math.max(.003,Math.min(300,lim)))+' '+C.Y(Math.max(.001,ex))+')');
        say.textContent=lim>100?'The simple limit is too generous out here, so use the exact value.':lim<1?'Even a perfect adjustable spring could save less than 1% here. One spring is likely enough.':'An adjustable spring could save up to '+pct(ex)+' for smooth motion. It must beat its own weight and friction to be worth it.';
        pk.forEach(function(b){b.setAttribute('aria-pressed',(+b.dataset.n===N&&+b.dataset.s===+s.value)?'true':'false')})}
      [n,s].forEach(function(i){i.addEventListener('input',upd)});pk.forEach(function(b){b.addEventListener('click',function(){n.value=b.dataset.n;s.value=b.dataset.s;upd()})});upd()
    })();
  }).catch(function(){$$('.rs-chart').forEach(function(b){if(!b.closest('#rs-live'))b.innerHTML='<p>This chart could not load. The same results are in the PDF.</p>'})});

  /* ---- enlarge a picture ---- */
  var big=document.createElement('dialog');big.className='rs-big';big.setAttribute('aria-label','Larger picture');big.innerHTML='<button type="button" aria-label="Close">×</button><img alt="">';document.body.appendChild(big);
  function show(src,alt,paper){var i=$('img',big);i.src=src;i.alt=alt||'';big.classList.toggle('paper',!!paper);if(big.showModal)big.showModal();else window.open(src)}
  $('button',big).addEventListener('click',function(){big.close()});big.addEventListener('click',function(e){if(e.target===big)big.close()});window.addEventListener('hashchange',function(){if(big.open)big.close()});
  $$('.rs-zoom').forEach(function(b){b.addEventListener('click',function(){var i=$('img',b);show(i.getAttribute('src'),i.alt)})});

  /* ---- page viewer ---- */
  (function(){
    var box=$('.rs-read'),im=$('.rs-page img',box),b=$$('.rs-read-top button',box),o=$('output',box),n=1,T=15,x0=null;
    function src(i){return BASE+'pages/p'+(i<10?'0':'')+i+'.webp'}
    function go(i){n=Math.max(1,Math.min(T,i));im.src=src(n);im.alt='Page '+n+' of the paper';o.textContent=n+' / '+T;b[0].disabled=n===1;b[1].disabled=n===T;if(n<T)new Image().src=src(n+1)}
    b[0].addEventListener('click',function(){go(n-1)});b[1].addEventListener('click',function(){go(n+1)});
    box.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(n+1);else if(e.key==='ArrowLeft')go(n-1)});
    var pg=$('.rs-page',box),swiped=false;pg.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;swiped=false},{passive:true});
    pg.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50){swiped=true;go(n+(d<0?1:-1))}});
    pg.addEventListener('click',function(){if(swiped){swiped=false;return}show(im.getAttribute('src'),im.alt,true)})
  })();

  /* ---- copy a citation ---- */
  $$('.rs-copy').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.dataset.for).textContent,w=b.textContent;
    function done(){b.textContent='Copied';setTimeout(function(){b.textContent=w},1800)}
    function old(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-9999px';document.body.appendChild(a);a.select();try{if(document.execCommand('copy'))done()}catch(e){}a.remove()}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,old);else old()})});

  /* ---- reference links open the list first ---- */
  art.addEventListener('click',function(e){var a=e.target.closest('a[href^="#rs-r"]');if(!a)return;var li=document.getElementById(a.getAttribute('href').slice(1));if(!li)return;e.preventDefault();var d=li.closest('details');if(d)d.open=true;
    $$('.rs-refs .hit').forEach(function(x){x.classList.remove('hit')});li.classList.add('hit');li.tabIndex=-1;li.focus({preventScroll:true});li.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'})});

  /* ---- reading bar and contents marker ---- */
  (function(){
    var bar=$('.rs-bar'),ls=$$('.rs-toc a'),hs=ls.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))}),q=false;
    function f(){q=false;if(!art.classList.contains('open'))return;var r=art.getBoundingClientRect(),t=r.height-innerHeight;bar.style.transform='scaleX('+Math.max(0,Math.min(1,-r.top/t))+')';var c=0;hs.forEach(function(h,i){if(h&&h.getBoundingClientRect().top<innerHeight*.35)c=i});ls.forEach(function(a,i){a.classList.toggle('on',i===c);if(i===c)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
    function k(){if(!q){q=true;requestAnimationFrame(f)}}window.addEventListener('scroll',k,{passive:true});window.addEventListener('resize',k);window.addEventListener('hashchange',k);k()
  })();

  /* ---- videos play, muted, only while they are on screen; a visitor's own pause is respected ---- */
  $$('video').forEach(function(v){
    var on=false,user=false,mine=false;v.muted=true;
    function upd(){if(user)return;if(on&&open()&&!calm.matches){if(v.paused){mine=true;var p=v.play();if(p&&p.catch)p.catch(function(){mine=false})}}else if(!v.paused){mine=true;v._fwSwap=true;v.pause();v._fwSwap=false}}
    v.addEventListener('play',function(){if(mine)mine=false;else user=true});v.addEventListener('pause',function(){if(mine){mine=false;return}if(!v._fwSwap&&on&&open())user=true});
    new IntersectionObserver(function(e){on=e[e.length-1].intersectionRatio>=.45;upd()},{threshold:[0,.45,.8]}).observe(v);document.addEventListener('visibilitychange',upd);window.addEventListener('hashchange',function(){if(!art.classList.contains('open')&&!v.paused)v.pause();setTimeout(upd,60)})
  });
})();
