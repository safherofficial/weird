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
    if (index === 1 && !frame.hasAttribute('src')) frame.setAttribute('src', './character-forge.html?v=gotchi-forge-1');
    if (focus) tabs[index].focus();
  }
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
