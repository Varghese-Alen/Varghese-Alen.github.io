(function(){
  var pages=document.querySelectorAll('main.page'),arts=document.querySelectorAll('article.art');
  var navs=document.querySelectorAll('.menu a[data-nav]');
  var baseTitle=document.title;
  /* A project opens on its landing page. "/full" at the end of the address, or a link into the text, opens everything. */
  function setFull(h){
    var m=h.match(/^#\/(?:project|research)\/([^\/]+)(?:\/(.+))?$/),t=document.getElementById(h.slice(1));
    arts.forEach(function(a){
      var q=a.querySelector('.quick');if(!q)return;
      if(t&&a.contains(t)&&!q.contains(t))a.classList.add('full');
      else if(m&&m[1]===a.dataset.slug){
        if(m[2]==='full')a.classList.add('full');
        else if(!m[2]&&!a.classList.contains('reading'))a.classList.remove('full');
      }else if(!t)a.classList.remove('full');
    });
    return !!m&&m[2]==='full';
  }
  function route(){
    var h=location.hash||'#/';
    var tgt=document.getElementById(h.replace('#','')),full=setFull(h);
    var study=tgt&&tgt.closest('#art-four-wing-flapping-robot');
    if(study){pages.forEach(function(p){p.classList.remove('open')});arts.forEach(function(a){a.classList.toggle('open',a===study)});document.body.classList.remove('is-home','is-contact');navs.forEach(function(a){a.classList.toggle('on',a.dataset.nav==='projects')});document.title='Four wing flapping robot · '+baseTitle;requestAnimationFrame(function(){tgt.focus({preventScroll:true});tgt.scrollIntoView()});return;}
    var paper=tgt&&tgt.closest('.rs-art:not(.open)');
    if(paper){pages.forEach(function(p){p.classList.remove('open')});arts.forEach(function(a){a.classList.toggle('open',a===paper)});document.body.classList.remove('is-home','is-contact');navs.forEach(function(a){a.classList.toggle('on',a.dataset.nav==='research')});document.title=paper.querySelector('h1').textContent.trim()+' · '+baseTitle;requestAnimationFrame(function(){tgt.scrollIntoView()});return;}
    if(tgt&&tgt.closest('article.art.open')){tgt.scrollIntoView();return;}
    var name='home',slug=null;
    if(h.indexOf('#/project/')===0){slug=h.slice(10).split('/')[0];name='projects';}
    else if(h.indexOf('#/research/')===0&&h.length>11){slug=h.slice(11).split('/')[0];name='research';if(!document.querySelector('.rs-art[data-slug="'+slug+'"]'))slug=null;}
    else if(h.length>2){name=h.slice(2).replace(/\/$/,'');}
    if(!slug&&name.indexOf('/')>0)name=name.split('/')[0];
    var known=['home','projects','research','blogs','about','contact'];
    if(known.indexOf(name)<0)name='home';
    pages.forEach(function(p){p.classList.toggle('open',!slug&&p.dataset.page===name)});
    document.body.classList.toggle('is-home',!slug&&name==='home');
    document.body.classList.toggle('is-contact',!slug&&name==='contact');
    arts.forEach(function(a){a.classList.toggle('open',!!slug&&a.dataset.slug===slug)});
    navs.forEach(function(a){a.classList.toggle('on',a.dataset.nav===name)});
    window.scrollTo(0,0);
    /* a tab title for every page: the project name on project pages, the page name elsewhere */
    var pageTitles={projects:'Projects',research:'Research',blogs:'Blogs',about:'About',contact:'Contact'};
    if(slug){var heading=document.querySelector('article.art[data-slug="'+slug+'"] h1');document.title=(heading?heading.textContent.trim()+' · ':'')+baseTitle;}
    else document.title=pageTitles[name]?pageTitles[name]+' · '+baseTitle:baseTitle;
    document.querySelectorAll('.flapper-study video').forEach(function(v){if(!v.closest('.art.open'))v.pause()});
    if(slug==='four-wing-flapping-robot'){document.title='Four wing flapping robot · '+baseTitle;var title=document.getElementById('flapper-title');if(title&&!full)title.focus({preventScroll:true});}
  }
  /* Pinned on the home page, in this order. Use the address of any project, paper or blog. Pinned work is left out of Glimpses. */
  var PINS=['#/project/four-wing-flapping-robot','#/project/drive-by-wire-buggy'];
  var REL=[{k:'2027-01-01',d:'1 Jan 2027',t:'Nudge, a pocket bike navigator',kind:'Log',h:'#/project/nudge'},{k:'2026-12-25',d:'25 Dec 2026',t:'Open source e-reader',kind:'Log',h:'#/project/open-source-e-reader'},{k:'2026-12-25',d:'25 Dec 2026',t:'aBaja SAE India, the autonomous buggy',kind:'Log',h:'#/project/drive-by-wire-buggy'},{k:'2026-12-23',d:'23 Dec 2026',t:'Handheld desk vacuum cleaner',kind:'Log',h:'#/project/handheld-desk-vacuum'},{k:"2026-11-21",d:"21 Nov 2026",t:"Four wing flapping robot",kind:"Log",h:"#/project/four-wing-flapping-robot"}];
  REL.push({k:'2026-10-19',d:'19 Oct 2026',t:'Sheet metal PC case',kind:'Log',h:'#/project/sheet-metal-pc-case'});
  /* home: the pinned work, as small cards */
  (function(){
    function el(tag,cls,t){var e=document.createElement(tag);if(cls)e.className=cls;if(t!=null)e.textContent=t;return e}
    function each(q,f){return [].slice.call(document.querySelectorAll(q)).map(f)}
    var all=each('.pgrid .pc',function(c){var tm=c.querySelector('time');
      return{h:c.getAttribute('href'),d:tm.textContent,t:c.querySelector('.pc-t').textContent,kind:'Project',im:c.querySelector('img')}})
      .concat(each('.rs-paper',function(p){return{h:p.querySelector('h2 a').getAttribute('href'),d:p.getAttribute('data-d'),t:p.getAttribute('data-t'),kind:'Research',im:p.querySelector('img')}}))
      .concat(REL.filter(function(r){return r.kind==='Blog'}));
    function item(x){
      var a=el('a','hm-i'),pic=el('span','hm-p'),tx=el('span','hm-x');a.href=x.h;
      if(x.im){var im=x.im.cloneNode();im.alt='';im.loading='lazy';im.sizes='200px';pic.appendChild(im)}
      tx.appendChild(el('span','hm-n',x.t));tx.appendChild(el('span','hm-d',x.kind+', '+x.d));
      a.appendChild(pic);a.appendChild(tx);
      a.insertAdjacentHTML('beforeend','<svg class="hm-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3h7M9.5 3l-.6 7.2C7 11 5.8 12.6 5.8 14.5h12.4c0-1.9-1.2-3.5-3.1-4.3L14.5 3M12 14.5v7"/></svg>');
      return a;
    }
    function fill(name,items){var box=document.querySelector('[data-home="'+name+'"]');if(!box)return;
      items.forEach(function(x){box.appendChild(item(x))});box.parentNode.hidden=!items.length}
    fill('pins',PINS.map(function(h){return all.filter(function(x){return x.h===h})[0]}).filter(Boolean));
  })();
  /* home glimpses: an index of the five latest projects that are not pinned; pointing at a row swaps the picture above it */
  (function(){
    function el(tag,cls,t){var e=document.createElement(tag);if(cls)e.className=cls;if(t!=null)e.textContent=t;return e}
    function pad(n){return(n<10?'0':'')+n}
    var cards=[].slice.call(document.querySelectorAll('.pgrid .pc')).map(function(c){var tm=c.querySelector('time'),im=c.querySelector('img');
      return{el:c,im:im,h:c.getAttribute('href'),k:tm?tm.getAttribute('datetime'):'',d:tm?tm.textContent:'',t:(c.querySelector('.pc-t')||{}).textContent||'',img:im?im.getAttribute('src'):'',alt:im?im.getAttribute('alt'):''}})
      .sort(function(x,y){return x.k===y.k?0:x.k<y.k?1:-1});
    var cnt=document.querySelector('[data-gl="count"]');if(cnt)cnt.textContent=cards.length+(cards.length===1?' project':' projects');
    function row(n,t,d,href){var li=el('li'),a=el('a');a.href=href;a.appendChild(el('span','ix-n',pad(n)));a.appendChild(el('span','ix-t',t));a.appendChild(el('span','ix-d',d));a.appendChild(el('i','','→'));li.appendChild(a);return li}
    function unpinned(x){return PINS.indexOf(x.h)<0}
    var list=document.querySelector('[data-gl="projects"]'),pv=document.querySelector('[data-gl="preview"]'),top=cards.filter(unpinned).slice(0,5),cur=0;
    if(list&&pv&&top.length){
      var pvc=pv.querySelector('.gl-pvc'),imgs=top.map(function(c){var im=c.im?c.im.cloneNode():el('img');im.alt='';im.removeAttribute('loading');im.sizes='(max-width: 900px) 100vw, 320px';pv.appendChild(im);return im});
      var links=top.map(function(c,i){var li=row(i+1,c.t,c.d,c.h);list.appendChild(li);return li.firstChild});
      function act(i){cur=i;imgs.forEach(function(m,j){m.classList.toggle('on',j===i)});links.forEach(function(a,j){a.classList.toggle('on',j===i)});pvc.textContent=pad(i+1)+' / '+pad(top.length)}
      links.forEach(function(a,i){a.addEventListener('pointerenter',function(){act(i)});a.addEventListener('focus',function(){act(i)})});
      pv.addEventListener('click',function(){location.hash=top[cur].h});
      act(0);
    }else if(pv)pv.style.display='none';
    var bl=document.querySelector('[data-gl="blogs"]');
    if(bl){var posts=REL.filter(function(r){return r.kind==='Blog'&&unpinned(r)}).sort(function(x,y){return x.k<y.k?1:-1}).slice(0,5);
      if(!posts.length){var li=el('li','gl-empty');li.appendChild(el('span','',bl.getAttribute('data-empty')));bl.appendChild(li)}
      posts.forEach(function(r,i){bl.appendChild(row(i+1,r.t,r.d,r.h))})}
    var rl=document.querySelector('[data-gl="research"]');
    if(rl)[].slice.call(rl.children).filter(function(li){return !unpinned({h:li.querySelector('a').getAttribute('href')})}).forEach(function(li){rl.removeChild(li)});
    /* a part with everything pinned has nothing left to show, so it steps aside and the rest are numbered again */
    var parts=[[list,top.length],[rl,rl&&rl.children.length],[bl,bl&&(bl.children.length&&!(bl.querySelector('.gl-empty')&&REL.some(function(r){return r.kind==='Blog'})))]],no=0;
    parts.forEach(function(p){var s=p[0]&&p[0].closest('.sw');if(!s)return;s.hidden=!p[1];if(p[1])s.querySelector('.sw-i').textContent=pad(++no)});
  })();
  /* Home shows the About intro, then a link to the full About page */
  (function(){
    var src=document.querySelector('main[data-page="about"]'),home=document.querySelector('[data-story-home]');if(!src||!home)return;
    [].slice.call(src.querySelectorAll('[data-teaser]')).forEach(function(p){var c=p.cloneNode(true);c.removeAttribute('data-teaser');home.appendChild(c)});
    var l=document.createElement('a');l.className='more-btn';l.href='#/about';l.innerHTML='<svg class="pin-ic me-ic" viewBox="0 0 96 76" aria-hidden="true"><g class="pin-pad"><path class="pin-side" d="M8 52v5l38 15v-5zM46 67v5l42-17v-5z"/><path class="pin-top" d="M8 52l42-17 38 15-42 17z"/><path class="pin-hatch" d="M8 52l42-17 38 15-42 17z"/></g><g transform="translate(47 52)"><g class="me-arm"><path class="ic-hand" d="M8-13L19-25"/><path class="ic-hand2" d="M8-13L19-25"/></g><path class="pin-b" d="M-11 0c0-13 4-20 11-20s11 7 11 20a11 3.8 0 0 1-22 0z"/><path class="pin-bx" d="M-11 0c0-13 4-20 11-20s11 7 11 20a11 3.8 0 0 1-22 0z"/><circle class="pin-b" cy="-28" r="8"/></g></svg><span>Get to know me <small>Experience · Education · Leadership · Credentials · What I do</small></span><svg class="go" viewBox="0 0 36 36" aria-hidden="true"><circle class="go-c" cx="18" cy="18" r="16.5"/><g clip-path="url(#go-clip)"><path class="go-a" d="M9 18h17M19.5 11.5L26 18l-6.5 6.5"/><path class="go-a go-b" d="M9 18h17M19.5 11.5L26 18l-6.5 6.5"/></g></svg>';home.appendChild(l);
  })();
  /* About: chapters you switch between (tabs). Arrow keys, Home and End move between them. */
  (function(){
    var list=document.querySelector('.abt-list');if(!list)return;
    var tabs=[].slice.call(list.querySelectorAll('[role="tab"]')).filter(function(t){return !t.hidden});
    function pick(t,focus){tabs.forEach(function(x){var on=x===t,p=document.getElementById(x.getAttribute('aria-controls'));
      x.classList.toggle('on',on);x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1;if(p)p.hidden=!on});
      if(focus)t.focus();if(window.innerWidth<=900)t.scrollIntoView({block:'nearest',inline:'nearest'})}
    tabs.forEach(function(t,i){t.addEventListener('click',function(){pick(t)});
      t.addEventListener('keydown',function(e){var k=e.key,j=-1;
        if(k==='ArrowDown'||k==='ArrowRight')j=(i+1)%tabs.length;else if(k==='ArrowUp'||k==='ArrowLeft')j=(i-1+tabs.length)%tabs.length;
        else if(k==='Home')j=0;else if(k==='End')j=tabs.length-1;
        if(j>-1){e.preventDefault();pick(tabs[j],true)}})});
  })();
  (function(){
    var btn=document.querySelector('.menu-btn'),menu=document.getElementById('site-menu'),hdr=document.querySelector('.topbar'),root=document.documentElement;
    if(!btn||!menu)return;
    var isOpen=false,page=document.querySelectorAll('main,footer,article.art,.gt');
    function place(){var r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,rad=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+8;
      menu.style.setProperty('--mx',x+'px');menu.style.setProperty('--my',y+'px');menu.style.setProperty('--mr',rad+'px')}
    var set=function(v){isOpen=v;place();menu.classList.toggle('open',v);btn.classList.toggle('open',v);
      btn.setAttribute('aria-expanded',v?'true':'false');btn.setAttribute('aria-label',v?'Close menu':'Open menu');menu.setAttribute('aria-hidden',v?'false':'true');
      page.forEach(function(e){if(v)e.setAttribute('inert','');else e.removeAttribute('inert')});
      if(v){menu.removeAttribute('inert');root.classList.add('menu-open');setTimeout(function(){if(isOpen){var a=menu.querySelector('a.on')||menu.querySelector('a');if(a)a.focus({preventScroll:true})}},380)}
      else{menu.setAttribute('inert','');root.classList.remove('menu-open')}};
    btn.addEventListener('click',function(){set(!isOpen)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen){set(false);btn.focus({preventScroll:true})}});
    menu.addEventListener('click',function(e){if(e.target===menu||e.target.tagName==='NAV'||(e.target.classList&&e.target.classList.contains('mi'))||e.target.closest('a'))set(false)});
    var br=document.querySelector('.topbar .brand');if(br)br.addEventListener('click',function(){if(isOpen)set(false)});
    window.addEventListener('hashchange',function(){if(isOpen)set(false)});
    window.addEventListener('resize',function(){if(isOpen)place()});
    function sc(){hdr.classList.toggle('scrolled',window.scrollY>8)}window.addEventListener('scroll',sc,{passive:true});sc();
    var panel=menu.querySelector('.pv-panel'),links=[].slice.call(menu.querySelectorAll('nav a')),panes={};
    function mk(key,label){var d=document.createElement('div');d.className='pv pv-'+key;var k=document.createElement('div');k.className='pv-k';k.textContent=label;d.appendChild(k);panel.appendChild(d);panes[key]=d;return d}
    function txt(tag,cls,t){var e=document.createElement(tag);if(cls)e.className=cls;e.textContent=t;return e}
    (function build(){
      var p=mk('projects','02 · Projects');
      [].slice.call(document.querySelectorAll('.pgrid .pc')).slice(0,2).forEach(function(c){
        var row=document.createElement('div');row.className='pv-card';var im=c.querySelector('img');if(im){var i2=im.cloneNode(true);row.appendChild(i2)}
        var box=document.createElement('div');box.appendChild(txt('b','',(c.querySelector('.pc-t')||{}).textContent||''));
        box.appendChild(txt('span','',[].slice.call(c.querySelectorAll('.pc-top time, .pc-top span')).map(function(x){return x.textContent}).join(' · ')));row.appendChild(box);p.appendChild(row)});
      var rs=mk('research','03 · Research');
      [].slice.call(document.querySelectorAll('main[data-page="research"] .rs-paper')).slice(0,1).forEach(function(c){var row=document.createElement('div');row.className='pv-card';var im=c.querySelector('img');if(im)row.appendChild(im.cloneNode(true));var box=document.createElement('div');box.appendChild(txt('b','',(c.querySelector('h2')||{}).textContent.split('?')[0]+'?'));box.appendChild(txt('span','','Paper · In review'));row.appendChild(box);rs.appendChild(row)});
      var b=mk('blogs','04 · Blogs');
      REL.filter(function(x){return x.kind==='Blog'}).sort(function(x,y){return x.k<y.k?1:-1}).slice(0,2).forEach(function(x){var r=document.createElement('div');r.className='pv-row';r.appendChild(txt('i','',x.d));r.appendChild(txt('b','',x.t));b.appendChild(r)});
      var ab=mk('about','05 · About');
      var sp=document.querySelectorAll('main[data-page="about"] [data-teaser]');
      if(sp[0]){var r=document.createElement('div');r.className='pv-row';r.appendChild(txt('b','',sp[0].textContent||''));ab.appendChild(r)}
      if(sp[1])ab.appendChild(txt('p','pv-t',sp[1].textContent||''));
      var c=mk('contact','06 · Contact');
      [].slice.call(document.querySelectorAll('main[data-page="contact"] .ct-mail, main[data-page="contact"] .links li a')).forEach(function(l){var r=document.createElement('div');r.className='pv-row sm';r.appendChild(txt('b','',l.textContent||''));c.appendChild(r)});
    })();
    var curKey='home';
    function show(key){curKey=key;panel.classList.toggle('none',!panes[key]);Object.keys(panes).forEach(function(k){panes[k].classList.toggle('on',k===key)});
      var l=links.filter(function(a){return a.getAttribute('data-nav')===key})[0];panel.setAttribute('data-href',l?l.getAttribute('href'):'#/')}
    links.forEach(function(a){['pointerenter','focus'].forEach(function(ev){a.addEventListener(ev,function(){if(ev==='focus'&&!a.matches(':focus-visible'))return;show(a.getAttribute('data-nav'))})})});
    panel.addEventListener('click',function(){var h=panel.getAttribute('data-href');if(h){set(false);if(location.hash!==h)location.hash=h}});
    var openSet=set;
    var rdy;
    set=function(v){if(v){var act=menu.querySelector('nav a.on');show(act?act.getAttribute('data-nav'):'home')}openSet(v);clearTimeout(rdy);menu.classList.remove('ready');if(v)rdy=setTimeout(function(){menu.classList.add('ready')},1300)};
    show('home');
    menu.setAttribute('inert','');
  })();
  (function(){var b=document.querySelector('.fup');if(!b)return;
    b.addEventListener('click',function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;window.scrollTo({top:0,behavior:rm?'auto':'smooth'})})})();
  (function(){
    var root=document.querySelector('.ct-in');if(!root)return;
    var email=root.getAttribute('data-email'),mail=root.querySelector('.ct-mail'),copy=root.querySelector('.ct-copy'),lab=copy.querySelector('span'),send=root.querySelector('.ct-send'),
        msg=root.querySelector('textarea'),nm=root.querySelector('input'),chips=[].slice.call(root.querySelectorAll('.ct-chips button')),subj='',t;
    mail.textContent=email;mail.href='mailto:'+email;
    function build(){var m=msg.value.trim(),n=nm.value.trim();
      send.href='mailto:'+email+'?subject='+encodeURIComponent(subj||'Hello from your site')+'&body='+encodeURIComponent(m+(n?'\n\n'+String.fromCharCode(8212)+' '+n:''));
      send.setAttribute('aria-disabled',m.length>=3?'false':'true')}
    chips.forEach(function(c){c.addEventListener('click',function(){var was=c.getAttribute('aria-pressed')==='true';
      chips.forEach(function(x){x.setAttribute('aria-pressed','false')});
      if(!was){c.setAttribute('aria-pressed','true');subj=c.getAttribute('data-s');if(!msg.value)msg.focus()}else subj='';build()})});
    msg.addEventListener('input',build);nm.addEventListener('input',build);
    send.addEventListener('click',function(e){if(send.getAttribute('aria-disabled')==='true'){e.preventDefault();msg.focus();send.classList.remove('nudge');void send.offsetWidth;send.classList.add('nudge')}});
    function done(){copy.classList.add('copied');lab.textContent='Copied';clearTimeout(t);t=setTimeout(function(){copy.classList.remove('copied');lab.textContent='Copy'},1900)}
    function fallback(){var ta=document.createElement('textarea');ta.value=email;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.appendChild(ta);ta.select();try{if(document.execCommand('copy'))done()}catch(e){}document.body.removeChild(ta)}
    copy.addEventListener('click',function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(done,fallback)}else fallback()});
    build();
  })();
  /* light and dark: opens in light for every new visitor, then remembers the visitor's own choice */
  (function(){
    var root=document.documentElement,btn=document.querySelector('.theme-btn'),meta=document.querySelector('meta[name="theme-color"]');
    var rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
    function apply(t){root.setAttribute('data-theme',t);if(meta)meta.setAttribute('content',t==='light'?'#F2EADC':'#101211');
      if(btn){var nx=t==='light'?'dark':'light';btn.setAttribute('aria-label','Switch to '+nx+' theme')}}
    apply(root.getAttribute('data-theme')==='light'?'light':'dark');
    if(!btn)return;
    btn.addEventListener('click',function(){
      var nx=root.getAttribute('data-theme')==='light'?'dark':'light';
      try{localStorage.setItem('theme',nx)}catch(e){}
      if(!document.startViewTransition||rm.matches){apply(nx);return}
      var r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      var vt=document.startViewTransition(function(){apply(nx)});
      vt.ready.then(function(){root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:700,easing:'cubic-bezier(.76,0,.24,1)',pseudoElement:'::view-transition-new(root)'})}).catch(function(){});
    });
  })();
  window.addEventListener('hashchange',route);
  /* Project overview: the picture follows the words, a mouse shows that there is more below,
     and scrolling on at the very end pulls the full project open. The pull springs back if you stop. */
  (function(){
    var NEED=460,cue=document.createElement('button'),art=null,secs=[],figs=[],now=-1,pull=0,last=0,raf=0,tick=0,step=0,fresh=false,hold=0,ty=null;
    cue.type='button';cue.className='ss-cue off';
    cue.innerHTML='<svg class="ms" viewBox="0 0 24 44" aria-hidden="true"><rect x="2" y="2" width="20" height="32" rx="10"/><path class="ms-w" d="M12 9v5"/><path class="ms-v" d="M8 38l4 4 4-4"/></svg><span>Scroll</span>';
    document.body.appendChild(cue);
    /* the landing page fills the screen: only home and exit stay. Exit (or Escape) opens the project, which has a button back to here. */
    var nav=document.createElement('nav');nav.className='land-nav';nav.setAttribute('aria-label','Leave the overview');
    nav.innerHTML='<a href="#/" aria-label="Home" title="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7M6.5 9.5V20h11V9.5M10 20v-5.5h4V20"/></svg></a><a data-exit href="#/projects" aria-label="Close the overview and open the project" title="Close the overview"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a>';
    document.body.insertBefore(nav,document.body.firstChild);
    function land(){document.body.classList.toggle('land',!!over())}
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!e.defaultPrevented&&over()&&!document.fullscreenElement)location.hash=art.querySelector('.ss-end').getAttribute('href')});
    [].slice.call(document.querySelectorAll('article.art .ss')).forEach(function(s){
      var a=s.closest('article'),b=document.createElement('a'),e;b.className='to-land';b.href='#/project/'+a.dataset.slug;
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Back to overview';
      e=b.cloneNode(true);e.classList.add('end');a.querySelector('.back').insertAdjacentElement('afterend',b);a.appendChild(e);
    });
    function list(q){return [].slice.call(art.querySelectorAll(q))}
    function calm(){return window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches}
    function over(){return art&&!art.classList.contains('full')&&!art.classList.contains('reading')}
    function atEnd(){return over()&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3}
    function menu(){return !!document.querySelector('.menu-btn[aria-expanded="true"]')}
    function follow(){
      tick=0;land();if(!art)return;
      cue.classList.toggle('off',!over()||window.scrollY>40);
      if(!secs.length)return;
      var box=figs[0].parentNode.getBoundingClientRect(),h=window.innerHeight,small=getComputedStyle(art.querySelector('.ss')).display==='block';
      var line=small?Math.min(h*.85,box.bottom+(h-box.bottom)*.45):h*.55,i=0;
      secs.forEach(function(s,j){if(s.getBoundingClientRect().top<=line)i=j});
      if(i===now)return;now=i;
      var f=Math.max(0,i-1); /* the first words share the first picture */
      secs.forEach(function(s,j){s.classList.toggle('on',j===i)});
      figs.forEach(function(g,j){g.classList.toggle('on',j===f);if(j===f||j===f+1){var im=g.querySelector('img');if(im)im.loading='eager';var vd=g.querySelector('video[data-poster]');if(vd){vd.poster=vd.getAttribute('data-poster');vd.removeAttribute('data-poster')}}});
    }
    function queue(){if(!tick)tick=requestAnimationFrame(follow)}
    function draw(){
      var e=art&&art.querySelector('.ss-end');if(!e)return;var p=Math.min(1,pull/NEED);
      e.style.setProperty('--pull',p.toFixed(3));e.style.setProperty('--lift',(-80*(1-Math.exp(-1.6*p))).toFixed(1)+'px');
    }
    function relax(){
      var t=Date.now(),dt=Math.min(400,t-step);raf=0;step=t;if(!pull)return;
      if(ty===null&&t-last>420)pull=pull<3?0:pull*Math.exp(-dt/110);
      draw();raf=requestAnimationFrame(relax);
    }
    function add(d){
      pull=Math.max(0,pull+d);last=Date.now();
      if(pull>=NEED){open();return}
      draw();if(!raf){step=last;raf=requestAnimationFrame(relax)}
    }
    function open(){
      var a=art,e=a.querySelector('.ss-end');pull=0;ty=null;hold=Date.now()+700;
      a.classList.add('pulled');setTimeout(function(){a.classList.remove('pulled')},900);
      location.hash=e.getAttribute('href');draw();
    }
    /* the speed left over from getting here counts for little, so nobody falls through by accident */
    var quiet=0;
    window.addEventListener('wheel',function(e){
      var t=Date.now(),gap=t-quiet;quiet=t;
      if(t<hold){e.preventDefault();return}
      if(e.ctrlKey||menu()||!atEnd()){fresh=false;return}
      if(gap>160)fresh=true;
      var d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?window.innerHeight:1);
      if(d<0){if(pull){pull=0;draw()}return}
      add(Math.min(d,110)*(fresh?1:.12));
    },{passive:false});
    window.addEventListener('touchstart',function(e){ty=e.touches.length===1&&atEnd()?e.touches[0].clientY:null},{passive:true});
    window.addEventListener('touchmove',function(e){
      if(e.touches.length!==1||menu()||!atEnd()){ty=null;return}
      var y=e.touches[0].clientY;if(ty===null){ty=y;return}
      add((ty-y)*2.6);if(ty!==null)ty=y;
    },{passive:true});
    ['touchend','touchcancel'].forEach(function(n){window.addEventListener(n,function(){ty=null;last=0},{passive:true})});
    document.addEventListener('keydown',function(e){
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||menu()||!atEnd())return;
      if(['ArrowDown','PageDown',' '].indexOf(e.key)<0||e.target.closest('a,button,input,textarea,select,video'))return;
      add(e.repeat?14:160);
    });
    cue.addEventListener('click',function(){
      var q=art&&art.querySelector('.ss');if(!q)return;
      window.scrollTo({top:q.getBoundingClientRect().top+window.scrollY-56,behavior:calm()?'auto':'smooth'});
    });
    window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
    window.addEventListener('hashchange',setup);
    function setup(){
      art=document.querySelector('article.art.open:not(.rs-art):not(.reading)');if(art&&!art.querySelector('.ss'))art=null;
      now=-1;pull=0;secs=art?list('.ss-t section'):[];figs=art?list('.ss-f'):[];
      if(art)nav.lastChild.href=art.querySelector('.ss-end').getAttribute('href');else cue.classList.add('off');
      land();draw();queue();
    }
    setTimeout(setup,0);
  })();
  route();
})();

/* Nudge film: the poster shows first, the film loads and plays with sound when asked, and stops when the page is left. */
(function(){
  var b=document.querySelector('.nd-play');if(!b)return;
  var v=b.parentNode.querySelector('video');
  b.hidden=false;
  b.addEventListener('click',function(){b.hidden=true;v.muted=false;v.focus({preventScroll:true});var p=v.play();if(p&&p.catch)p.catch(function(){b.hidden=false})});
  v.addEventListener('play',function(){b.hidden=true});
  v.addEventListener('ended',function(){if(document.fullscreenElement===v&&document.exitFullscreen)document.exitFullscreen();v.load();b.hidden=false});
  window.addEventListener('hashchange',function(){if(!v.closest('.art.open.full')&&!v.paused)v.pause()});
})();

/* Video pictures wait until their video is shown. Before this, the home page fetched the pictures of every project. */
(function(){
  var show=function(v){var p=v.getAttribute('data-poster');v.removeAttribute('data-poster');if(p)v.poster=p},all=document.querySelectorAll('video[data-poster]');
  if(!window.IntersectionObserver){all.forEach(show);return}
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){o.unobserve(e.target);show(e.target)}})},{rootMargin:'800px 0px'});
  all.forEach(function(v){o.observe(v)});
})();
