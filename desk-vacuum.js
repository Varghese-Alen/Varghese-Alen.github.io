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
