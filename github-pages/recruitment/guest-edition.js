(() => {
  const studio = document.querySelector('.edition-studio');
  if (!studio) return;
  const form = studio.querySelector('form');
  const output = studio.querySelector('.edition-output');
  const canvas = studio.querySelector('canvas');
  const status = studio.querySelector('#edition-status');
  const headline = studio.querySelector('#guest-title');
  const byline = studio.querySelector('#guest-byline');
  const story = studio.querySelector('#guest-story');
  const articleLink = studio.querySelector('#guest-link');
  const png = studio.querySelector('#save-card');
  const page = studio.querySelector('#save-edition');
  const share = studio.querySelector('#share-edition');
  const focus = studio.querySelector('#printed-title');
  const ctx = canvas.getContext('2d');
  if (!ctx || !canvas.toBlob) {
    status.textContent = 'This browser cannot print the card. You can still send a pitch via X.';
    return;
  }

  const defaultURL = 'https://hisswire.xyz/recruitment/';
  const singleLine = value => value.replace(/\s+/gu, ' ').trim();
  const cap = (value, limit) => {
    const chars = Array.from(value);
    return chars.length <= limit ? value : chars.slice(0, limit - 1).join('').trimEnd() + '…';
  };
  const safe = value => value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  let generation = 0;
  let exportURLs = [];
  form.hidden = false;

  function resetOutput() {
    generation++;
    const hadEdition = !output.hidden;
    output.hidden = true;
    for (const url of exportURLs) URL.revokeObjectURL(url);
    exportURLs = [];
    for (const item of [png,page,share]) item.removeAttribute('href');
    return hadEdition;
  }

  function wrap(text, width) {
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      if (!word) continue;
      const combined = line ? line + ' ' + word : word;
      if (ctx.measureText(combined).width <= width) {
        line = combined;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const char of word) {
        if (line && ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = '';
        }
        line += char;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function ellipsis(text, width) {
    const chars = Array.from(text);
    while (chars.length > 0 && ctx.measureText(chars.join('') + '…').width > width) chars.pop();
    return chars.join('').trimEnd() + '…';
  }
  function rows(lines, limit, width) {
    const shown = lines.slice(0,limit);
    if (lines.length > limit) shown[shown.length - 1] = ellipsis(shown[shown.length - 1], width);
    return shown;
  }
  function fitLine(text, width) {
    return ctx.measureText(text).width <= width ? text : ellipsis(text,width);
  }

  function printCard({title,name,body}) {
    const paper = '#efe3bf', ink = '#202418', green = '#253224', gold = '#c9aa57', faint = '#64593c';
    ctx.fillStyle = paper;ctx.fillRect(0,0,1200,1500);
    ctx.fillStyle = 'rgba(86,70,42,0.12)';
    let seed = 891465;
    for (let i=0;i<6400;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0; const x=seed%1200;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0; const y=seed%1500;
      ctx.fillRect(x,y,1+(i%3===0),1);
    }
    ctx.strokeStyle=green;ctx.lineWidth=2;ctx.strokeRect(40,40,1120,1420);
    ctx.strokeStyle=faint;ctx.lineWidth=1;ctx.strokeRect(53,53,1094,1394);
    ctx.fillStyle=green;ctx.fillRect(60,60,1080,73);
    ctx.fillStyle=paper;ctx.font='700 25px monospace';ctx.textBaseline='alphabetic';
    ctx.fillText('DESK 04  /  CANDIDATE EDITION',83,107);
    ctx.textAlign='right';ctx.fillText('THE PRINT ROOM',1117,107);ctx.textAlign='left';

    ctx.fillStyle=green;ctx.fillRect(84,174,113,113);
    ctx.fillStyle=gold;ctx.font='700 78px Georgia, serif';ctx.fillText('H.',96,258);
    ctx.fillStyle=ink;ctx.font='700 99px Georgia, serif';ctx.fillText('HISSWIRE',223,244);
    ctx.fillStyle=faint;ctx.font='700 24px monospace';ctx.fillText('THE TRENCHES GAZETTE',230,281);
    ctx.fillStyle=ink;ctx.fillRect(84,313,1032,4);ctx.fillRect(84,325,1032,1);
    ctx.font='700 23px monospace';ctx.fillStyle=faint;ctx.fillText('GUEST BYLINE  /  FRONT PAGE',84,379);

    let size=94, lines;
    for (;;) {
      ctx.font='700 '+size+'px Georgia, serif';
      lines=wrap(title,1032);
      if (lines.length<=4 || size<=58) break;
      size-=4;
    }
    lines=rows(lines,4,1032);
    ctx.fillStyle=ink;
    let y=430+size;
    const lineHeight= Math.round(size*1.04);
    for (const line of lines) {ctx.fillText(line,84,y);y+=lineHeight;}
    y-=lineHeight;
    ctx.fillStyle=faint;ctx.font='700 26px monospace';
    y+=60;ctx.fillText(fitLine('BY '+name,1032),84,y);
    ctx.fillStyle=faint;ctx.fillRect(84,y+31,1032,1);
    y+=101;ctx.font='40px Georgia, serif';ctx.fillStyle=ink;
    const excerpt=cap(singleLine(body),800);
    const count=Math.max(2,Math.min(11,Math.floor((1290-y)/56)+1));
    for (const line of rows(wrap(excerpt,1032),count,1032)) {ctx.fillText(line,84,y);y+=56;}

    ctx.fillStyle=green;ctx.fillRect(60,1355,1080,84);
    ctx.fillStyle=paper;ctx.font='700 22px monospace';
    ctx.fillText('CANDIDATE SUBMISSION · NOT A PUBLISHED DISPATCH',83,1405);
    ctx.textAlign='right';ctx.fillText('@HISSWIRE',1117,1405);ctx.textAlign='left';
  }

  function editionHTML({title,name,body}) {
    const article = safe(body);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8">'+
      '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'+
      '<title>'+safe(title)+' | Desk 04 Candidate Edition</title><style>'+
      '*{box-sizing:border-box}body{margin:0;padding:clamp(12px,4vw,36px);background:#253224;color:#202418;font:1rem/1.68 Georgia,serif}main{max-width:760px;margin:auto;background:#efe3bf;border:5px double #64593c;padding:clamp(15px,6vw,48px);overflow-wrap:anywhere}header{border-bottom:4px double #202418;margin-bottom:32px;padding-bottom:18px}header b{font-size:clamp(2rem,8vw,4rem);line-height:1.08;display:block}header span,.label,footer{font:700 .77rem/1.5 monospace;letter-spacing:.08em}h1{font-size:clamp(2rem,7vw,4.2rem);line-height:1;margin:0 0 .45em}.body{white-space:pre-wrap;font-size:clamp(1rem,3vw,1.28rem)}footer{border-top:1px solid;padding-top:12px;margin-top:30px}@media print{body{background:white!important;padding:0}main{border:0;max-width:none}}'+
      '</style></head><body><main><header><b>H. HISSWIRE</b><span>THE TRENCHES GAZETTE / DESK 04 / CANDIDATE EDITION</span></header>'+
      '<article><p class="label">GUEST BYLINE</p><h1>'+safe(title)+'</h1><p>By '+safe(name)+'</p><div class="body">'+article+'</div></article>'+
      '<footer>Candidate submission, not a published HISSWIRE dispatch. <a href="'+defaultURL+'">Desk 04</a></footer>'+
      '</main></body></html>';
  }

  form.addEventListener('input', event => {
    event.target.setCustomValidity?.('');
    if (resetOutput() || status.textContent === 'Printing your edition…') status.textContent = 'Draft updated. Print again to refresh the downloads.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    resetOutput();
    const version = generation;
    const content = {title:singleLine(headline.value),name:singleLine(byline.value),body:story.value.trim()};
    for (const [field,key] of [[headline,'title'],[byline,'name'],[story,'body']]) {
      if (!content[key]) {
        field.setCustomValidity('Please enter more than spaces.');
        field.reportValidity();
        return;
      }
    }
    const requestedURL = articleLink.value.trim();
    let shareURL = defaultURL;
    if (requestedURL) {
      try {
        const parsed = new URL(requestedURL);
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw Error('Expected HTTPS');
        shareURL = parsed.href;
      } catch {
        articleLink.setCustomValidity('Use a public HTTPS article link or leave this blank.');
        articleLink.reportValidity();
        return;
      }
    }
    status.textContent = 'Printing your edition…';
    printCard(content);
    canvas.toBlob(card => {
      if (version !== generation) return;
      if (!card) {
        status.textContent = 'The PNG could not be created. Try printing again.';
        return;
      }
      const full = new Blob([editionHTML(content)], {type:'text/html;charset=utf-8'});
      exportURLs = [URL.createObjectURL(card),URL.createObjectURL(full)];
      [png.href,page.href] = exportURLs;
      const post = new URL('https://twitter.com/intent/tweet');
      post.searchParams.set('text','“'+cap(content.title,90)+'”\nI’m applying for Desk 04 at @hisswire.');
      post.searchParams.set('url',shareURL);
      share.href = post.href;
      canvas.setAttribute('aria-label',content.title+' by '+content.name+'. Candidate front page. The full article is available as a download.');
      output.hidden = false;
      status.textContent = 'Front page and full article ready.';
      focus.focus();
    },'image/png');
  });
})();
