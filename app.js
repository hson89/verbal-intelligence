/* ==========================================================================
   VERBA — Institute of Verbal Intelligence
   Interactive Studios & Cognitive Psychology Visualizers
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Reading Progress, Header Elevation, Mobile Drawer & Active Nav
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('reading-progress');
  const siteHeader = document.getElementById('site-header');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const navAnchors = Array.from(document.querySelectorAll('#nav-links a'));

  function updateScrollUI() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 20);
    }
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active nav highlighting
  const sections = navAnchors.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin: '-32% 0px -55% 0px' });
    sections.forEach(sec => navObserver.observe(sec));
  }

  // Scroll Reveal Animations & Metric Counters
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          if (entry.target.id === 'metrics-band') animateCounters();
          if (entry.target.id === 'tapper-simulator') animateStanfordBars();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => revealObs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
    animateStanfordBars();
  }

  let countersDone = false;
  function animateCounters() {
    if (countersDone || prefersReduced) return;
    countersDone = true;
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target * eased;
        el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------------------
     2. Chapter 01A: Steven Pinker's Web -> Tree -> String Visualizer
     ------------------------------------------------------------------------ */
  const pinkerNodesData = [
    { id: 'n1', label: 'A man',         w: 96,  web: [110, 125], tree: [155, 118], str: [65, 170],  role: 'core' },
    { id: 'n2', label: 'Lifelong chase',w: 118, web: [265, 82],  tree: [285, 118], str: [180, 170], role: 'core' },
    { id: 'n3', label: "Father's approval", w: 132, web: [420, 112], tree: [215, 224], str: [315, 170], role: 'brass' },
    { id: 'n4', label: 'The ending',    w: 104, web: [215, 228], tree: [465, 118], str: [445, 170], role: 'core' },
    { id: 'n5', label: 'My own dad',    w: 106, web: [535, 232], tree: [565, 224], str: [565, 170], role: 'brass' },
    { id: 'n6', label: 'Quiet ache',    w: 102, web: [625, 122], tree: [385, 62],  str: [685, 170], role: 'muted' },
    { id: 'n7', label: 'Memory link',   w: 106, web: [375, 248], tree: [385, 265], str: [385, 272], role: 'muted' },
  ];

  const webEdges = [
    [0,1],[0,2],[0,3],[1,2],[1,5],[2,3],[2,4],[2,6],[3,4],[3,6],[4,5],[4,6],[1,6],[0,6]
  ];
  const treeEdges = [
    [5,0],[5,1],[5,3],[0,2],[3,4],[2,6],[4,6]
  ];
  const stringEdges = [
    [0,1],[1,2],[2,3],[3,4],[4,5]
  ];

  const pinkerEdgesEl = document.getElementById('pinker-edges');
  const pinkerNodesEl = document.getElementById('pinker-nodes');
  const pinkerLabelEl = document.getElementById('pinker-stage-label');
  const pinkerTitleEl = document.getElementById('pinker-readout-title');
  const pinkerTextEl = document.getElementById('pinker-readout-text');
  const pinkerButtons = document.querySelectorAll('[data-pinker-mode]');
  const pinkerAnimateBtn = document.getElementById('pinker-animate-btn');

  const pinkerCopy = {
    web: {
      stage: 'STAGE 01 · SIMULTANEOUS ASSOCIATIONS (NON-LINEAR)',
      title: 'What happens inside your head',
      text: 'Every detail fires simultaneously: the father, the ending, your own memories, the mood. There is no “first” or “last”—until you force one.'
    },
    tree: {
      stage: 'STAGE 02 · SYNTACTIC HIERARCHY (GROUPING THE ROUTE)',
      title: 'How grammar rescues the thought',
      text: 'Syntax builds a phrase tree around the core idea, separating premise (“a man chasing his father’s approval”) from reflection (“my own dad”).'
    },
    string: {
      stage: 'STAGE 03 · LINEAR SPOKEN STRING (ONE WORD AT A TIME)',
      title: 'What your listener can actually follow',
      text: '“It’s about a man who spends his whole life trying to impress his father—and the ending made me think about my own dad.”'
    }
  };

  let pinkerNodeEls = [];
  let pinkerAnimTimer = null;

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function initPinkerSVG() {
    if (!pinkerNodesEl || !pinkerEdgesEl) return;
    pinkerNodesEl.innerHTML = '';
    pinkerNodeEls = pinkerNodesData.map((n, idx) => {
      const g = svgEl('g', {
        class: 'pinker-node',
        transform: `translate(${n.web[0]}, ${n.web[1]})`
      });
      const fill = n.role === 'brass' ? '#FDF8EE' : (n.role === 'core' ? '#FFFFFF' : '#F1EDE4');
      const stroke = n.role === 'brass' ? '#B57C2A' : (n.role === 'core' ? '#1C3F35' : 'rgba(22,22,20,0.22)');
      const rect = svgEl('rect', {
        x: -n.w / 2, y: -19, width: n.w, height: 38, rx: 4,
        fill, stroke, 'stroke-width': n.role === 'muted' ? 1 : 1.5
      });
      const text = svgEl('text', {
        'text-anchor': 'middle', dy: '4.5',
        'font-family': 'Plus Jakarta Sans, sans-serif',
        'font-size': '12', 'font-weight': '600',
        fill: n.role === 'muted' ? '#767165' : '#161614'
      });
      text.textContent = n.label;
      g.appendChild(rect);
      g.appendChild(text);
      g.addEventListener('click', () => {
        const order = ['web', 'tree', 'string'];
        const current = document.querySelector('[data-pinker-mode].active')?.dataset.pinkerMode || 'web';
        setPinkerMode(order[(order.indexOf(current) + 1) % 3]);
      });
      pinkerNodesEl.appendChild(g);
      return { g, rect, data: n, idx };
    });
    setPinkerMode('web');
  }

  function renderPinkerEdges(mode) {
    if (!pinkerEdgesEl) return;
    pinkerEdgesEl.innerHTML = '';
    const edges = mode === 'web' ? webEdges : (mode === 'tree' ? treeEdges : stringEdges);
    edges.forEach(([a, b]) => {
      const p1 = pinkerNodesData[a][mode === 'string' ? 'str' : mode];
      const p2 = pinkerNodesData[b][mode === 'string' ? 'str' : mode];
      const attrs = {
        x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
        stroke: mode === 'web' ? 'rgba(22,22,20,0.22)' : (mode === 'tree' ? '#1C3F35' : '#B57C2A'),
        'stroke-width': mode === 'web' ? 1.2 : (mode === 'tree' ? 1.8 : 2.5),
        'stroke-dasharray': mode === 'web' ? '4 4' : 'none',
        class: 'pinker-edge'
      };
      if (mode === 'string') {
        attrs['marker-end'] = 'url(#arrow-brass)';
      }
      pinkerEdgesEl.appendChild(svgEl('line', attrs));
    });
  }

  function setPinkerMode(mode) {
    pinkerButtons.forEach(btn => {
      const active = btn.dataset.pinkerMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    pinkerNodeEls.forEach(({ g, rect, data }) => {
      const coords = mode === 'string' ? data.str : data[mode];
      g.setAttribute('transform', `translate(${coords[0]}, ${coords[1]})`);
      const dim = mode === 'string' && data.id === 'n7';
      g.style.opacity = dim ? '0' : '1';
      g.style.pointerEvents = dim ? 'none' : 'auto';
      if (mode === 'string' && !dim) {
        rect.setAttribute('fill', '#1C3F35');
        rect.setAttribute('stroke', '#1C3F35');
        g.querySelector('text').setAttribute('fill', '#F8F6F1');
      } else {
        const fill = data.role === 'brass' ? '#FDF8EE' : (data.role === 'core' ? '#FFFFFF' : '#F1EDE4');
        const stroke = data.role === 'brass' ? '#B57C2A' : (data.role === 'core' ? '#1C3F35' : 'rgba(22,22,20,0.22)');
        rect.setAttribute('fill', fill);
        rect.setAttribute('stroke', stroke);
        g.querySelector('text').setAttribute('fill', data.role === 'muted' ? '#767165' : '#161614');
      }
    });
    renderPinkerEdges(mode);
    if (pinkerLabelEl) pinkerLabelEl.textContent = pinkerCopy[mode].stage;
    if (pinkerTitleEl) pinkerTitleEl.textContent = pinkerCopy[mode].title;
    if (pinkerTextEl) pinkerTextEl.textContent = pinkerCopy[mode].text;
  }

  pinkerButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      clearTimeout(pinkerAnimTimer);
      setPinkerMode(btn.dataset.pinkerMode);
    });
  });

  if (pinkerAnimateBtn) {
    pinkerAnimateBtn.addEventListener('click', () => {
      clearTimeout(pinkerAnimTimer);
      setPinkerMode('web');
      pinkerAnimTimer = setTimeout(() => {
        setPinkerMode('tree');
        pinkerAnimTimer = setTimeout(() => {
          setPinkerMode('string');
        }, 1450);
      }, 1250);
    });
  }

  initPinkerSVG();

  /* ------------------------------------------------------------------------
     3. Chapter 01B: Levelt's Real-Time Speech Pipeline
     ------------------------------------------------------------------------ */
  const laneMeaning = document.getElementById('lane-meaning');
  const laneSyntax = document.getElementById('lane-syntax');
  const laneSound = document.getElementById('lane-sound');
  const statusMeaning = document.getElementById('status-meaning');
  const statusSyntax = document.getElementById('status-syntax');
  const statusSound = document.getElementById('status-sound');
  const streamWords = document.getElementById('stream-words');
  const streamMeta = document.getElementById('stream-meta');
  const pipelineToggleBtn = document.getElementById('pipeline-toggle-btn');
  const pipelineOverloadBtn = document.getElementById('pipeline-overload-btn');

  const clearTokens = ['Two', 'moments', 'stayed', 'with', 'me.', 'First,', 'he', 'quietly', 'kept', 'every', 'letter.'];
  const overloadTokens = ['So', 'basically', '<span class="filler">uh</span>', 'it’s', 'about', '<span class="filler">um…</span>', 'that', 'scene', 'where', '<span class="filler">uh</span>', 'you', 'kind', 'of', 'have', 'to', 'see', 'it.'];

  let pipeRunning = true;
  let pipeOverload = false;
  let pipeIdx = 0;
  let pipeInterval = null;

  function tickPipeline() {
    if (!pipeRunning || !laneMeaning) return;
    const tokens = pipeOverload ? overloadTokens : clearTokens;
    const slice = tokens.slice(0, (pipeIdx % tokens.length) + 1).join(' ');
    const tok = tokens[pipeIdx % tokens.length];
    const stalled = pipeOverload && tok.includes('filler');

    laneMeaning.style.width = stalled ? '96%' : `${58 + ((pipeIdx * 17) % 34)}%`;
    laneSyntax.style.width = stalled ? '32%' : `${62 + ((pipeIdx * 23) % 30)}%`;
    laneSound.style.width = stalled ? '14%' : `${66 + ((pipeIdx * 19) % 28)}%`;

    laneMeaning.classList.toggle('terracotta', stalled);
    laneSyntax.classList.toggle('terracotta', stalled);
    laneSound.classList.toggle('terracotta', stalled);

    statusMeaning.textContent = stalled ? 'Web jam' : 'Planning +2w';
    statusSyntax.textContent = stalled ? 'Branch lost' : 'Tree locked';
    statusSound.textContent = stalled ? (tok.includes('um') ? 'Major delay' : 'Minor delay') : '2.5 w/s';

    if (streamWords) streamWords.innerHTML = slice;
    if (streamMeta) {
      streamMeta.textContent = pipeOverload
        ? (stalled ? 'Tip-of-the-tongue stall · Delay signal fired' : 'Unrouted overload · High filler risk')
        : '2.5 words / sec · Clear route';
    }
    pipeIdx++;
  }

  function startPipeline() {
    clearInterval(pipeInterval);
    tickPipeline();
    pipeInterval = setInterval(tickPipeline, pipeOverload ? 620 : 460);
  }

  if (pipelineToggleBtn) {
    pipelineToggleBtn.addEventListener('click', () => {
      pipeRunning = !pipeRunning;
      pipelineToggleBtn.textContent = pipeRunning ? 'Pause Stream' : 'Resume Stream';
    });
  }

  if (pipelineOverloadBtn) {
    pipelineOverloadBtn.addEventListener('click', () => {
      pipeOverload = !pipeOverload;
      pipeIdx = 0;
      pipelineOverloadBtn.classList.toggle('active', pipeOverload);
      pipelineOverloadBtn.setAttribute('aria-pressed', String(pipeOverload));
      startPipeline();
    });
  }
  startPipeline();

  /* ------------------------------------------------------------------------
     4. Chapter 02: Stanford Tappers & Listeners Experiment (Newton, 1990)
     ------------------------------------------------------------------------ */
  const happyBirthday = [
    { h: 52, freq: 261.63, dt: 240, lyric: 'Hap-' },
    { h: 52, freq: 261.63, dt: 140, lyric: 'py' },
    { h: 66, freq: 293.66, dt: 360, lyric: 'Birth-' },
    { h: 52, freq: 261.63, dt: 360, lyric: 'day' },
    { h: 82, freq: 349.23, dt: 360, lyric: 'to' },
    { h: 74, freq: 329.63, dt: 640, lyric: 'you' },
    { h: 52, freq: 261.63, dt: 240, lyric: 'Hap-' },
    { h: 52, freq: 261.63, dt: 140, lyric: 'py' },
    { h: 66, freq: 293.66, dt: 360, lyric: 'Birth-' },
    { h: 52, freq: 261.63, dt: 360, lyric: 'day' },
    { h: 94, freq: 392.00, dt: 360, lyric: 'to' },
    { h: 82, freq: 349.23, dt: 580, lyric: 'you' }
  ];

  const tapperBarsEl = document.getElementById('tapper-bars');
  const tapModeBtns = document.querySelectorAll('[data-tap-mode]');
  const tapAudioBtn = document.getElementById('tap-audio-btn');
  const tapPerspectiveLabel = document.getElementById('tap-perspective-label');
  const tapSongHint = document.getElementById('tap-song-hint');
  const tapChoices = document.querySelectorAll('#tap-quiz-choices .quiz-choice');
  const tapFeedback = document.getElementById('tap-quiz-feedback');

  let tapMode = 'listener';
  let tapQuizSolved = false;
  let audioCtx = null;
  let audioPlaying = false;

  if (tapperBarsEl) {
    tapperBarsEl.innerHTML = happyBirthday.map((n, i) => `
      <div class="tap-beat" data-beat-idx="${i}">
        <div class="tap-bar"></div>
        <span class="tap-lyric">${n.lyric}</span>
      </div>
    `).join('');
  }

  function setTapMode(mode) {
    tapMode = mode;
    tapModeBtns.forEach(btn => {
      const active = btn.dataset.tapMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    const beats = document.querySelectorAll('.tap-beat');
    beats.forEach((beat, i) => {
      const bar = beat.querySelector('.tap-bar');
      if (mode === 'tapper') {
        beat.classList.add('melody');
        bar.style.height = `${happyBirthday[i].h}%`;
      } else {
        beat.classList.remove('melody');
        bar.style.height = '12px';
      }
    });
    if (tapPerspectiveLabel) {
      tapPerspectiveLabel.textContent = mode === 'tapper'
        ? "Tapper's mind · Rich melody, harmony & lyrics"
        : 'Listener view · Sparse flat rhythm only';
    }
    if (tapSongHint) {
      tapSongHint.textContent = mode === 'tapper' || tapQuizSolved
        ? 'Melody revealed: “Happy Birthday”'
        : 'Hidden melody (try guessing below)';
    }
  }

  tapModeBtns.forEach(btn => btn.addEventListener('click', () => setTapMode(btn.dataset.tapMode)));

  function playNote(freq, isMelody, durationMs) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = isMelody ? 'triangle' : 'square';
    osc.frequency.setValueAtTime(isMelody ? freq : 190, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isMelody ? 0.14 : 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isMelody ? Math.min(0.45, durationMs / 1000) : 0.06));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + (isMelody ? 0.5 : 0.08));
  }

  if (tapAudioBtn) {
    tapAudioBtn.addEventListener('click', () => {
      if (audioPlaying) return;
      try {
        const AudioContextCls = window.AudioContext || window.webkitAudioContext;
        if (AudioContextCls && !audioCtx) audioCtx = new AudioContextCls();
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      } catch (e) { /* visual fallback only */ }

      audioPlaying = true;
      tapAudioBtn.textContent = 'Playing…';
      let elapsed = 0;
      const beats = document.querySelectorAll('.tap-beat');
      happyBirthday.forEach((n, i) => {
        setTimeout(() => {
          beats.forEach(b => b.classList.remove('active'));
          if (beats[i]) beats[i].classList.add('active');
          playNote(n.freq, tapMode === 'tapper', n.dt);
        }, elapsed);
        elapsed += n.dt;
      });
      setTimeout(() => {
        beats.forEach(b => b.classList.remove('active'));
        audioPlaying = false;
        tapAudioBtn.textContent = 'Play Rhythm Audio';
      }, elapsed + 220);
    });
  }

  let stanfordAnimated = false;
  function animateStanfordBars() {
    if (stanfordAnimated) return;
    stanfordAnimated = true;
    const pred = document.getElementById('stanford-pred-bar');
    const real = document.getElementById('stanford-real-bar');
    if (pred) pred.style.width = '50%';
    if (real) real.style.width = '3.2%'; // visually legible representation of 2.5%
  }

  tapChoices.forEach(btn => {
    btn.addEventListener('click', () => {
      tapQuizSolved = true;
      tapChoices.forEach(c => c.classList.remove('correct', 'wrong'));
      if (btn.dataset.answer === 'correct') {
        btn.classList.add('correct');
        tapFeedback.innerHTML = '<span style="color:var(--accent-forest);">Correct—it was <em>Happy Birthday</em>. Now toggle to <strong>Inside the Tapper’s Mind</strong> to feel why the speaker thought it was obvious.</span>';
      } else {
        btn.classList.add('wrong');
        tapFeedback.innerHTML = '<span style="color:var(--accent-terracotta);">Hard, right? That was <em>Happy Birthday</em>—just like the 97.5% of listeners in Elizabeth Newton’s study who couldn’t hear the melody.</span>';
      }
      if (tapSongHint) tapSongHint.textContent = 'Melody revealed: “Happy Birthday”';
      animateStanfordBars();
    });
  });

  /* ------------------------------------------------------------------------
     5. Chapter 03: Three Traps Tabs, Oppenheimer Slider & Context Bridge
     ------------------------------------------------------------------------ */
  const trapTabs = document.querySelectorAll('.trap-tab');
  const trapPanels = document.querySelectorAll('.trap-panel');

  trapTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.trap;
      trapTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      trapPanels.forEach(p => p.classList.toggle('active', p.id === `panel-${target}`));
    });
  });

  // Oppenheimer (2006) Slider Data
  const oppTiers = [
    {
      label: 'Tier 1 of 5 · Classic Clarity',
      sentence: '“Our onboarding loses half of new users on step two.”',
      verdict: 'Effortless mental image. The listener focuses 100% on solving the problem instead of decoding your vocabulary.',
      fluency: 96, intel: 92, color: '#1C3F35'
    },
    {
      label: 'Tier 2 of 5 · Crisp Business Prose',
      sentence: '“We experience roughly 50% user drop-off during the second onboarding step.”',
      verdict: 'Still clear and professional—slightly more abstract, but working-memory cost remains low.',
      fluency: 82, intel: 83, color: '#1C3F35'
    },
    {
      label: 'Tier 3 of 5 · Corporate Inflation',
      sentence: '“Our customer activation funnel exhibits significant attrition within phase two of integration.”',
      verdict: 'Fuzzy nouns replace people and actions. Listeners spend extra energy translating jargon back into reality.',
      fluency: 61, intel: 66, color: '#B57C2A'
    },
    {
      label: 'Tier 4 of 5 · Over-Engineered Jargon',
      sentence: '“Suboptimal retention dynamics manifest acutely during the secondary phase of user assimilation.”',
      verdict: 'Processing fluency collapses. Readers subconsciously doubt whether the speaker actually understands the core issue.',
      fluency: 39, intel: 51, color: '#B57C2A'
    },
    {
      label: 'Tier 5 of 5 · Erudite Vernacular',
      sentence: '“The longitudinal assimilation trajectory exhibits precipitous attrition at the secondary paradigm juncture.”',
      verdict: 'Oppenheimer (2006) proved this exact substitution makes authors sound measurably less intelligent—not smarter.',
      fluency: 21, intel: 38, color: '#A94438'
    }
  ];

  const oppSlider = document.getElementById('oppenheimer-slider');
  if (oppSlider) {
    oppSlider.addEventListener('input', () => {
      const t = oppTiers[parseInt(oppSlider.value, 10) - 1];
      document.getElementById('opp-tier-label').textContent = t.label;
      document.getElementById('opp-tier-label').style.color = t.color;
      document.getElementById('opp-sentence').textContent = t.sentence;
      document.getElementById('opp-verdict').textContent = t.verdict;
      document.getElementById('opp-fluency-val').textContent = `${t.fluency}%`;
      document.getElementById('opp-fluency-val').style.color = t.color;
      document.getElementById('opp-fluency-bar').style.width = `${t.fluency}%`;
      document.getElementById('opp-fluency-bar').style.background = t.color;
      document.getElementById('opp-intel-val').textContent = `${t.intel}%`;
      document.getElementById('opp-intel-val').style.color = t.color;
      document.getElementById('opp-intel-bar').style.width = `${t.intel}%`;
      document.getElementById('opp-intel-bar').style.background = t.color;
    });
  }

  // Context Bridges Toggle
  const toggleContextBtn = document.getElementById('toggle-context-btn');
  const contextPassage = document.getElementById('context-passage');
  const contextCaption = document.getElementById('context-caption');
  if (toggleContextBtn && contextPassage) {
    toggleContextBtn.addEventListener('click', () => {
      const revealed = contextPassage.classList.toggle('revealed');
      toggleContextBtn.textContent = revealed ? 'Hide Context Bridges' : 'Reveal Context Bridges';
      contextCaption.innerHTML = revealed
        ? 'Highlighted in <span style="color:var(--accent-forest);font-weight:600;">Oxford green</span> are explicit bridges that invite the listener directly into your web.'
        : 'Highlighted in <span style="color:var(--accent-terracotta);font-weight:600;">terracotta</span> are invisible assumptions—feelings referencing scenes the listener has never seen. Toggle above to insert the missing bridges.';
    });
  }

  /* ------------------------------------------------------------------------
     6. Chapter 04: Five Frameworks Micro-Labs
     ------------------------------------------------------------------------ */

  // 01. Minto Pyramid
  const mintoData = {
    update: {
      a: 'Approve the 2-week onboarding rewrite',
      b: 'Step 2 drop-off · Low eng cost · +18% activation',
      c: '14,200 cohort sessions · 6 user interviews · Q2 benchmark'
    },
    delay: {
      a: 'Move beta launch from May 10 to May 24',
      b: 'Payment webhook flaw · Zero risk to Q3 launch',
      c: '3 QA failure logs · Vendor SLA ticket · Mitigation plan'
    },
    pitch: {
      a: 'Focus 80% of H2 budget on mid-market teams',
      b: '2.4× higher retention · Shorter sales cycle',
      c: '24-month cohort curve · Win/loss notes · Pipeline model'
    }
  };
  let mintoScen = 'update';
  let mintoOrder = 'top';

  function updateMinto() {
    const d = mintoData[mintoScen];
    const tA = document.getElementById('minto-tier-a');
    const tB = document.getElementById('minto-tier-b');
    const tC = document.getElementById('minto-tier-c');
    document.getElementById('minto-text-a').textContent = d.a;
    document.getElementById('minto-text-b').textContent = d.b;
    document.getElementById('minto-text-c').textContent = d.c;

    if (mintoOrder === 'top') {
      tA.setAttribute('transform', 'translate(0, 0)');
      tB.setAttribute('transform', 'translate(0, 0)');
      tC.setAttribute('transform', 'translate(0, 0)');
      document.getElementById('minto-label-a').textContent = 'LEAD CLAIM (FIRST)';
      document.getElementById('minto-label-b').textContent = 'KEY REASONS (SECOND)';
      document.getElementById('minto-label-c').textContent = 'RAW EVIDENCE (ON DEMAND)';
      document.getElementById('minto-caption').innerHTML = '<strong>Minto order:</strong> The audience grasps your recommendation in the first 3 seconds and evaluates every supporting fact through that lens.';
    } else {
      tA.setAttribute('transform', 'translate(0, 132)');
      tB.setAttribute('transform', 'translate(0, 0)');
      tC.setAttribute('transform', 'translate(0, -132)');
      document.getElementById('minto-label-a').textContent = 'LEAD CLAIM (BURIED LAST)';
      document.getElementById('minto-label-b').textContent = 'KEY REASONS (SECOND)';
      document.getElementById('minto-label-c').textContent = 'RAW EVIDENCE (FIRST — WAIT FOR IT)';
      document.getElementById('minto-caption').innerHTML = '<strong style="color:var(--accent-terracotta);">Bottom-up suspense:</strong> Listeners drown in raw metrics before knowing why any of it matters.';
    }
  }

  document.querySelectorAll('[data-minto-scen]').forEach(btn => {
    btn.addEventListener('click', () => {
      mintoScen = btn.dataset.mintoScen;
      document.querySelectorAll('[data-minto-scen]').forEach(b => b.classList.toggle('active', b === btn));
      updateMinto();
    });
  });

  document.querySelectorAll('[data-minto-order]').forEach(btn => {
    btn.addEventListener('click', () => {
      mintoOrder = btn.dataset.mintoOrder;
      document.querySelectorAll('[data-minto-order]').forEach(b => b.classList.toggle('active', b === btn));
      updateMinto();
    });
  });

  // 02. Didion One-Sentence Distiller
  const distillPresets = [
    {
      messy: "I saw this film and there's a lot going on with the main character's dad and expectations and the ending made me emotional because of my own family stuff, honestly it's hard to explain.",
      sample: "It's about a man chasing his father's approval—and the ending reminded me of my own dad."
    },
    {
      messy: "We've been debating enterprise vs SMB for months and the sales team wants bigger logos while product says onboarding breaks and honestly both sides have points so maybe we pause new features and fix things.",
      sample: "Pause new enterprise features this quarter so we can double retention among mid-market teams."
    },
    {
      messy: "I finished reading this psychology book about habits and cues and dopamine and friction and the author uses lots of stories, basically the point is you don't really rely on willpower as much as design.",
      sample: "Lasting habits come less from willpower and more from reshaping the environment around you."
    }
  ];

  const distillMessyEl = document.getElementById('distill-messy');
  const distillInput = document.getElementById('distiller-input');
  const distillCount = document.getElementById('distill-word-count');
  const distillBadge = document.getElementById('distill-clarity-badge');
  const distillFeedback = document.getElementById('distill-feedback');
  const hedgeRegex = /\b(basically|literally|honestly|kind of|sort of|really|actually|maybe|stuff|things|just)\b/gi;

  function evaluateDistiller() {
    const text = (distillInput?.value || '').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const hedges = text.match(hedgeRegex) || [];
    distillCount.textContent = `${words} / 22 words ideal`;

    if (!words) {
      distillBadge.textContent = 'Ready to test';
      distillBadge.style.color = 'var(--ink-muted)';
      distillFeedback.textContent = 'Type one sentence capturing the single claim you want the listener to remember.';
      return;
    }

    if (words <= 22 && hedges.length === 0) {
      distillBadge.textContent = 'Sharp & route-ready';
      distillBadge.style.color = 'var(--accent-forest)';
      distillFeedback.innerHTML = '<strong>Strong distillation.</strong> Crisp length and zero filler hedges. Use this line as your opening sentence.';
    } else if (hedges.length > 0) {
      distillBadge.textContent = 'Hedge words detected';
      distillBadge.style.color = 'var(--accent-brass)';
      distillFeedback.innerHTML = `Tighten by cutting soft hedges: <strong>${[...new Set(hedges.map(h => h.toLowerCase()))].join(', ')}</strong>.`;
    } else {
      distillBadge.textContent = 'Too wide — trim it';
      distillBadge.style.color = 'var(--accent-terracotta)';
      distillFeedback.textContent = `At ${words} words, listeners start juggling sub-clauses. Cut ${words - 22} words to reveal the core claim.`;
    }
  }

  document.querySelectorAll('[data-distill-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = distillPresets[parseInt(btn.dataset.distillPreset, 10)];
      document.querySelectorAll('[data-distill-preset]').forEach(b => b.classList.toggle('active', b === btn));
      distillMessyEl.textContent = p.messy;
      distillInput.value = p.sample;
      evaluateDistiller();
    });
  });

  if (distillInput) {
    distillInput.value = distillPresets[0].sample;
    distillInput.addEventListener('input', evaluateDistiller);
    evaluateDistiller();
  }

  // 03. Listener Map Comparator
  const mapBtns = document.querySelectorAll('[data-map-mode]');
  const mapUnmappedPath = document.getElementById('map-path-unmapped');
  const mapMappedPath = document.getElementById('map-path-mapped');
  const mapLoadReadout = document.getElementById('map-load-readout');
  const mapScript = document.getElementById('map-script');

  mapBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mapped = btn.dataset.mapMode === 'mapped';
      mapBtns.forEach(b => b.classList.toggle('active', b === btn));
      if (mapUnmappedPath) mapUnmappedPath.style.opacity = mapped ? '0.12' : '1';
      if (mapMappedPath) mapMappedPath.style.opacity = mapped ? '1' : '0';
      if (mapLoadReadout) {
        mapLoadReadout.textContent = mapped ? 'Listener Load: 34% (Low)' : 'Listener Load: 88% (High)';
        mapLoadReadout.style.color = mapped ? 'var(--accent-forest)' : 'var(--accent-terracotta)';
      }
      if (mapScript) {
        mapScript.innerHTML = mapped
          ? '“<strong>Two moments got me.</strong> <em>First</em>, the diner silence where neither admits pride. <em>Second</em>, the ending when he finds every letter saved in a drawer—which hit close to home.”'
          : '“There’s a scene in the middle, and also earlier when they argue, plus the music right at the end when he walks out—oh, I forgot the diner conversation too.”';
      }
    });
  });

  // 04. Rubber Duck 60-Second Self-Explanation Studio
  const duckPrompts = [
    "“Explain your current project's biggest risk in plain English—without using a single industry acronym.”",
    "“Explain why one book, film, or conversation changed how you see people—in two clear moments.”",
    "“Explain how inflation, DNS, or compound interest works as if speaking to a curious twelve-year-old.”"
  ];
  const duckRing = document.getElementById('duck-ring-progress');
  const duckSecEl = document.getElementById('duck-sec');
  const duckStartBtn = document.getElementById('duck-start-btn');
  const duckResetBtn = document.getElementById('duck-reset-btn');
  const duckStumbleBtn = document.getElementById('duck-stumble-btn');
  const duckStumbleCountEl = document.getElementById('duck-stumble-count');
  const duckLog = document.getElementById('duck-log');
  const duckPromptText = document.getElementById('duck-prompt-text');

  const CIRC = 2 * Math.PI * 52; // 326.73
  let duckRemaining = 60;
  let duckTimerId = null;
  let duckRunning = false;
  let stumbles = 0;

  function updateDuckUI() {
    if (duckSecEl) duckSecEl.textContent = String(duckRemaining);
    if (duckRing) {
      const offset = CIRC * (1 - duckRemaining / 60);
      duckRing.style.strokeDashoffset = String(offset);
      duckRing.style.stroke = duckRemaining <= 10 ? '#B57C2A' : '#1C3F35';
    }
  }

  document.querySelectorAll('[data-duck-prompt]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-duck-prompt]').forEach(b => b.classList.toggle('active', b === btn));
      duckPromptText.textContent = duckPrompts[parseInt(btn.dataset.duckPrompt, 10)];
    });
  });

  if (duckStartBtn) {
    duckStartBtn.addEventListener('click', () => {
      if (duckRunning) {
        clearInterval(duckTimerId);
        duckRunning = false;
        duckStartBtn.textContent = 'Resume Drill';
        return;
      }
      if (duckRemaining <= 0) duckRemaining = 60;
      duckRunning = true;
      duckStartBtn.textContent = 'Pause Drill';
      duckTimerId = setInterval(() => {
        duckRemaining--;
        updateDuckUI();
        if (duckRemaining <= 0) {
          clearInterval(duckTimerId);
          duckRunning = false;
          duckStartBtn.textContent = 'Run Again';
        }
      }, 1000);
    });
  }

  if (duckResetBtn) {
    duckResetBtn.addEventListener('click', () => {
      clearInterval(duckTimerId);
      duckRunning = false;
      duckRemaining = 60;
      stumbles = 0;
      if (duckStartBtn) duckStartBtn.textContent = 'Start 60s Drill';
      if (duckStumbleCountEl) duckStumbleCountEl.textContent = '0';
      if (duckLog) duckLog.innerHTML = '';
      updateDuckUI();
    });
  }

  if (duckStumbleBtn) {
    duckStumbleBtn.addEventListener('click', () => {
      stumbles++;
      if (duckStumbleCountEl) duckStumbleCountEl.textContent = String(stumbles);
      const sec = 60 - duckRemaining;
      const tag = document.createElement('span');
      tag.className = 'stumble-tag';
      tag.textContent = `Gap @ ${sec}s`;
      duckLog.appendChild(tag);
    });
  }

  // 05. Warehouse to Shelf Active Vocabulary Trainer
  const shelfWords = [
    {
      word: 'Bottleneck',
      def: 'The single narrow point holding back the entire system or flow.',
      weak: '“There are a few slow spots making everything take way longer than usual.”',
      strong: '“Design review is our real bottleneck—every sprint stalls there for four days.”'
    },
    {
      word: 'Cadence',
      def: 'The deliberate rhythm and predictability of recurring action or communication.',
      weak: '“We should try to meet more consistently and update everyone regularly.”',
      strong: '“Let’s shift executive updates to a crisp Friday cadence.”'
    },
    {
      word: 'Tradeoff',
      def: 'An intentional sacrifice made to gain a higher-priority advantage.',
      weak: '“Both choices have pros and cons and we might lose a few things either way.”',
      strong: '“Here is the tradeoff: faster launch today, or deeper customization in Q4.”'
    },
    {
      word: 'Premise',
      def: 'The foundational assumption on which an argument or decision rests.',
      weak: '“The main thing we were assuming when we started thinking about this…”',
      strong: '“Before debating tactics, let’s test our shared premise.”'
    },
    {
      word: 'Distill',
      def: 'To strip away noise until only the essential truth remains.',
      weak: '“Let me try to shorten this down and leave out the unnecessary parts.”',
      strong: '“Let me distill twelve pages of feedback into three decisions.”'
    },
    {
      word: 'Inflection',
      def: 'A turning point where the direction or pace of events fundamentally changes.',
      weak: '“That was around the time things really started to change direction.”',
      strong: '“Q3 marked our inflection point from early adopters to mainstream teams.”'
    }
  ];

  const wordGrid = document.getElementById('word-grid');
  const promotedSet = new Set();

  if (wordGrid) {
    wordGrid.innerHTML = shelfWords.map((item, i) => `
      <button class="word-chip" data-word-idx="${i}" id="word-chip-${i}">
        <span class="word-chip-title">${item.word}</span>
        <span class="word-chip-state">In Warehouse</span>
      </button>
    `).join('');

    wordGrid.querySelectorAll('.word-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.wordIdx, 10);
        const item = shelfWords[idx];
        promotedSet.add(idx);
        btn.classList.add('promoted');
        btn.querySelector('.word-chip-state').textContent = 'On Your Shelf ✓';

        document.getElementById('wd-title').textContent = item.word;
        document.getElementById('wd-def').textContent = item.def;
        document.getElementById('wd-weak').textContent = item.weak;
        document.getElementById('wd-strong').textContent = item.strong;
        document.getElementById('wd-pair').style.display = 'grid';

        const count = promotedSet.size;
        document.getElementById('shelf-progress-label').textContent = `${count} / ${shelfWords.length} Promoted`;
        document.getElementById('shelf-prop-active').style.width = `${18 + count * 11}%`;
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Chapter 05: Executive Self-Diagnostic & 7-Day Protocol
     ------------------------------------------------------------------------ */
  const diagQuestions = [
    {
      q: 'Someone unexpectedly asks in a meeting: “What do you think of this proposal?” What happens first?',
      options: [
        { trap: 'trap1', title: 'I start talking to discover my answer.', desc: 'My point usually arrives halfway through—after two detours.' },
        { trap: 'trap2', title: 'I reach for more impressive, formal phrasing.', desc: 'I suddenly swap simple words for polished corporate terminology.' },
        { trap: 'trap3', title: 'I jump straight into my strongest reaction.', desc: 'I forget they haven’t read the background notes I spent an hour on.' }
      ]
    },
    {
      q: 'After you finish explaining a nuanced idea, the listener nods politely—but looks slightly lost. Why?',
      options: [
        { trap: 'trap1', title: 'My conclusion was buried at the very end.', desc: 'They had to guess where I was going for 45 seconds.' },
        { trap: 'trap2', title: 'My sentences got dense and abstract.', desc: 'I wrapped a concrete point inside too many syllables.' },
        { trap: 'trap3', title: 'I skipped the connecting story.', desc: 'It made complete sense in my head—so I left out half the bridge.' }
      ]
    },
    {
      q: 'When you reread an important email you sent, what do you most often edit out?',
      options: [
        { trap: 'trap1', title: 'The warm-up paragraph before the real ask.', desc: 'I delete three lines of backstory and move sentence four to the top.' },
        { trap: 'trap2', title: 'Inflated adjectives and buzzwords.', desc: 'I swap words like “utilize” and “facilitate” for plain verbs.' },
        { trap: 'trap3', title: 'Pronouns and references with no context.', desc: 'I realize a reader won’t know which project or meeting I meant.' }
      ]
    }
  ];

  const trapProtocols = {
    trap1: {
      name: 'Trap 01 · Starting Before You Know Your Point',
      summary: 'Your mind races ahead of your mouth, pushing you into public discovery mode. Build a 3-second pause before every answer so your destination comes first.',
      days: [
        ['Day 1–2', 'The One-Sentence Rule', 'Before two key meetings, write your opening claim in ≤ 22 words (Didion drill).'],
        ['Day 3–4', 'Minto First Sentence', 'Deliver your recommendation first; offer supporting evidence only after pausing.'],
        ['Day 5–6', 'Cut the Warm-Up', 'Delete the first paragraph of three draft emails before hitting send.'],
        ['Day 7', 'Live Audit', 'Record a 60-second voice memo answering a tough question—check when your claim appears.']
      ]
    },
    trap2: {
      name: 'Trap 02 · Trying to Sound Smart',
      summary: 'Under pressure you armor your ideas in heavy, abstract vocabulary—accidentally triggering Oppenheimer’s fluency penalty. Trade syllables for clarity.',
      days: [
        ['Day 1–2', 'Plain-Verb Swap', 'Replace five nominalizations (“make an assessment”) with crisp verbs (“assess”).'],
        ['Day 3–4', '12-Year-Old Duck Drill', 'Explain one work concept aloud using zero acronyms or buzzwords.'],
        ['Day 5–6', 'Shelf Promotion', 'Promote 2 concrete precision words (e.g., Bottleneck, Tradeoff) into real meetings.'],
        ['Day 7', 'Oppenheimer Edit', 'Rewrite one slide or memo at Tier 1 plain clarity and measure reader reaction.']
      ]
    },
    trap3: {
      name: 'Trap 03 · Assuming They Can See Your Web',
      summary: 'Newton’s Curse of Knowledge hits you hardest: because your mental symphony feels vivid, you forget listeners hear only isolated taps. Build explicit bridges.',
      days: [
        ['Day 1–2', 'Name the Shape', 'Open complex explanations with a count: “Two things matter here. First… Second…”'],
        ['Day 3–4', 'Zero “You Have to See It”', 'Catch any vague reaction phrase and insert one concrete scene or example instead.'],
        ['Day 5–6', 'Rubber Duck Gap Hunt', 'Run the 60s timer aloud and flag every spot where you say “basically” or “you know.”'],
        ['Day 7', 'Listener Mirror', 'Ask one trusted peer after a pitch: “In one sentence, what did you hear?”']
      ]
    }
  };

  let diagStep = 0;
  let diagScores = { trap1: 0, trap2: 0, trap3: 0 };
  const diagStage = document.getElementById('diag-stage');

  function updateDiagDots() {
    [0, 1, 2].forEach(i => {
      const dot = document.getElementById(`diag-dot-${i}`);
      if (!dot) return;
      dot.className = 'diag-dot';
      if (i < diagStep) dot.classList.add('done');
      else if (i === diagStep) dot.classList.add('current');
    });
  }

  function renderDiagnostic() {
    if (!diagStage) return;
    updateDiagDots();
    if (diagStep < diagQuestions.length) {
      const curr = diagQuestions[diagStep];
      diagStage.innerHTML = `
        <div class="mono-label" style="color:var(--accent-brass);margin-bottom:8px;">Scenario ${diagStep + 1} of ${diagQuestions.length}</div>
        <h3 class="diag-question">${curr.q}</h3>
        <div class="diag-options">
          ${curr.options.map((opt, idx) => `
            <button class="diag-option" data-diag-trap="${opt.trap}" id="diag-opt-${idx}">
              <strong>${opt.title}</strong>
              <span>${opt.desc}</span>
            </button>
          `).join('')}
        </div>
      `;
      diagStage.querySelectorAll('.diag-option').forEach(btn => {
        btn.addEventListener('click', () => {
          diagScores[btn.dataset.diagTrap]++;
          diagStep++;
          renderDiagnostic();
        });
      });
    } else {
      const winner = Object.entries(diagScores).sort((a, b) => b[1] - a[1])[0][0];
      const res = trapProtocols[winner];
      diagStage.innerHTML = `
        <div class="mono-label" style="color:var(--accent-forest);margin-bottom:8px;">Your Dominant Pattern</div>
        <h3 class="diag-question">${res.name}</h3>
        <p style="color:var(--ink-secondary);max-width:650px;font-size:15.5px;">${res.summary}</p>
        <div class="protocol-grid">
          ${res.days.map(([day, title, body]) => `
            <div class="protocol-day">
              <span class="mono-label">${day}</span>
              <strong>${title}</strong>
              <p>${body}</p>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:26px;display:flex;flex-wrap:wrap;gap:12px;">
          <button class="btn btn-primary" id="diag-retake-btn">Retake Diagnostic</button>
          <a href="#frameworks" class="btn btn-secondary">Practice the 5 Frameworks</a>
        </div>
      `;
      document.getElementById('diag-retake-btn')?.addEventListener('click', () => {
        diagStep = 0;
        diagScores = { trap1: 0, trap2: 0, trap3: 0 };
        renderDiagnostic();
      });
    }
  }
  renderDiagnostic();

  /* ------------------------------------------------------------------------
     8. Chapter 06: Filterable 13-Citation Research Index
     ------------------------------------------------------------------------ */
  const researchData = [
    { cat: 'mind',  tag: 'Speech & Mind',   year: '2014', title: 'Steven Pinker', src: 'The Sense of Style', insight: 'Models communication as encoding a simultaneous web of thoughts into a linear string of words via a syntactic tree.' },
    { cat: 'mind',  tag: 'Speech & Mind',   year: '1989', title: 'Willem Levelt', src: 'Speaking: From Intention to Articulation', insight: 'Documents fluent speech running at 2–3 words per second while coordinating meaning, grammar, and sound concurrently.' },
    { cat: 'mind',  tag: 'Speech & Mind',   year: '2016', title: 'Marc Brysbaert et al.', src: 'Frontiers in Psychology — “How Many Words Do We Know?”', insight: 'Estimates the average twenty-year-old native speaker recognizes roughly 42,000 lemmas—far more than they actively deploy.' },
    { cat: 'mind',  tag: 'Speech & Mind',   year: '1966', title: 'Roger Brown & David McNeill', src: 'Harvard University — Tip-of-the-Tongue', insight: 'Shows speakers often retain meaning, first letter, and syllable structure even when the phonological link stalls.' },
    { cat: 'mind',  tag: 'Speech & Mind',   year: '1991', title: 'Deborah Burke et al.', src: 'Journal of Memory and Language', insight: 'Finds tip-of-the-tongue failures disproportionately strike infrequent or recently unused vocabulary.' },
    { cat: 'traps', tag: 'Traps & Biases',  year: '1990', title: 'Elizabeth Newton', src: 'Stanford University — Tappers & Listeners', insight: 'Exposes the curse of knowledge: tappers predicted 50% accuracy, while listeners guessed only 3 of 120 songs (2.5%).' },
    { cat: 'traps', tag: 'Traps & Biases',  year: '2002', title: 'Herbert Clark & Jean Fox Tree', src: 'Cognition — “Using uh and um in spontaneous speaking”', insight: 'Reframes “uh” and “um” as communicative signals indicating brief versus extended speech-planning delays.' },
    { cat: 'traps', tag: 'Traps & Biases',  year: '2006', title: 'Daniel Oppenheimer', src: 'Applied Cognitive Psychology (Ig Nobel Prize)', insight: 'Demonstrates that needless complexity (“erudite vernacular”) lowers processing fluency and perceived author intelligence.' },
    { cat: 'craft', tag: 'Clear Frameworks',year: '1987', title: 'Barbara Minto', src: 'The Minto Pyramid Principle', insight: 'Advocates leading with the governing conclusion first, then supporting it with grouped reasons and evidence.' },
    { cat: 'craft', tag: 'Clear Frameworks',year: '1999', title: 'Andrew Hunt & David Thomas', src: 'The Pragmatic Programmer', insight: 'Popularizes rubber duck debugging—explaining logic line by line aloud to surface hidden assumptions.' },
    { cat: 'craft', tag: 'Clear Frameworks',year: '1994', title: 'Michelene Chi et al.', src: 'Cognitive Science — Self-Explanation Effect', insight: 'Proves explaining concepts to oneself aloud yields deeper comprehension and exposes missing mental links.' },
    { cat: 'craft', tag: 'Clear Frameworks',year: '1976', title: 'Joan Didion', src: '“Why I Write”', insight: 'Captures writing as an instrument for discovering what one actually thinks before presenting it to others.' },
    { cat: 'craft', tag: 'Clear Frameworks',year: '1921', title: 'Ludwig Wittgenstein', src: 'Tractatus Logico-Philosophicus', insight: 'Closes with the enduring axiom: “The limits of my language mean the limits of my world.”' }
  ];

  const researchGrid = document.getElementById('research-grid');
  if (researchGrid) {
    researchGrid.innerHTML = researchData.map(r => `
      <article class="research-item" data-res-cat="${r.cat}">
        <div class="research-meta">
          <span class="research-tag">${r.tag}</span>
          <span class="mono-label tabular">${r.year}</span>
        </div>
        <h4>${r.title}</h4>
        <div class="research-source">${r.src}</div>
        <p>${r.insight}</p>
      </article>
    `).join('');

    document.querySelectorAll('[data-res-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.resFilter;
        document.querySelectorAll('[data-res-filter]').forEach(b => b.classList.toggle('active', b === btn));
        researchGrid.querySelectorAll('.research-item').forEach(card => {
          card.classList.toggle('hidden', f !== 'all' && card.dataset.resCat !== f);
        });
      });
    });
  }
});
