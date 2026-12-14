(() => {
  const dialog = document.querySelector('#writer-dialog');
  if (!dialog) return;
  const stage = dialog.querySelector('.pov-stage');
  const keys = dialog.querySelector('.pov-keys');
  const notesButton = dialog.querySelector('#pov-notes');
  const leftPaw = dialog.querySelector('.pov-paw-left');
  const rightPaw = dialog.querySelector('.pov-paw-right');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const enter = document.querySelector('#writer-focus');
  for (const link of document.querySelectorAll('[data-pov-entry]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || enter?.hidden) return;
      requestAnimationFrame(() => { if (!dialog.open) enter?.click(); });
    });
  }

  const rows = [
    [...'1234567890','backspace'],
    [...'qwertyuiop'],
    [...'asdfghjkl','enter'],
    [...'zxcvbnm','space']
  ];
  const display = {backspace:'⌫',enter:'↵',space:'SPACE'};
  const keyMap = new Map();
  for (const [rowIndex,row] of rows.entries()) {
    const rack = document.createElement('div');
    rack.className = 'pov-key-row';
    for (const [col,key] of row.entries()) {
      const cap = document.createElement('span');
      cap.className = 'pov-key';
      cap.dataset.key = key;
      if (key in display) cap.dataset.wide='true';
      cap.textContent = display[key] || key.toUpperCase();
      rack.append(cap);
      keyMap.set(key,{cap,right:col>=row.length/2,travel:Math.round((col/(row.length-1)-.5)*15),row:rowIndex});
    }
    keys.append(rack);
  }

  let pending = 0, lastKeyboard = -Infinity, alternate = false, prev, prevPaw, frame = 0;
  const writing = target => target?.matches('#guest-story,#guest-title,#guest-byline');
  const normal = key => key === ' ' ? 'space' : key?.normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase();
  function clearBeat() {
    clearTimeout(pending);
    prev?.classList.remove('is-pressed');
    prevPaw?.classList.remove('is-typing');
  }
  function beat(key) {
    if (!dialog.open) return;
    clearBeat();
    const found = keyMap.get(normal(key));
    alternate = !alternate;
    const right = found?.right ?? alternate;
    const paw = right ? rightPaw : leftPaw;
    if (found) {
      prev = found.cap;
      prev.classList.add('is-pressed');
    }
    if (!reduce.matches) {
      const amount = found?.travel ?? 0;
      stage.style.setProperty(right ? '--pov-right-shift' : '--pov-left-shift', amount+'%');
      // Restart the short tap without creating an ever-running animation loop.
      void paw.getBoundingClientRect();
      paw.classList.add('is-typing');
      prevPaw = paw;
    }
    pending = setTimeout(clearBeat,180);
  }

  dialog.addEventListener('keydown', event => {
    if (!writing(event.target) || event.ctrlKey || event.metaKey || event.altKey || event.isComposing
        || !(event.key.length === 1 || event.key === 'Enter' || event.key === 'Backspace')) return;
    lastKeyboard = performance.now();
    beat(event.key);
  });
  dialog.addEventListener('input', event => {
    if (!writing(event.target) || event.isComposing || performance.now() - lastKeyboard < 55) return;
    const chars = Array.from(event.data ?? '');
    beat(chars.at(-1) ?? (event.inputType === 'deleteContentBackward' ? 'Backspace' : ' '));
  });
  stage.addEventListener('pointermove', ({pointerType,clientX,clientY}) => {
    if (pointerType !== 'mouse' || reduce.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!dialog.open) return;
      stage.style.setProperty('--pov-x',(clientX/Math.max(1,innerWidth)-.5)*10+'px');
      stage.style.setProperty('--pov-y',(clientY/Math.max(1,innerHeight)-.5)*6+'px');
    });
  });
  notesButton.addEventListener('click', () => {
    const open = notesButton.getAttribute('aria-pressed') !== 'true';
    notesButton.setAttribute('aria-pressed',String(open));
    stage.dataset.notes = String(open);
    if (open && matchMedia('(max-width: 720px)').matches) {
      dialog.querySelector('.writer-rail').scrollIntoView({block:'nearest'});
    }
  });

  // Mobile keyboards resize the visual viewport on some engines but not the CSS one.
  const viewport = window.visualViewport;
  function fit() {
    if (!dialog.open || !viewport || viewport.scale > 1.04) return;
    dialog.style.height = Math.round(viewport.height)+'px';
    dialog.style.top = Math.round(viewport.offsetTop)+'px';
  }
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  new MutationObserver(fit).observe(dialog,{attributes:true,attributeFilter:['open']});
  dialog.addEventListener('close', () => {
    lastKeyboard = -Infinity;
    clearBeat();
    if (frame) { cancelAnimationFrame(frame);frame=0; }
    dialog.style.removeProperty('height');
    dialog.style.removeProperty('top');
  });
})();
