(() => {
  if (!('speechSynthesis' in window)) return;
  const article = document.querySelector('article.article-body');
  if (!article) return;

  const bar = document.createElement('div');
  bar.className = 'bento-card rounded-2xl px-4 py-3 mt-6 flex flex-wrap items-center justify-between gap-3';
  bar.innerHTML = `
    <div class="flex items-center gap-2.5">
      <button type="button" id="tts-toggle" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition">
        <span id="tts-icon">▶</span>
        <span id="tts-label">Listen to article</span>
      </button>
      <button type="button" id="tts-stop" class="hidden px-3 py-1.5 rounded-xl text-xs font-medium dark:bg-zinc-800 bg-zinc-200 dark:text-zinc-300 text-zinc-700 hover:opacity-80 transition">
        Stop
      </button>
    </div>
    <div class="flex items-center gap-2 text-xs dark:text-zinc-400 text-zinc-600">
      <span>Speed:</span>
      <button type="button" id="tts-rate" class="px-2.5 py-1 rounded-lg dark:bg-zinc-800/80 bg-zinc-200 font-mono hover:opacity-80 transition">1.0x</button>
    </div>
  `;

  article.parentNode.insertBefore(bar, article);

  const toggleBtn = bar.querySelector('#tts-toggle');
  const stopBtn = bar.querySelector('#tts-stop');
  const rateBtn = bar.querySelector('#tts-rate');
  const iconEl = bar.querySelector('#tts-icon');
  const labelEl = bar.querySelector('#tts-label');

  const rates = [1.0, 1.25, 1.5];
  let rateIdx = 0;
  let state = 'idle'; // 'idle' | 'playing' | 'paused'

  const getText = () => {
    const h1 = document.querySelector('h1')?.innerText?.trim() || '';
    const body = Array.from(article.querySelectorAll('h2, h3, p, li'))
      .map((el) => el.innerText.trim())
      .filter(Boolean)
      .join('. ');
    return h1 ? `${h1}. ${body}` : body;
  };

  const setUI = (nextState) => {
    state = nextState;
    if (state === 'playing') {
      iconEl.textContent = '⏸';
      labelEl.textContent = 'Pause';
      stopBtn.classList.remove('hidden');
    } else if (state === 'paused') {
      iconEl.textContent = '▶';
      labelEl.textContent = 'Resume';
      stopBtn.classList.remove('hidden');
    } else {
      iconEl.textContent = '▶';
      labelEl.textContent = 'Listen to article';
      stopBtn.classList.add('hidden');
    }
  };

  const startSpeaking = () => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(getText());
    utterance.rate = rates[rateIdx];
    utterance.onend = () => setUI('idle');
    utterance.onerror = () => setUI('idle');
    window.speechSynthesis.speak(utterance);
    setUI('playing');
  };

  toggleBtn.addEventListener('click', () => {
    if (state === 'idle') {
      startSpeaking();
    } else if (state === 'playing') {
      window.speechSynthesis.pause();
      setUI('paused');
    } else if (state === 'paused') {
      window.speechSynthesis.resume();
      setUI('playing');
    }
  });

  stopBtn.addEventListener('click', () => {
    window.speechSynthesis.cancel();
    setUI('idle');
  });

  rateBtn.addEventListener('click', () => {
    rateIdx = (rateIdx + 1) % rates.length;
    rateBtn.textContent = `${rates[rateIdx].toFixed(2).replace(/\.00$/, '.0')}x`;
    if (state !== 'idle') startSpeaking();
  });

  window.addEventListener('beforeunload', () => {
    window.speechSynthesis.cancel();
  });
})();
