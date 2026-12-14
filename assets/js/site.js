// Alpine.js components for lovethecode.cloud
// Loaded before Alpine (see _includes/head-custom.html), so components are
// registered on the alpine:init event and available everywhere on the site.
//
// Write Alpine attributes in Markdown as x-on:click / x-bind:class rather than
// the @click / :class shorthands, so kramdown passes them through untouched.

document.addEventListener('alpine:init', () => {
  // Live filter for a Markdown table.
  // Usage in a .md file:
  //
  //   <div x-data="tableFilter" markdown="1">
  //   <input type="search" x-model="q" placeholder="Filter…" aria-label="Filter table">
  //   <span class="filter-count" x-text="summary"></span>
  //
  //   | Col A | Col B |
  //   | ----- | ----- |
  //   | ...   | ...   |
  //
  //   </div>
  Alpine.data('tableFilter', () => ({
    q: '',
    shown: 0,
    total: 0,

    init() {
      this.$watch('q', () => this.apply());
      this.apply();
    },

    apply() {
      const needle = this.q.trim().toLowerCase();
      const rows = this.$el.querySelectorAll('table tbody tr');
      let shown = 0;
      rows.forEach((row) => {
        const match = !needle || row.textContent.toLowerCase().includes(needle);
        row.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      this.shown = shown;
      this.total = rows.length;
    },

    get summary() {
      return this.q.trim() ? `${this.shown} of ${this.total} rows` : `${this.total} rows`;
    },
  }));

  // Show/hide a section with a button.
  // Usage:
  //
  //   <div x-data="toggle" markdown="1">
  //   <button type="button" x-on:click="open = !open" x-text="open ? 'Hide details' : 'Show details'"></button>
  //   <div x-show="open" x-cloak markdown="1">
  //
  //   ...any Markdown...
  //
  //   </div>
  //   </div>
  Alpine.data('toggle', (startOpen = false) => ({
    open: startOpen,
  }));
// Fades a section in as it scrolls into view, and back out as it leaves.
// Usage in Markdown: <div x-data="reveal" markdown="1"> ... </div>
// To fade in once and stay visible: <div x-data="reveal(true)" markdown="1">
	Alpine.data('reveal', (once = false) => ({
	  init() {
		const el = this.$el;
		if (!('IntersectionObserver' in window)) return; // old browsers: just show it
		el.classList.add('reveal');
		const io = new IntersectionObserver(([entry]) => {
		  el.classList.toggle('is-shown', entry.isIntersecting);
		  if (once && entry.isIntersecting) io.disconnect();
		}, {
		  // Trim 10% off the top and bottom of the viewport, so a section starts
		  // fading just before it scrolls off. Works for sections of any height.
		  rootMargin: '-10% 0px -10% 0px',
		  threshold: 0,
		});
		io.observe(el);
	  },
	}));

  // Contact modal: see _includes/contact-modal.html.
  // The address is assembled here instead of written in the HTML, which keeps it
  // away from simple scrapers that harvest emails from page source.
  Alpine.data('contactModal', () => ({
    open: false,
    copied: false,
    email: ['info', 'lovethecode.net'].join('@'),

    get mailto() {
      return 'mailto:' + this.email + '?subject=' + encodeURIComponent('Hello from your GitHub page');
    },

    show() {
      this.open = true;
    },

    hide() {
      this.open = false;
      this.copied = false;
    },

    async copy() {
      try {
        await navigator.clipboard.writeText(this.email);
      } catch (e) {
        // Fallback for browsers without the async clipboard API
        const t = document.createElement('textarea');
        t.value = this.email;
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        t.remove();
      }
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    },
  }));

  // Site search: see _includes/site-search.html.
  // api is the query engine, e.g. https://search.lovethecode.cloud
  //   GET  {api}/search?q=   -> { results: [{ url, title, tab, snippet, score }] }
  //   POST {api}/ask {question} -> { answer, sources: [{ n, title, url }] }
  // If the API can't be reached, falls back to a text search of this page's sections.
  // suggest=false (default): no as-you-type section results and no plain-text fallback; AI answers only.
  Alpine.data('siteSearch', (api, suggest = false) => ({
    suggest,
    open: false,
    q: '',
    results: [],
    active: -1,
    loading: false,
    searched: false,
    offline: false,
    answer: '',
    askSources: [],
    asking: false,
    askError: '',
    askedQ: '',
    status: '',
    _ctrl: null,

    init() {
      // Deep link: lovethecode.cloud/?search=tsml opens the search with that query
      const preset = new URLSearchParams(location.search).get('search');
      if (preset) { this.q = preset; this.show(); this.suggest ? this.search() : this.ask(); }
    },

    show() {
      this.open = true;
      this.$nextTick(() => { this.$refs.input.focus(); this.$refs.input.select(); });
    },

    hide() {
      this.open = false;
      this._ctrl?.abort();
    },

    // "/" (when not typing in a field) or Ctrl/Cmd+K toggles the search
    hotkey(e) {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        this.open ? this.hide() : this.show();
      } else if (e.key === '/' && !typing && !this.open) {
        e.preventDefault();
        this.show();
      }
    },

    async search() {
      if (!this.suggest) {
        // AI-only: just clear an answer that no longer matches the typed question
        if (this.q.trim() !== this.askedQ) { this.answer = ''; this.askError = ''; this.askSources = []; }
        return;
      }
      const q = this.q.trim();
      // keep the AI answer while the box still holds the question it answers
      if (q !== this.askedQ) { this.answer = ''; this.askError = ''; this.askSources = []; this.askedQ = ''; }
      if (q.length < 2) { this.results = []; this.active = -1; this.searched = false; return; }
      this._ctrl?.abort();
      const ctrl = (this._ctrl = new AbortController());
      this.loading = true;
      try {
        const r = await fetch(`${api}/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        if (r.status === 429) throw new Error('rate');
        if (!r.ok) throw new Error('http ' + r.status);
        this.results = (await r.json()).results || [];
        this.offline = false;
      } catch (e) {
        if (e.name === 'AbortError') return;
        this.results = this.localSearch(q);
        this.offline = e.message !== 'rate';
      } finally {
        if (this._ctrl === ctrl) { this.loading = false; this.searched = true; }
      }
      this.active = this.results.length ? 0 : -1;
      this.status = `${this.results.length} result${this.results.length === 1 ? '' : 's'}`;
    },

    async ask() {
      const question = this.q.trim();
      if (question.length < 3 || this.asking) return;
      this.asking = true; this.answer = ''; this.askError = ''; this.askSources = []; this.askedQ = question;
      this.status = 'Asking the AI…';
      try {
        const r = await fetch(`${api}/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question }),
        });
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || 'The search server returned an error.');
        this.answer = data.answer || '';
        // keep only sources that point to a section, de-duplicated
        const seen = new Set();
        this.askSources = (data.sources || []).filter((s) => !seen.has(s.url) && seen.add(s.url));
        this.status = 'Answer ready';
      } catch (e) {
        this.askError = e instanceof TypeError ? "Couldn't reach the search server." : e.message;
        this.status = this.askError;
      } finally {
        this.asking = false;
      }
    },

    move(step) {
      if (!this.results.length) return;
      this.active = (this.active + step + this.results.length) % this.results.length;
      document.getElementById('ss-r' + this.active)?.scrollIntoView({ block: 'nearest' });
    },

    enter(e) {
      if (!this.suggest) return this.ask();
      if (e.shiftKey || (!this.results.length && this.searched)) return this.ask();
      const r = this.results[this.active] || this.results[0];
      if (r) this.go(null, r.url);
    },

    // Same-page links: set the hash so tabFromHash() opens the tab and scrolls.
    // Links to other pages of the site navigate normally.
    go(event, url) {
      let u;
      try { u = new URL(url, location.href); } catch { return; }
      const sameSite = u.origin === location.origin || u.hostname === 'lovethecode.cloud';
      if (!sameSite) return; // external: let the link open as usual
      event?.preventDefault();
      if (u.pathname !== location.pathname) { location.href = u.pathname + u.search + u.hash; return; }
      this.hide();
      const id = decodeURIComponent(u.hash.slice(1));
      // Wait for the modal to close and hand focus back (which can scroll the
      // page to the header button) before jumping to the section.
      setTimeout(() => {
        if (!id) { window.scrollTo({ top: 0 }); return; }
        if (location.hash === u.hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
        else location.hash = u.hash;
        setTimeout(() => {
          const el = document.getElementById(id);
          el?.scrollIntoView({ block: 'start' });
          flash(el);
        }, 80);
      }, 220);
    },

    // Fallback: plain-text match over this page's h1–h3 sections
    localSearch(q) {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const root = document.getElementById('main_content') || document.body;
      const heads = [...root.querySelectorAll('h1[id], h2[id], h3[id]')];
      const out = [];
      heads.forEach((h) => {
        // text from the heading up to the next heading at any level 1–3
        let text = '', el = h.nextElementSibling;
        while (el && !/^H[1-3]$/.test(el.tagName) && text.length < 2000) { text += ' ' + el.textContent; el = el.nextElementSibling; }
        const title = h.textContent.trim();
        const hay = (title + ' ' + text).toLowerCase();
        if (!words.every((w) => hay.includes(w))) return;
        const score = words.reduce((s, w) => s + (title.toLowerCase().includes(w) ? 3 : 1), 0);
        const panel = h.closest('[data-tab]');
        const tab = panel ? (document.getElementById(panel.getAttribute('aria-labelledby'))?.textContent.trim() || panel.dataset.tab) : '';
        const clean = text.replace(/\s+/g, ' ').trim();
        out.push({ url: '#' + h.id, title, tab, snippet: clean.length > 200 ? clean.slice(0, 200) + '…' : clean, score });
      });
      return out.sort((a, b) => b.score - a.score).slice(0, 8);
    },
  }));
});

