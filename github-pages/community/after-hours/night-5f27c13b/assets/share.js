/* Local, user-triggered sharing only. No analytics, SDK or network request. */
(function(){
  'use strict';
  // During certificate provisioning, a visitor on our working HTTP site
  // can still share a reachable link. All other visitors get the HTTPS URL.
  const servingOverHttp=location.origin==='http://hisswire.xyz';
  const reachable=text=>servingOverHttp
    ? text.replaceAll('https://hisswire.xyz/','http://hisswire.xyz/')
    : text;
  if(servingOverHttp){
    for(const link of document.querySelectorAll('a[href^="https://twitter.com/intent/tweet?"]')){
      const composer=new URL(link.href);
      const article=composer.searchParams.get('url');
      if(!article?.startsWith('https://hisswire.xyz/'))continue;
      composer.searchParams.set('url',reachable(article));
      link.href=composer.href;
    }
  }
  const controls=document.querySelectorAll('button[data-copy]');
  for(const button of controls){
    button.hidden=false;
    button.addEventListener('click',async()=>{
      const text=reachable(button.dataset.copy);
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
