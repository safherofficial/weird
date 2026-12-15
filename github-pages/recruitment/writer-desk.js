(() => {
  const anchor = document.querySelector('#writer-dialog');
  if (!anchor) return;
  const workspace = anchor.querySelector('.writer-workspace');
  const form = anchor.querySelector('.edition-form');
  const paper = anchor.querySelector('#guest-story');
  const title = anchor.querySelector('#guest-title');
  const byline = anchor.querySelector('#guest-byline');
  const print = anchor.querySelector('.edition-output');
  const phase = anchor.querySelector('#writer-phase');
  const count = anchor.querySelector('#writer-count');
  const focusButton = document.querySelector('#writer-focus');
  const soundButton = anchor.querySelector('#writer-sound');
  const dialog = anchor;
  const unavailable = document.querySelector('#writer-unavailable');
  const closeButton = document.querySelector('#writer-close');
  if (form.hidden || typeof dialog.showModal !== 'function') {
    if (unavailable) unavailable.hidden = false;
    return;
  }
  workspace.querySelector('.writer-command').hidden = false;
  workspace.querySelector('.writer-rail').hidden = false;

  function update() {
    const words = paper.value.trim().match(/\S+/gu)?.length ?? 0;
    count.textContent = words + (words === 1 ? ' word' : ' words');
    phase.textContent = !print.hidden ? 'PROOF READY'
      : words || title.value.trim() || byline.value.trim() ? 'DRAFT IN PROGRESS' : 'DESK OPEN';
  }
  form.addEventListener('input', update);
  form.addEventListener('invalid', event => {
    const disclosure = event.target.closest('details');
    if (disclosure) disclosure.open = true;
  }, true);
  new MutationObserver(update).observe(print, {attributes:true,attributeFilter:['hidden']});
  update();

  if (dialog && typeof dialog.showModal === 'function') {
    focusButton.hidden = false;
    focusButton.addEventListener('click', () => {
      if (dialog.open) return;
      try {
        dialog.showModal();
        closeButton.focus();
      } catch {
        if (unavailable) unavailable.hidden = false;
      }
    });
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      focusButton.focus({preventScroll:true});
    });
  }

  // Optional per-keystroke sound. Silent until the visitor turns it on.
  const Context = window.AudioContext || window.webkitAudioContext;
  let audio, noise, last = -Infinity, sound = false;
  if (Context) {
    soundButton.hidden = false;
    soundButton.addEventListener('click', async () => {
      if (soundButton.disabled) return;
      if (sound) {
        sound = false;
        soundButton.setAttribute('aria-pressed','false');
        return;
      }
      soundButton.disabled = true;
      try {
        audio ??= new Context();
        await audio.resume();
        if (audio.state !== 'running') return;
        if (!noise) {
          noise = audio.createBuffer(1, Math.round(audio.sampleRate * .034), audio.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,3);
        }
        sound = true;
        soundButton.setAttribute('aria-pressed','true');
      } catch {
        sound = false;
      } finally {
        soundButton.disabled = false;
      }
    });
    form.addEventListener('keydown', event => {
      if (!sound || !noise || event.isComposing || event.repeat || event.ctrlKey || event.metaKey || event.altKey
          || !(event.target === title || event.target === byline || event.target === paper)
          || !(event.key.length === 1 || event.key === 'Enter' || event.key === 'Backspace')) return;
      const now = audio.currentTime;
      if (now - last < .065) return;
      last = now;
      const source = audio.createBufferSource(), tone = audio.createBiquadFilter(), volume = audio.createGain();
      source.buffer = noise;
      tone.type = 'lowpass'; tone.frequency.value = event.key === 'Enter' ? 1000 : 2000;
      volume.gain.value = .075;
      source.connect(tone).connect(volume).connect(audio.destination);
      source.onended = () => { source.disconnect();tone.disconnect();volume.disconnect(); };
      source.start(now);
    });
  }
})();
