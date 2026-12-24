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
})();
