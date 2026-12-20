# VERBA — Institute of Verbal Intelligence

An interactive editorial website teaching **verbal intelligence**, clear articulation, and cognitive rhetoric—adapted from [Psych Doodle's *"Psychology of Verbal Intelligence: How To Articulate Your Thoughts Intelligently"*](https://youtu.be/fALWgsuAIf0).

**Live site:** https://hson89.github.io/verbal-intelligence/

## Chapters & Interactive Labs

1. **The Hidden Bottleneck** — Steven Pinker's *Web → Tree → String* animated translator and Willem Levelt's real-time speech pipeline (`2–3 words/sec`) with an overload/filler simulator.
2. **The Curse of Knowledge** — Elizabeth Newton's 1990 Stanford *Tappers & Listeners* interactive lab with Web Audio rhythm playback and perspective toggle.
3. **The Three Traps** — Discovery-mode rambles vs. destination-first clarity, Daniel Oppenheimer's (2006) *Erudite Vernacular* complexity slider, and interactive missing-context bridge reveals.
4. **Five Route-Building Frameworks** — Minto Pyramid toggle, Joan Didion one-sentence distiller, listener cognitive-load map comparator, 60-second Rubber Duck timer with stumble log, and Warehouse-to-Shelf active vocabulary trainer.
5. **Executive Self-Diagnostic** — 3-scenario assessment generating a tailored 7-day route-building protocol.
6. **Primary Research Index** — Filterable bibliography of all 13 cited studies and works.

## Local Usage

Open `index.html` directly in any browser or serve the directory locally:

```bash
python3 -m http.server 8000
```

To rebuild a single self-contained HTML bundle with inlined CSS, JS, and optimized WebP illustrations, run:

```bash
python3 scripts/build_standalone.py
```

---

*For educational and informational purposes only. Inspired by Psych Doodle's video: https://youtu.be/fALWgsuAIf0*
