/* Handheld desk vacuum: the four step view that follows the air. Arrow keys, Home and End work too. */
(function(){
  'use strict';
  var box=document.querySelector('.dv-steps');if(!box)return;
  var tabs=[].slice.call(box.querySelectorAll('[role="tab"]'));
  function show(i,focus){
    tabs.forEach(function(t,k){var on=k===i;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on});
    if(focus)tabs[i].focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){show(i)});
    t.addEventListener('keydown',function(e){
      var n=tabs.length,k={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
      if(k===undefined)return;e.preventDefault();show(k,true);
    });
  });
  show(0);
})();

/* The simulation clips play while they are in view. They stay still for visitors who asked for less motion,
   and a clip the visitor paused stays paused. */
(function(){
  'use strict';
  var clips=[].slice.call(document.querySelectorAll('.dv-clip video'));
  if(!clips.length||!('IntersectionObserver' in window))return;
  var calm=window.matchMedia('(prefers-reduced-motion: reduce)');
  var seen=new IntersectionObserver(function(list){
    list.forEach(function(e){
      var v=e.target;v._near=e.isIntersecting&&e.intersectionRatio>=0.5;
      if(v._near){
        if(v.paused&&!v._stopped&&!calm.matches){var p=v.play();if(p&&p.catch)p.catch(function(){})}
      }else if(!v.paused){v._byPage=true;v.pause()}
    });
  },{threshold:[0,0.5]});
  clips.forEach(function(v){
    v.muted=true;
    v.addEventListener('pause',function(){if(v._byPage)v._byPage=false;else v._stopped=true});
    v.addEventListener('play',function(){v._stopped=false});
    seen.observe(v);
  });
  /* The light and dark switch loads the other version of each clip, so carry on, except where the visitor paused. */
  new MutationObserver(function(){
    clips.forEach(function(v){
      var was=v._stopped;
      setTimeout(function(){v._stopped=was;if(v.paused&&v._near&&!was&&!calm.matches){var p=v.play();if(p&&p.catch)p.catch(function(){})}},200);
    });
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();
