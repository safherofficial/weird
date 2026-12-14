(() => {
  const panel = document.querySelector('.headline-options');
  const note = document.querySelector('.boss-note');
  const draft = document.querySelector('.draft');
  const editor = document.querySelector('#pitch-draft');
  const copy = document.querySelector('.copy-pitch');
  const status = document.querySelector('.copy-status');
  const responses = {
    live: ['HOLD THE PRESS', 'A post can claim a release. It can’t deploy one. The notes say pending and the on-chain record still shows v0.9.3.'],
    staged: ['PRINT IT', 'The release notes and the on-chain record agree at 21:38 UTC. The patch hasn’t shipped to production yet. The punchline is the post, not a theory about intent.'],
    coverup: ['EDITOR’S RED PEN', 'A pending rollout isn’t a failed rollout, and it doesn’t prove a cover-up. Leave the motive out of the headline.']
  };
  if (panel && note) {
    panel.hidden = false;
    const buttons = [...panel.querySelectorAll('button[data-answer]')];
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const answer = button.dataset.answer;
        if (!Object.hasOwn(responses, answer)) return;
        const [title, body] = responses[answer];
        for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
        note.dataset.verdict = answer === 'staged' ? 'print' : 'hold';
        const label = document.createElement('strong');
        label.textContent = 'BOSS / ' + title;
        const copy = document.createElement('p');
        copy.textContent = body;
        note.replaceChildren(label, copy);
      });
    }
  }
  if (draft && editor && copy && status) {
    draft.hidden = false;
    copy.addEventListener('click', async () => {
      if (!editor.value.trim()) {
        editor.focus();
        status.textContent = 'Write a pitch before copying.';
        return;
      }
      try {
        await navigator.clipboard.writeText(editor.value);
        status.textContent = 'Copied. Nothing has been sent.';
      } catch {
        editor.focus();
        editor.select();
        status.textContent = 'Pitch selected. Press Ctrl+C or use your device’s Copy command.';
      }
    });
    editor.addEventListener('input', () => { status.textContent = ''; });
  }
})();
