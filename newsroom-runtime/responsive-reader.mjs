import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

// Ship smaller cover photos while preserving the original art, aspect and desktop files.
const coverSizes={
  'byte-desk':'(max-width: 720px) calc(100vw - 30px), 440px',
  'dossier-desk':'(max-width: 760px) calc(100vw - 64px), (max-width: 1240px) 65vw, 830px',
  'boss-desk':'(max-width: 720px) calc(100vw - 48px), 440px',
  'wick-desk':'(max-width: 420px) calc(100vw - 52px), 380px'
};
export async function polishReaderPages(out,routes){
  for(const key of routes){
    const file=join(out,key,'index.html');
    let html=await readFile(file,'utf8');
    html=html.replace(/(<link rel="stylesheet" href="[^"]*?(?:gazette-desks|recruitment)\.css)(")/g,'$1?v=reader-r1$2');
    html=html.replace(/<img\b[^>]*\bsrc="([^"]*\/assets\/editorial\/([a-z]+-desk)\.webp)"[^>]*>/g,(tag,src,id)=>{
      if(!Object.hasOwn(coverSizes,id))return tag;
      const base=src.slice(0,-5);
      const extras=[!tag.includes('decoding=')?'decoding="async"':'',!tag.includes('loading=')&&key==='community'?'loading="lazy"':''].filter(Boolean).join(' ');
      return tag.slice(0,-1)+` srcset="${base}-480.webp 480w, ${base}-768.webp 768w, ${src} 1200w" sizes="${coverSizes[id]}"${extras?' '+extras:''}>`;
    });
    html=html.replace(/(<a class="wire-read"[^>]* aria-label=")Read: /g,'$1Read story: ');
    html=html.replace(/(<a class="brand"[^>]*?) aria-label="HISSWIRE Newsroom home"/g,'$1');
    let landmark;
    html=html.replace(/<main\b[^>]*>/,(tag)=>{
      const id=tag.match(/\bid="([^"]+)"/)?.[1];
      landmark=id??'reader-start';
      return tag.slice(0,-1)+(id?'':' id="reader-start"')+(/\btabindex=/.test(tag)?'':' tabindex="-1"')+'>';
    });
    const hasLandmarkSkip=landmark&&html.includes('class="skip" href="#'+landmark+'"');
    if(landmark&&!hasLandmarkSkip)html=html.replace(/<body\b[^>]*>/,tag=>tag+`<a class="skip-reader" href="#${landmark}">Skip to content</a>`);
    if(key.startsWith('breaking-trenches/articles/')&&html.includes('id="receipts"')){
      const jump='<nav class="reader-jumps" aria-label="Article quick links"><a href="#story">Read the story</a><a href="#receipts">Jump to receipts</a></nav>';
      html=html.replace(/(<header class="wire-article-header">[\s\S]*?)(<\/header>)/,'$1'+jump+'$2');
      html=html.replace('<div class="wire-prose">','<div class="wire-prose" id="story" tabindex="-1">');
    }
    await writeFile(file,html);
  }
}
