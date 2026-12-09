/* Progressive enhancement: no network requests; full archive remains readable without JS. */
(function(){
  'use strict';
  const form=document.querySelector('#archive-filters');
  if(!form)return;
  const results=document.querySelector('#archive-results');
  const items=Array.from(results.querySelectorAll('.archive-item'));
  const count=document.querySelector('#archive-count');
  const empty=document.querySelector('#archive-no-results');
  const pager=document.querySelector('#archive-pagination');
  const prev=document.querySelector('#archive-prev'),next=document.querySelector('#archive-next'),pageLabel=document.querySelector('#archive-page');
  const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
  const data=items.map(el=>({el,search:normalize(el.textContent),time:Date.parse(el.dataset.time)}));
  const size=12;
  results.tabIndex=-1;
  results.setAttribute('role','region');
  results.setAttribute('aria-label','Dispatch results');
  let page=1;
  function load(){
    const p=new URLSearchParams(location.search);
    for(const name of ['q','topic','author','month','sort']){
      const field=form.elements.namedItem(name);
      const value=p.get(name)|| (name==='sort'?'newest':'');
      if(field.tagName==='SELECT'){
        field.value=Array.from(field.options).some(o=>o.value===value)?value:(name==='sort'?'newest':'');
      }else field.value=value.slice(0,160);
    }
    const n=Number(p.get('page'));page=Number.isSafeInteger(n)&&n>0?n:1;
  }
  function save(){
    const url=new URL(location.href);
    for(const name of ['q','topic','author','month','sort','page'])url.searchParams.delete(name);
    for(const name of ['q','topic','author','month','sort']){
      const val=form.elements.namedItem(name).value.trim();
      if(val&&(name!=='sort'||val!=='newest'))url.searchParams.set(name,val);
    }
    if(page>1)url.searchParams.set('page',String(page));
    history.replaceState(null,'',url);
  }
  function render(updateUrl=true){
    const val=name=>form.elements.namedItem(name).value;
    const tokens=normalize(val('q')).split(/\s+/).filter(Boolean);
    const matches=data.filter(r=>tokens.every(t=>r.search.includes(t))&&(!val('topic')||r.el.dataset.topic===val('topic'))&&(!val('author')||r.el.dataset.author===val('author'))&&(!val('month')||r.el.dataset.date.startsWith(val('month'))));
    matches.sort((a,b)=>(val('sort')==='oldest'?a.time-b.time:b.time-a.time));
    const totalPages=Math.max(1,Math.ceil(matches.length/size));
    page=Math.max(1,Math.min(page,totalPages));
    const visible=new Set(matches.slice((page-1)*size,page*size).map(r=>r.el));
    for(const r of data)r.el.hidden=true;
    for(const r of matches){results.append(r.el);r.el.hidden=!visible.has(r.el)}
    count.textContent=matches.length+' of '+data.length+' published dispatch'+(data.length===1?'':'es');
    empty.hidden=matches.length!==0;
    pager.hidden=totalPages<=1;pageLabel.textContent='Page '+page+' of '+totalPages;
    prev.disabled=page<=1;next.disabled=page>=totalPages;
    if(updateUrl)save();
  }
  function reset(){form.reset();page=1;render()}
  form.addEventListener('submit',e=>{e.preventDefault();page=1;render()});
  form.addEventListener('input',()=>{page=1;render()});
  form.addEventListener('reset',()=>{setTimeout(()=>{page=1;render()},0)});
  document.querySelector('#archive-clear').addEventListener('click',()=>{reset();form.elements.namedItem('q').focus()});
  prev.addEventListener('click',()=>{page--;render();results.focus()});
  next.addEventListener('click',()=>{page++;render();results.focus()});
  addEventListener('popstate',()=>{load();render(false)});
  load();render();form.hidden=false;
})();