// Briefly highlight a section that search jumped to (styles: .search-hit in style.scss)
function flash(el) {
  if (!el) return;
  el.classList.remove('search-hit');
  void el.offsetWidth; // restart the animation
  el.classList.add('search-hit');
  setTimeout(() => el.classList.remove('search-hit'), 2200);
}

// Horizontal scroll frames for tables.
// Wraps every table in the page content in <div class="table-scroll">, so wide
// tables scroll sideways on small screens instead of overflowing the viewport.
// Styles: .table-scroll in assets/css/style.scss.
(function () {
  function labelFor(wrapper) {
    // Name the scroll region after the nearest heading above it (for screen readers)
    let el = wrapper;
    while (el && el.id !== 'main_content') {
      let prev = el.previousElementSibling;
      while (prev) {
        if (/^H[1-6]$/.test(prev.tagName)) return prev.textContent.trim() + ' (table)';
        const inner = prev.querySelector && prev.querySelector('h1,h2,h3,h4,h5,h6');
        if (inner) return inner.textContent.trim() + ' (table)';
        prev = prev.previousElementSibling;
      }
      el = el.parentElement;
    }
    return 'Table';
  }

  function wrapTables() {
    document.querySelectorAll('#main_content table').forEach((table) => {
      if (table.parentElement.classList.contains('table-scroll')) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'table-scroll';
      wrapper.tabIndex = 0; // lets keyboard users scroll it with the arrow keys
      wrapper.setAttribute('role', 'region');
      table.before(wrapper);
      wrapper.append(table);
      wrapper.setAttribute('aria-label', labelFor(wrapper));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wrapTables);
  } else {
    wrapTables();
  }
})();

// Tabs (index.md): pick the tab named in the URL hash.
// - #overview, #github, #contact  -> that tab
// - #some-heading inside a tab    -> open that tab, then scroll to the heading
// - anything else / no hash       -> keep the current tab
window.tabFromHash = function (root, current) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return current;
  if (root.querySelector('[data-tab="' + CSS.escape(id) + '"]')) return id;
  const target = document.getElementById(id);
  const panel = target && target.closest('[data-tab]');
  if (panel && root.contains(panel)) {
    // Wait for Alpine to show the panel before scrolling to the heading
    requestAnimationFrame(() => requestAnimationFrame(() => target.scrollIntoView()));
    return panel.dataset.tab;
  }
  return current;
};