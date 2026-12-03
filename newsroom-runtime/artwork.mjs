import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
export async function buildArtwork(root,source,assets){
  const registry=JSON.parse(await readFile(join(root,'ct/artwork.json'),'utf8'));
  const dest=join(assets,'artwork');
  await mkdir(dest,{recursive:true});
  if(!registry.length)return;
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
    for(const entry of registry){
      if(!/^[a-z0-9][a-z0-9-]{2,79}$/.test(entry.id))throw Error('Invalid artwork identifier');
      const name=entry.id;
      const svg=join(source,'assets','artwork',name+'.svg');
      const content=await readFile(svg,'utf8');
      if(!content.startsWith('<svg ')||!content.includes('viewBox="0 0 1200 630"')||/<script|<foreignObject|\bon[a-z]+\s*=|(?:href|src)\s*=/i.test(content))throw Error('Unsafe or invalid local artwork '+name);
      let rendered = content;
      for (const match of content.matchAll(/<rect data-portrait="(boss|byte|wick)" ([^>]*)\/>/g)) {
        const portrait = await readFile(join(source,'assets/editorial',match[1]+'-portrait.webp'));
        rendered = rendered.replace(match[0], '<image '+match[2]+' href="data:image/webp;base64,'+portrait.toString('base64')+'"/>');
      }
      const output = join(dest,name+'.svg');
      await writeFile(output,rendered);
      await page.goto(pathToFileURL(output).href);
      await page.screenshot({path:join(dest,name+'.png'),type:'png'});
      const png=await readFile(join(dest,name+'.png'));
      if(png.readUInt32BE(16)!==1200||png.readUInt32BE(20)!==630||png.length>1500000)throw Error('Invalid social artwork dimensions or size '+name);
      console.log('Artwork '+name+' / 1200x630 / '+png.length+' bytes PNG');
    }
  }finally{await browser.close()}
}
