(() => {
  const tabs = Array.from(document.querySelectorAll('#gotchi-tabs [role="tab"]'));
  if (!tabs.length) return;
  const frame = document.querySelector('#character-forge');
  function select(index, focus = false) {
    for (const [i, tab] of tabs.entries()) {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
    if (index === 1 && !frame.hasAttribute('src')) frame.setAttribute('src', './character-forge.html?v=free-release-1');
    document.dispatchEvent(new CustomEvent('gotchi:tab',{detail:index}));
    if (focus) tabs[index].focus();
  }
  document.getElementById('open-create').onclick = () => select(1,true);
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'hisswire-open-gotchi') select(0,true);
  });
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const keys = { ArrowRight: (i+1)%tabs.length, ArrowLeft: (i+tabs.length-1)%tabs.length, Home: 0, End: tabs.length-1 };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      select(keys[event.key], true);
    });
  }
})();
