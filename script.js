(() => {
  const SIMULATE = true; // always simulate for demo
  const SIM_SECONDS = 10; // near-zero, to play immediately

  const $ = (q) => document.querySelector(q);
  const $$ = (q) => Array.from(document.querySelectorAll(q));

  function pad(n, len = 2) { return String(n).padStart(len, '0'); }
  function formatTime(ms) {
    const totalMs = Math.max(0, ms|0);
    const s = Math.floor(totalMs / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const ds = Math.floor((totalMs % 1000) / 100); // deciseconds
    return `${pad(h)}:${pad(m)}:${pad(sec)}.${ds}`;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

  function telemetryTick() {
    // lightweight pseudo-telemetry for ambient motion
    const p = $('#telePower');
    const t = $('#teleTemp');
    const f = $('#teleFlux');
    const e = $('#teleEntropy');
    if (!p || !t || !f || !e) return;
    const now = performance.now() / 1000;
    p.textContent = `${(50 + Math.sin(now * 0.7) * 8).toFixed(0)}%`;
    t.textContent = `${(19.5 + Math.sin(now * 0.9) * 1.3).toFixed(1)}?C`;
    f.textContent = `${(0.002 + (Math.sin(now * 1.3) + 1) * 0.001).toFixed(3)}`;
    e.textContent = `${(0.70 + (Math.cos(now * 0.6) + 1) * 0.02).toFixed(2)}`;
  }

  function setRingProgress(el, t) {
    const deg = clamp(t, 0, 1) * 360;
    el.style.background = `conic-gradient(var(--ring-fill) ${deg}deg, transparent ${deg}deg)`;
  }

  function typeLine(targetEl, text, cls = '', delay = 14) {
    return new Promise((resolve) => {
      const line = document.createElement('div');
      line.className = `terminal-line ${cls}`;
      targetEl.appendChild(line);
      let i = 0;
      const typeNext = () => {
        line.textContent = text.slice(0, i);
        if (i < text.length) {
          i++;
          setTimeout(typeNext, delay);
        } else {
          resolve();
        }
      };
      typeNext();
      targetEl.scrollTop = targetEl.scrollHeight;
    });
  }

  function addLine(targetEl, html, cls = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${cls}`;
    line.innerHTML = html;
    targetEl.appendChild(line);
    targetEl.scrollTop = targetEl.scrollHeight;
  }

  async function runBootSequence() {
    const boot = $('#boot');
    const term = $('#terminal');
    const onlineBanner = $('#onlineBanner');

    boot.classList.remove('hidden');
    boot.setAttribute('aria-hidden', 'false');
    // trigger CSS entrance
    requestAnimationFrame(() => boot.classList.add('active'));

    // staged terminal output
    await typeLine(term, '>> INIT AI-CORE v7.3 .................................................................. ', 'terminal-muted', 10);
    addLine(term, '<span class="terminal-ok">OK</span>');

    await typeLine(term, '>> POWER MATRIX SYNC ................................................................ ', 'terminal-muted', 10);
    addLine(term, '<span class="terminal-ok">LOCKED</span> (? 0.0023)');

    await typeLine(term, '>> NEURAL LATTICE CALIBRATION ....................................................... ', 'terminal-muted', 10);
    addLine(term, '87% ????????????????????');
    await new Promise(r => setTimeout(r, 280));
    addLine(term, '100% ???????????????????<span class="terminal-ok"> OK</span>');

    await typeLine(term, '>> QUORUM CONSENSUS (7/7) .......................................................... ', 'terminal-muted', 10);
    addLine(term, '<span class="terminal-ok">REACHED</span>');

    await typeLine(term, '>> ENTROPY BOUNDS .................................................................. ', 'terminal-muted', 10);
    addLine(term, '?=0.73 <span class="terminal-ok">NOMINAL</span>');

    await typeLine(term, '>> THERMAL SYSTEMS ................................................................ ', 'terminal-muted', 10);
    addLine(term, '?T=0.6K <span class="terminal-ok">STABLE</span>');

    await typeLine(term, '>> KEY EXCHANGE WITH SUBSYSTEMS .................................................... ', 'terminal-muted', 10);
    addLine(term, '<span class="terminal-ok">OK</span> ? ed25519 (lat 12ms)');

    await typeLine(term, '>> SAFETY INTERLOCKS ................................................................ ', 'terminal-muted', 10);
    addLine(term, '<span class="terminal-warn">GREEN</span> ? 0 incidents');

    await new Promise(r => setTimeout(r, 360));

    // reveal SYSTEM ONLINE banner
    onlineBanner.classList.remove('hidden');
    requestAnimationFrame(() => onlineBanner.classList.add('show'));
  }

  function runCountdown() {
    const countdown = $('#countdown');
    const timeEl = $('#timeText');
    const ringEl = $('#ringFill');

    const start = performance.now();
    const end = start + SIM_SECONDS * 1000;

    let rafId = 0;
    const loop = (now) => {
      const remaining = end - now;
      const t = clamp(1 - (remaining / (SIM_SECONDS * 1000)), 0, 1);
      timeEl.textContent = formatTime(remaining);
      setRingProgress(ringEl, t);
      telemetryTick();

      if (remaining <= 0) {
        // fade out countdown, then boot
        countdown.style.transition = 'opacity 500ms ease';
        countdown.style.opacity = '0';
        setTimeout(() => {
          countdown.classList.add('hidden');
          countdown.setAttribute('aria-hidden', 'true');
          runBootSequence();
        }, 520);
        cancelAnimationFrame(rafId);
        return;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  function init() {
    // Always simulate near-zero to showcase the animation
    runCountdown();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
