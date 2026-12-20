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
     1B. Hero Question Hook, Personalized Diagnosis, Lab Badges & Path Dock
     ------------------------------------------------------------------------ */
  const HOOK_STORAGE_KEY = 'verba_hook_state_v1';
  const HOOK_STRUGGLES = {
    work: [
      {
        id: 'w-ramble',
        ctxLabel: 'Work',
        text: '“I start answering in a meeting before I know my main point.”',
        tag: 'Buries the lead',
        stat: '1st 9 words set the frame',
        why: 'When you speak in discovery mode, your listener has to filter your draft live while holding five open loops.',
        targetId: '#fw-minto',
        labTitle: 'Lead With Your Point (Minto Pyramid)',
        labHint: 'Flip an update from bottom-up ramble to conclusion-first'
      },
      {
        id: 'w-spot',
        ctxLabel: 'Work',
        text: '“I blank or stall when a leader puts me on the spot.”',
        tag: 'Bandwidth overload',
        stat: '2–3 words/sec live limit',
        why: 'Meaning, grammar, and word sounds fight for the same narrow channel under pressure—triggering “uh/um” buffering.',
        targetId: '#levelt-pipeline',
        labTitle: 'Real-Time Speech Pipeline Lab',
        labHint: 'Watch why unrouted ideas trigger stalls & delay pings'
      },
      {
        id: 'w-smart',
        ctxLabel: 'Work',
        text: '“I shift into stiff buzzwords or dense phrasing to sound credible.”',
        tag: 'Complexity backfire',
        stat: '2006 Oppenheimer penalty',
        why: 'Big abstractions lower processing fluency—making listeners subconsciously rate you as less clear and less smart.',
        targetId: '#traps-studio',
        targetTab: 'trap2',
        labTitle: 'Trap 02 · Erudite Vernacular Slider',
        labHint: 'Drag complexity from 1 to 5 and watch perceived IQ drop'
      },
      {
        id: 'w-obvious',
        ctxLabel: 'Work',
        text: '“I explain a project I know cold, yet teammates still miss the point.”',
        tag: 'Curse of knowledge',
        stat: '2.5% listener guess rate',
        why: 'Once you know the full context, it feels impossible to un-know it—so you skip the exact setup others need.',
        targetId: '#tapper-simulator',
        labTitle: 'Stanford Tapper vs. Listener Lab',
        labHint: 'Hear why your “symphony” sounds like flat taps to them'
      },
      {
        id: 'w-word',
        ctxLabel: 'Work',
        text: '“The exact sharp word vanishes until two hours after the call.”',
        tag: 'Passive vs. active',
        stat: '42,000 passive words',
        why: 'Most words you know sit in a dim back warehouse, not on the front shelf ready for 2–3 words/sec conversation.',
        targetId: '#fw-shelf',
        labTitle: 'Warehouse to Shelf Trainer',
        labHint: 'Promote 6 crisp precision words to instant reach'
      },
      {
        id: 'w-email',
        ctxLabel: 'Work',
        text: '“My pitches or emails feel bloated—I take 3 paragraphs to say 1 thing.”',
        tag: 'Uncompressed web',
        stat: '22-word claim target',
        why: 'Without distilling your core claim first, every supporting caveat competes equally for the reader’s attention.',
        targetId: '#fw-didion',
        labTitle: 'One-Sentence Distiller (Didion)',
        labHint: 'Trim a messy draft into one sharp, hedge-free claim'
      }
    ],
    everyday: [
      {
        id: 'e-seeit',
        ctxLabel: 'Everyday',
        text: '“I try to describe a movie or moment and give up with ‘you had to be there.’”',
        tag: 'Missing bridges',
        stat: '20× clarity overestimation',
        why: 'Your mind holds the whole scene and emotion at once, so you leave out the connective story links aloud.',
        targetId: '#traps-studio',
        targetTab: 'trap3',
        labTitle: 'Trap 03 · Invisible Context Bridges',
        labHint: 'Toggle the missing bridges inside a fuzzy movie story'
      },
      {
        id: 'e-web',
        ctxLabel: 'Everyday',
        text: '“A feeling makes total sense inside—then collapses into messy sentences.”',
        tag: 'Web-to-string jam',
        stat: '1 word exits at a time',
        why: 'Thought is simultaneous and webbed; speech is brutally linear. The jam happens during translation, not thinking.',
        targetId: '#pinker-visualizer',
        labTitle: 'Pinker’s Web → Tree → String Lab',
        labHint: 'Watch a tangled impression compress into one clean line'
      },
      {
        id: 'e-story',
        ctxLabel: 'Everyday',
        text: '“I jump around when telling stories and lose people halfway through.”',
        tag: 'No listener map',
        stat: '88% → 34% cognitive load',
        why: 'Listeners can’t rewind your voice. Without a quick map (“Two moments got me…”), details fall off their mental shelf.',
        targetId: '#fw-map',
        labTitle: 'Give Your Listener a Map',
        labHint: 'Compare tangled vs. signposted storytelling load'
      },
      {
        id: 'e-tot',
        ctxLabel: 'Everyday',
        text: '“I freeze mid-story grasping for an ordinary word I definitely know.”',
        tag: 'Tip-of-the-tongue',
        stat: 'Brown & McNeill (1966)',
        why: 'Retrieval stalls often keep meaning, first letter, and syllables intact—just briefly severing the sound link.',
        targetId: '#levelt-pipeline',
        labTitle: 'Real-Time Speech Pipeline Lab',
        labHint: 'See how overload breaks sound retrieval & triggers “um”'
      },
      {
        id: 'e-debate',
        ctxLabel: 'Everyday',
        text: '“In debates with friends, my sharpest point only hits me in the shower.”',
        tag: 'Unrehearsed route',
        stat: 'Self-Explanation Effect',
        why: 'Ideas you’ve only thought silently haven’t built a spoken route yet—speaking them aloud exposes the gaps fast.',
        targetId: '#fw-duck',
        labTitle: '60-Second Rubber Duck Studio',
        labHint: 'Spot your exact stumble points aloud before it counts'
      },
      {
        id: 'e-vague',
        ctxLabel: 'Everyday',
        text: '“I say ‘it’s complicated’ or ‘you know what I mean’ too often.”',
        tag: 'Unfinished claim',
        stat: 'Hedges hide the core',
        why: 'Filler qualifiers signal that the central idea hasn’t been narrowed to one concrete sentence yet.',
        targetId: '#fw-didion',
        labTitle: 'One-Sentence Distiller (Didion)',
        labHint: 'Catch weak hedges and sharpen your real point'
      }
    ]
  };

  const allHookStruggles = [...HOOK_STRUGGLES.work, ...HOOK_STRUGGLES.everyday];
  const findStruggle = (id) => allHookStruggles.find(s => s.id === id);

  function loadHookState() {
    const fallback = { context: 'work', selected: [], revealed: false, completed: [], dockMinimized: false };
    try {
      const raw = localStorage.getItem(HOOK_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const validIds = new Set(allHookStruggles.map(s => s.id));
      const selected = Array.isArray(parsed.selected) ? parsed.selected.filter(id => validIds.has(id)).slice(0, 3) : [];
      const completed = Array.isArray(parsed.completed) ? parsed.completed.filter(id => validIds.has(id)) : [];
      return {
        context: parsed.context === 'everyday' ? 'everyday' : 'work',
        selected,
        revealed: Boolean(parsed.revealed && selected.length > 0),
        completed,
        dockMinimized: Boolean(parsed.dockMinimized)
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveHookState() {
    try {
      localStorage.setItem(HOOK_STORAGE_KEY, JSON.stringify(hookState));
    } catch (e) { /* ignore storage errors */ }
  }

  const hookState = loadHookState();
  const hookPicker = document.getElementById('hook-picker');
  const hookResult = document.getElementById('hook-result');
  const hookList = document.getElementById('hook-list');
  const hookCount = document.getElementById('hook-count');
  const hookRevealBtn = document.getElementById('hook-reveal-btn');
  const hookCtxBtns = document.querySelectorAll('[data-hook-context]');
  const pathDock = document.getElementById('path-dock');
  const diagHookSync = document.getElementById('diag-hook-sync');

  function getOrderedPathItems() {
    return hookState.selected.map(findStruggle).filter(Boolean);
  }

  function jumpToStruggleLab(item) {
    if (!item) return;
    if (item.targetTab) {
      const tabBtn = document.getElementById(`tab-${item.targetTab}`);
      if (tabBtn) tabBtn.click();
      const tabStrip = document.querySelector('.traps-tabs');
      if (tabStrip) {
        tabStrip.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }
    const targetEl = document.querySelector(item.targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function toggleStepCompleted(id) {
    const idx = hookState.completed.indexOf(id);
    if (idx >= 0) hookState.completed.splice(idx, 1);
    else hookState.completed.push(id);
    saveHookState();
    syncPersonalizedUI();
  }

  function renderHookPicker() {
    if (!hookList) return;
    hookCtxBtns.forEach(btn => {
      const active = btn.dataset.hookContext === hookState.context;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const items = HOOK_STRUGGLES[hookState.context] || HOOK_STRUGGLES.work;
    const atMax = hookState.selected.length >= 3;

    hookList.innerHTML = items.map(item => {
      const isSelected = hookState.selected.includes(item.id);
      const isDisabled = atMax && !isSelected;
      return `
        <button type="button" class="hook-item${isSelected ? ' selected' : ''}${isDisabled ? ' disabled' : ''}" data-struggle-id="${item.id}" aria-pressed="${isSelected}" ${isDisabled ? 'aria-disabled="true"' : ''}>
          <span class="hook-check" aria-hidden="true">${isSelected ? '&#10003;' : ''}</span>
          <span class="hook-item-copy">
            <span class="hook-item-text">${item.text}</span>
            <span class="hook-item-tag">${item.tag} · ${item.stat}</span>
          </span>
        </button>
      `;
    }).join('');

    const otherCtxCount = hookState.selected.filter(id => !items.some(i => i.id === id)).length;
    const existingNote = hookPicker?.querySelector('.hook-cross-note');
    if (existingNote) existingNote.remove();
    if (otherCtxCount > 0 && hookPicker) {
      const note = document.createElement('div');
      note.className = 'hook-cross-note';
      note.textContent = `+ ${otherCtxCount} pick${otherCtxCount > 1 ? 's' : ''} saved from the other tab (included in your 3 total).`;
      hookList.after(note);
    }

    hookList.querySelectorAll('.hook-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.struggleId;
        const pos = hookState.selected.indexOf(id);
        if (pos >= 0) {
          hookState.selected.splice(pos, 1);
        } else if (hookState.selected.length < 3) {
          hookState.selected.push(id);
        } else {
          return;
        }
        saveHookState();
        renderHookPicker();
      });
    });

    if (hookCount) hookCount.textContent = `${hookState.selected.length} / 3 selected`;
    if (hookRevealBtn) hookRevealBtn.disabled = hookState.selected.length === 0;
  }

  function renderHookResult() {
    if (!hookResult) return;
    const items = getOrderedPathItems();
    if (!items.length) return;

    const doneCount = items.filter(i => hookState.completed.includes(i.id)).length;
    const headline = items.length === 1
      ? `Your bottleneck: ${items[0].tag}`
      : items.length === 2
        ? `Two linked friction points detected`
        : `Your 3-part articulation bottleneck`;

    const primarySummary = items.length === 1
      ? items[0].why
      : `${items[0].why} Paired with <strong>${items.slice(1).map(i => i.tag.toLowerCase()).join(' &amp; ')}</strong>, your thoughts aren’t fuzzy—your routing habit is stalling mid-delivery.`;

    hookResult.innerHTML = `
      <div class="hook-result-head">
        <div>
          <div class="mono-label" style="color:var(--accent-forest);margin-bottom:4px;">Your Personal Diagnosis</div>
          <h2>${headline}</h2>
        </div>
        <button type="button" class="hook-edit-link" id="hook-edit-btn">Change picks</button>
      </div>

      <div class="hook-diagnosis-box">
        <p>${primarySummary}</p>
        <div class="hook-stat-pills">
          ${items.map(i => `<span class="hook-stat-pill">${i.stat}</span>`).join('')}
        </div>
      </div>

      <div class="hook-path-label">
        <span class="mono-label" style="color:var(--ink-primary);">Your ${items.length}-Step Lab Path</span>
        <span class="mono-label tabular" style="color:var(--accent-brass);">${doneCount} / ${items.length} done</span>
      </div>

      <div class="hook-path-list">
        ${items.map((item, idx) => {
          const isDone = hookState.completed.includes(item.id);
          return `
            <button type="button" class="hook-path-step${isDone ? ' done' : ''}" data-path-jump="${item.id}">
              <span class="hook-step-num">${isDone ? '&#10003;' : idx + 1}</span>
              <span>
                <span class="hook-step-title">${item.labTitle}</span>
                <span class="hook-step-sub">${item.labHint}</span>
              </span>
              <span class="hook-step-arrow">${isDone ? 'Revisit &rarr;' : 'Go &rarr;'}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="hook-result-footer">
        <span style="font-size:12px;color:var(--ink-muted);">Matched labs below are badged <strong>★ Picked for you</strong>.</span>
        <a href="#diagnostic" class="mono-label" style="color:var(--accent-forest);text-decoration:underline;text-underline-offset:3px;">Pressure-test in Ch. 05 &rarr;</a>
      </div>
    `;

    hookResult.querySelector('#hook-edit-btn')?.addEventListener('click', () => {
      hookState.revealed = false;
      saveHookState();
      syncPersonalizedUI();
    });

    hookResult.querySelectorAll('[data-path-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = findStruggle(btn.dataset.pathJump);
        jumpToStruggleLab(item);
      });
    });
  }

  function applyLabBadges() {
    // Clear existing injected badges & highlights
    document.querySelectorAll('.picked-badge-row').forEach(el => el.remove());
    document.querySelectorAll('.lab-picked').forEach(el => el.classList.remove('lab-picked'));
    document.querySelectorAll('.trap-tab-picked').forEach(el => el.classList.remove('trap-tab-picked'));

    if (!hookState.revealed || !hookState.selected.length) return;

    const items = getOrderedPathItems();
    const seenTargets = new Set();

    items.forEach((item, idx) => {
      const targetKey = item.targetTab ? `tab:${item.targetTab}` : item.targetId;
      if (seenTargets.has(targetKey)) return;
      seenTargets.add(targetKey);

      let badgeMount = null;
      if (item.targetTab) {
        const tabBtn = document.getElementById(`tab-${item.targetTab}`);
        if (tabBtn) tabBtn.classList.add('trap-tab-picked');
        const studio = document.querySelector(item.targetId);
        if (studio) studio.classList.add('lab-picked');
        badgeMount = document.getElementById(`panel-${item.targetTab}`);
      } else {
        badgeMount = document.querySelector(item.targetId);
        if (badgeMount) badgeMount.classList.add('lab-picked');
      }

      if (!badgeMount) return;

      const isDone = hookState.completed.includes(item.id);
      const row = document.createElement('div');
      row.className = 'picked-badge-row';
      row.innerHTML = `
        <div class="picked-badge-meta">
          <span class="picked-badge">&#9733; Picked for you · Step ${idx + 1}</span>
          <span class="picked-reason">${item.tag}: ${item.labHint}</span>
        </div>
        <button type="button" class="picked-done-btn${isDone ? ' is-done' : ''}" data-badge-done="${item.id}">
          ${isDone ? '&#10003; Completed' : 'Mark step done'}
        </button>
      `;

      row.querySelector('[data-badge-done]').addEventListener('click', () => {
        toggleStepCompleted(item.id);
      });

      badgeMount.prepend(row);
    });
  }

  function renderPathDock() {
    if (!pathDock) return;
    if (!hookState.revealed || !hookState.selected.length) {
      pathDock.hidden = true;
      return;
    }
    const items = getOrderedPathItems();
    const doneCount = items.filter(i => hookState.completed.includes(i.id)).length;
    const nextItem = items.find(i => !hookState.completed.includes(i.id)) || null;

    pathDock.hidden = false;
    pathDock.classList.toggle('minimized', hookState.dockMinimized);
    pathDock.innerHTML = `
      <div class="path-dock-info">
        <span class="path-dock-kicker">Path · ${doneCount} / ${items.length} done</span>
      </div>
      <div class="path-dock-steps">
        ${items.map((item, idx) => {
          const isDone = hookState.completed.includes(item.id);
          return `<button type="button" class="path-dock-pill${isDone ? ' done' : ''}" data-dock-jump="${item.id}" title="${item.labTitle}">${isDone ? '&#10003;' : idx + 1}</button>`;
        }).join('')}
      </div>
      ${nextItem
        ? `<button type="button" class="path-dock-next" id="path-dock-next-btn">Next lab &rarr;</button>`
        : `<a href="#diagnostic" class="path-dock-next">Check Pattern &rarr;</a>`}
      <button type="button" class="path-dock-toggle" id="path-dock-toggle" aria-label="${hookState.dockMinimized ? 'Expand path tracker' : 'Minimize path tracker'}">${hookState.dockMinimized ? '+' : '&minus;'}</button>
    `;

    pathDock.querySelectorAll('[data-dock-jump]').forEach(btn => {
      btn.addEventListener('click', () => jumpToStruggleLab(findStruggle(btn.dataset.dockJump)));
    });
    pathDock.querySelector('#path-dock-next-btn')?.addEventListener('click', () => jumpToStruggleLab(nextItem));
    pathDock.querySelector('#path-dock-toggle')?.addEventListener('click', () => {
      hookState.dockMinimized = !hookState.dockMinimized;
      saveHookState();
      renderPathDock();
    });
  }

  function renderDiagHookSync() {
    if (!diagHookSync) return;
    if (!hookState.revealed || !hookState.selected.length) {
      diagHookSync.hidden = true;
      return;
    }
    const items = getOrderedPathItems();
    diagHookSync.hidden = false;
    diagHookSync.innerHTML = `
      <span><strong>Pressure-testing your top picks:</strong> see which reflex dominates live.</span>
      <div class="diag-hook-sync-tags">
        ${items.map(i => `<span class="diag-hook-tag">${i.tag}</span>`).join('')}
      </div>
    `;
  }

  function syncPersonalizedUI() {
    if (hookPicker && hookResult) {
      hookPicker.hidden = hookState.revealed;
      hookResult.hidden = !hookState.revealed;
    }
    if (hookState.revealed) {
      renderHookResult();
    } else {
      renderHookPicker();
    }
    applyLabBadges();
    renderPathDock();
    renderDiagHookSync();
  }

  hookCtxBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      hookState.context = btn.dataset.hookContext;
      saveHookState();
      renderHookPicker();
    });
  });

  if (hookRevealBtn) {
    hookRevealBtn.addEventListener('click', () => {
      if (!hookState.selected.length) return;
      hookState.revealed = true;
      hookState.dockMinimized = false;
      saveHookState();
      syncPersonalizedUI();
    });
  }

  syncPersonalizedUI();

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

  // Trap 01 Work / Everyday Example Toggle
  const trap1Examples = {
    work: {
      badQuote: '“So I was looking at the Q3 numbers, and actually before that I talked to Maya about the onboarding flow—which reminds me, we changed the copy in June—anyway, retention dipped a bit, maybe because of seasonality or maybe step two, so I think we should… well, we might want to rethink that screen.”',
      badNote: '<strong>Listener cost:</strong> 5 open loops, buried conclusion, eroded executive presence.',
      goodQuote: '“We should redesign onboarding step two this sprint. That single screen is driving half our Q3 drop-off—confirmed by Maya’s cohort data, not seasonality. Let me walk through the two numbers that convinced me.”',
      goodNote: '<strong>Listener win:</strong> Clear claim in 9 words. Every following sentence attaches cleanly to a hook.'
    },
    everyday: {
      badQuote: '“Well, I was thinking about Saturday, and Sam texted about the cabin—plus my car’s been making that weird noise, oh and remember I had that long week—so I guess I’m not totally sure if I’m up for driving two hours right now.”',
      badNote: '<strong>Listener cost:</strong> Sounds hesitant and scattered—friends still aren’t sure if you’re coming.',
      goodQuote: '“Let’s do Sunday lunch instead of the cabin drive this weekend. I’m wiped from the week and don’t want to risk a two-hour highway trip with that car noise.”',
      goodNote: '<strong>Listener win:</strong> Warm, honest answer in the first sentence—zero guesswork.'
    }
  };

  document.querySelectorAll('[data-trap1-ctx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = trap1Examples[btn.dataset.trap1Ctx];
      if (!d) return;
      document.querySelectorAll('[data-trap1-ctx]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('trap1-bad-quote').textContent = d.badQuote;
      document.getElementById('trap1-bad-note').innerHTML = d.badNote;
      document.getElementById('trap1-good-quote').textContent = d.goodQuote;
      document.getElementById('trap1-good-note').innerHTML = d.goodNote;
    });
  });

  // Context Bridges Toggle (Trap 03 — Everyday Story vs. Product Handoff)
  const trap3Examples = {
    everyday: {
      html: '“So I watched this movie last night—<span class="ctx-gap">it was honestly really heavy, the ending hit hard</span><span class="ctx-bridge">it’s about a man who spends his whole life trying to impress his father</span>—and then there’s that scene near the end where <span class="ctx-gap">he finally does the thing, and it just ruins you</span><span class="ctx-bridge">after thirty years of chasing approval, he realizes his father kept every letter he ever wrote</span>. Anyway, <span class="ctx-gap">you kind of have to see it.</span><span class="ctx-bridge">that ending made me think about my own dad—that’s why it stayed with me.”</span>',
      hiddenNote: 'Highlighted in <span style="color:var(--accent-terracotta);font-weight:600;">terracotta</span> are invisible assumptions—feelings referencing scenes the listener has never seen. Toggle above to insert the missing bridges.',
      revealedNote: 'Highlighted in <span style="color:var(--accent-forest);font-weight:600;">Oxford green</span> are explicit bridges that invite the listener directly into your web.'
    },
    work: {
      html: '“So about the checkout issue—<span class="ctx-gap">it’s kind of broken right now and users are annoyed</span><span class="ctx-bridge">returning mobile users can’t finish checkout when their card expires</span>—we talked about it yesterday and <span class="ctx-gap">decided to hold off on that thing</span><span class="ctx-bridge">paused Tuesday’s promo email until engineering patches the retry screen</span>. So <span class="ctx-gap">let’s sync on next steps soon.”</span><span class="ctx-bridge">I need design sign-off on the fallback message by 3 PM today.”</span>',
      hiddenNote: 'Highlighted in <span style="color:var(--accent-terracotta);font-weight:600;">terracotta</span> are vague pronouns and missing stakes only you remember from yesterday’s thread.',
      revealedNote: 'Highlighted in <span style="color:var(--accent-forest);font-weight:600;">Oxford green</span> are concrete nouns, decisions, and deadlines anyone on the team can act on immediately.'
    }
  };
  let trap3Ctx = 'everyday';
  const toggleContextBtn = document.getElementById('toggle-context-btn');
  const contextPassage = document.getElementById('context-passage');
  const contextCaption = document.getElementById('context-caption');

  function updateTrap3Caption(revealed) {
    if (!contextCaption) return;
    contextCaption.innerHTML = revealed ? trap3Examples[trap3Ctx].revealedNote : trap3Examples[trap3Ctx].hiddenNote;
  }

  document.querySelectorAll('[data-trap3-ctx]').forEach(btn => {
    btn.addEventListener('click', () => {
      trap3Ctx = btn.dataset.trap3Ctx;
      document.querySelectorAll('[data-trap3-ctx]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (contextPassage) contextPassage.innerHTML = trap3Examples[trap3Ctx].html;
      updateTrap3Caption(Boolean(contextPassage?.classList.contains('revealed')));
    });
  });

  if (toggleContextBtn && contextPassage) {
    toggleContextBtn.addEventListener('click', () => {
      const revealed = contextPassage.classList.toggle('revealed');
      toggleContextBtn.textContent = revealed ? 'Hide Context Bridges' : 'Reveal Context Bridges';
      updateTrap3Caption(revealed);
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
    },
    everyday: {
      a: 'Can we move Friday dinner to Saturday at 7?',
      b: 'Late flight home · Better spot still has tables',
      c: 'Flight lands 6:15 PM · Leo & Priya both free Saturday'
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
    "“Explain how inflation, DNS, or compound interest works as if speaking to a curious twelve-year-old.”",
    "“Explain a tough feeling or boundary to a close friend in two honest sentences—without apologizing or hedging.”"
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
