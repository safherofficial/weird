/* Local, user-triggered sharing only. No analytics, SDK or network request. */
(function(){
  'use strict';
  const controls=document.querySelectorAll('button[data-copy]');
  for(const button of controls){
    button.hidden=false;
    button.addEventListener('click',async()=>{
      const text=button.dataset.copy;
      const scope=button.closest('.share-box,.wire-verdict,.desk-share');
      const feedback=scope?.querySelector('.share-feedback');
      if(!feedback)return;
      feedback.replaceChildren();
      try{
        if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
        await navigator.clipboard.writeText(text);
        feedback.textContent='Copied to clipboard.';
      }catch{
        const label=document.createElement('label');label.textContent='Copy manually: ';
        const field=document.createElement('textarea');field.readOnly=true;field.rows=3;field.value=text;
        label.append(field);feedback.append(label);field.focus();field.select();
      }
    });
  }
})();
