/* Drive by wire buggy: the picture you can turn, and the look inside the steering unit. */
(function(){
  'use strict';
  var art=document.getElementById('art-drive-by-wire-buggy');if(!art)return;
  var img=art.querySelector('.bg-spin img'),bar=art.querySelector('.bg-turn input'),N=48,cur=0,want=0,frames=[];
  function url(i){return'assets/drive-by-wire-buggy/360/spin_'+(i<10?'0':'')+i+'.webp'}
  function show(i){want=((Math.round(i)%N)+N)%N;bar.value=want;if(want===cur)return;load();var f=frames[want],w=want;
    if(f.complete&&f.naturalWidth){cur=w;img.src=f.src}else f.onload=function(){if(want===w){cur=w;img.src=f.src}}}
  /* the other views load only when somebody opens the project or starts to turn it */
  function load(){if(frames.length)return;for(var i=0;i<N;i++){var f=new Image();f.src=url(i);frames.push(f)}}
  function opened(){if(art.classList.contains('open')){if(document.readyState==='complete')load();else window.addEventListener('load',load,{once:true})}}
  new MutationObserver(opened).observe(art,{attributes:true,attributeFilter:['class']});opened();
  bar.addEventListener('input',function(){show(+bar.value)});
  var from=null,start=0;
  img.addEventListener('pointerdown',function(e){if(e.button)return;from=e.clientX;start=want;try{img.setPointerCapture(e.pointerId)}catch(x){}});
  img.addEventListener('pointermove',function(e){if(from!==null)show(start+(e.clientX-from)/img.clientWidth*N)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){img.addEventListener(n,function(){from=null})});

  var tabs=[].slice.call(art.querySelectorAll('.bg-tabs [role="tab"]'));
  function pick(i,focus){tabs.forEach(function(t,k){var on=k===i;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on});if(focus)tabs[i].focus()}
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){pick(i)});
    t.addEventListener('keydown',function(e){var n=tabs.length,k={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];if(k===undefined)return;e.preventDefault();pick(k,true)});
  });
  pick(0);

  /* the chapters open here, inside the project page. They come from the workshop manual in the buggy repository. */
  var BASE='drive-by-wire-buggy/',HOME='#/project/drive-by-wire-buggy',read=art.querySelector('.bg-read'),doc=read.querySelector('.bg-doc'),sel=read.querySelector('select');
  var links=[].slice.call(read.querySelectorAll('.bg-side li a')),ids=links.map(function(a){return a.hash.split('/').pop()});
  var all=art.querySelector('.bg-all'),mode='',places={};
  var ready=null,siteTitle=document.title.split(' · ').pop();
  function fix(u){return/^#[a-z]+$/.test(u)?(ids.indexOf(u.slice(1))<0?HOME:HOME+'/'+u.slice(1)):/^(https?:|data:|#)/.test(u)?u:BASE+u}
  function script(){return new Promise(function(ok,no){var s=document.createElement('script');s.src=BASE+'manual.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function manual(){
    return ready||(ready=Promise.all([fetch(BASE+'index.html').then(function(r){if(!r.ok)throw r.status;return r.text()}),script()]).then(function(r){
      var page=new DOMParser().parseFromString(r[0],'text/html'),D=JSON.parse(page.getElementById('manual-data').textContent),root=doc.shadowRoot||doc.attachShadow({mode:'open'});
      D.make.forEach(function(row){row[8]=row[8].replace(/href="([^"]+)"/g,function(m,u){return'href="'+fix(u)+'"'})});
      var css=document.createElement('style');css.textContent=page.querySelector('style').textContent.replace(/:root\{[^}]*\}/,'')+
        ':host{display:block;color:var(--ink);font:17px/1.6 var(--sans)}.no{display:none}h1,h2.title{font-size:clamp(34px,4vw,52px)}.pic img{background:#F9F4EA}a{color:inherit}@media(orientation:landscape) and (max-width:1024px){.pic img,.pic video{width:auto;max-width:100%;max-height:calc(100vh - 90px)}}';
      root.replaceChildren(css);
      ids.forEach(function(id){var c=page.getElementById(id);if(!c)return;['src','href','poster'].forEach(function(n){c.querySelectorAll('['+n+']').forEach(function(x){x.setAttribute(n,fix(x.getAttribute(n)))})});c.hidden=true;root.appendChild(document.importNode(c,true))});
      return window.abajaManual(root,D,true);
    }).catch(function(e){ready=null;throw e}));
  }
  function step(a,id,word){a.hidden=!id;if(id){a.href=HOME+'/'+id;a.innerHTML='<span>'+word+'</span><b>'+links[ids.indexOf(id)].textContent+'</b>'}}
  /* three views: the story, the page with all the details, and one chapter */
  function open(){
    var m=location.hash.match(/^#\/project\/drive-by-wire-buggy\/([a-z]+)/),id=m&&ids.indexOf(m[1])>=0?m[1]:'',now=id?'chapter':m&&m[1]==='details'?'details':'',was=mode;mode=now;
    art.classList.toggle('reading',!!now);read.hidden=now!=='chapter';all.hidden=now!=='details';
    if(!id){if(doc.shadowRoot)doc.shadowRoot.querySelectorAll('video').forEach(function(v){v.pause()});
      if(now)document.title='All the details · aBAJA · '+siteTitle;
      if(was&&was!==now&&art.classList.contains('open')){var t=/^#bg-/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView();else window.scrollTo(0,places[now]||0)}
      if(now&&was!=='chapter')document.getElementById('bg-all').focus({preventScroll:true});return}
    var n=ids.indexOf(id);links.forEach(function(a,i){if(i===n)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});sel.value=id;
    step(read.querySelector('.bg-prev'),ids[n-1],'Before');step(read.querySelector('.bg-next'),ids[n+1],'Next');
    document.title=links[n].textContent+' · aBAJA · '+siteTitle;
    manual().then(function(show){if(mode!=='chapter'||sel.value!==id)return;doc.shadowRoot.querySelectorAll('video').forEach(function(v){v.pause()});var s=show(id),h=s.querySelector('h2.title');if(h)h.focus({preventScroll:true})})
      .catch(function(){if(!doc.shadowRoot)doc.innerHTML='<p>This chapter did not load. Check your connection and try again, or <a href="https://github.com/Varghese-Alen/drive-by-wire-buggy">read it on GitHub</a>.</p>'});
  }
  art.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="'+HOME+'/"]');if(a)places[mode]=window.scrollY});
  sel.addEventListener('change',function(){location.hash=HOME+'/'+sel.value});
  window.addEventListener('hashchange',open);open();

  /* the buggy comes apart: it plays only while it is on screen, and the names appear when the parts are spread out */
  var film=art.querySelector('.bg-film'),vid=film.querySelector('video'),stopBtn=film.querySelector('.bg-pause'),held=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches),seen=false;
  function names(){film.classList.toggle('apart',!vid.currentTime&&vid.paused||vid.currentTime>2.5&&vid.currentTime<6.1)}
  function run(){stopBtn.textContent=held?'Play':'Pause';if(seen&&!held){var p=vid.play();if(p)p.catch(function(){held=true;stopBtn.textContent='Play';names()})}else vid.pause();names()}
  stopBtn.addEventListener('click',function(){held=!held;run()});
  (function tick(){if(!vid.paused)names();setTimeout(tick,120)})();
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;run()},{threshold:.25}).observe(film);else{seen=true;run()}
  names();
})();
