// The pocket keys operate the same buttons as touch and keyboard users.
(() => {
  const get = id => document.getElementById(id);
  const device = document.querySelector('.handheld');
  if (!device || window.top !== window) return;
  const previous = get('pad-prev'), next = get('pad-next'), confirm = get('pad-confirm');
  const sound = get('sound');
  let audio, soundOn = false, picked = 0, currentMode = '';
  try { soundOn = localStorage.getItem('hisswire:gotchi:sound') === 'on'; } catch {}

  function showSound() {
    sound.setAttribute('aria-pressed', String(soundOn));
    sound.querySelector('span').textContent = soundOn ? 'on' : 'off';
  }
  function beep(frequency, length = .055) {
    if (!soundOn || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const tone = audio.createOscillator(), gain = audio.createGain();
      const now = audio.currentTime;
      tone.type = 'triangle';
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(.034, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + length);
      tone.connect(gain); gain.connect(audio.destination);
      tone.start(now); tone.stop(now + length);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    } catch {}
  }
  sound.addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem('hisswire:gotchi:sound', soundOn ? 'on' : 'off'); } catch {}
    showSound(); beep(660);
  });
  showSound();
  function mode() {
    if (!get('locked').hidden) return 'empty';
    return get('play-panel').hidden ? 'care' : get('arcade-run').hidden ? 'result' : 'game';
  }
  function options(state) {
    if (state === 'care') return [...get('needs').querySelectorAll('button[data-need]')];
    if (state === 'game') return [...get('play-panel').querySelectorAll('[data-steer]')];
    return [];
  }
  function sync() {
    const state = mode();
    if (state !== currentMode) { picked = 0; currentMode = state; }
    const keys = options(state);
    if (!keys[picked] || keys[picked].disabled) {
      const first = keys.findIndex(key => !key.disabled);
      if (first >= 0) picked = first;
    }
    keys.forEach((key, index) => {
      (key.closest('.need') || key).dataset.selected = String(index === picked && !key.disabled);
    });
    const target = keys[picked];
    const label = state === 'empty' ? 'Create' : state === 'game' ? (target?.dataset.steer?.replace('Arrow','') || 'Move') : target?.textContent || 'Use';
    get('pad-label').textContent = label;
    confirm.setAttribute('aria-label', state === 'empty' ? 'Create cat in Character Forge' :
      state === 'game' ? (target?.getAttribute('aria-label') || 'Move laser') : label);
    const canMove = keys.filter(key => !key.disabled).length > 1;
    previous.disabled = next.disabled = !canMove;
    previous.setAttribute('aria-label', state === 'game' ? 'Previous laser direction' : 'Previous action');
    next.setAttribute('aria-label', state === 'game' ? 'Next laser direction' : 'Next action');
    confirm.disabled = state !== 'empty' && (!target || target.disabled);
  }
  function step(direction) {
    const keys = options(mode());
    if (!keys.length) return;
    for (let i = 1; i <= keys.length; i++) {
      const index = (picked + direction * i + keys.length) % keys.length;
      if (!keys[index].disabled) { picked = index; break; }
    }
    sync();
    get('pad-announcement').textContent = mode() === 'game' ? keys[picked].getAttribute('aria-label') : keys[picked].textContent;
    beep(direction > 0 ? 520 : 430);
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  confirm.addEventListener('click', () => {
    if (mode() === 'empty') {
      get('open-create').click();
      beep(440);
      return;
    }
    const key = options(mode())[picked];
    if (key && !key.disabled) key.click();
  });
  device.querySelector('.keypad').addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' && !previous.disabled) { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight' && !next.disabled) { event.preventDefault(); step(1); }
  });
  function pickDirectly(event) {
    const key = event.target.closest('button');
    const index = options(mode()).indexOf(key);
    if (index >= 0) { picked = index; sync(); }
  }
  for (const id of ['needs', 'play-panel']) get(id).addEventListener('click', pickDirectly, true);
  const watch = new MutationObserver(sync);
  for (const id of ['locked', 'play-panel', 'arcade-run']) watch.observe(get(id), {attributes:true, attributeFilter:['hidden']});
  watch.observe(get('needs'), {subtree:true, childList:true, attributes:true, attributeFilter:['disabled']});
  new MutationObserver(() => {
    if (get('cat-view').dataset.action) beep(740, .085);
  }).observe(get('cat-view'), {attributes:true, attributeFilter:['data-action']});
  sync();
})();
