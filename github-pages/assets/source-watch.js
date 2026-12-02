/* Dated public snapshots; no fetching or auto-publishing. */
(function(){
  'use strict';
  function refresh(){
    const today=new Date().toISOString().slice(0,10);
    for(const card of document.querySelectorAll('[data-watch-due]')){
      if(today>=card.dataset.watchDue){
        card.querySelector('[data-watch-state]').textContent='RECHECK DUE';
        card.querySelector('[data-watch-refresh]').hidden=false;
        card.classList.add('watch-stale');
      }
    }
  }
  refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
