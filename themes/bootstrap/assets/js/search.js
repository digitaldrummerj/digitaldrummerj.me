// Search page for Hugo's built-in search (Hugo 0.172+).
// The search client module is loaded on demand from the URL in data-search-client.
(function () {
  'use strict';

  var input = document.getElementById('search-input');
  var form = document.getElementById('site-search');
  var statusEl = document.getElementById('search-status');
  var resultsEl = document.getElementById('search-results');
  var helpEl = document.getElementById('search-help');
  if (!input || !input.dataset.searchClient || !resultsEl) return;

  // Date and categories for each post, keyed by URL. Loaded from data-post-info with the search client.
  var postInfo = {};

  // Show the search tips until there are results to show.
  function showHelp(show) {
    if (helpEl) helpEl.hidden = !show;
  }

  var LIMIT = 30;
  var DEBOUNCE_MS = 150;
  var clientPromise = null;
  var latest = 0;
  var timer = null;

  // If this fails, search still works, just without dates and categories.
  function loadPostInfo() {
    if (!input.dataset.postInfo) return Promise.resolve();
    return fetch(input.dataset.postInfo)
      .then(function (res) {
        return res.ok ? res.json() : {};
      })
      .then(function (info) {
        postInfo = info;
      })
      .catch(function (err) {
        console.warn('Could not load post dates and categories:', err);
      });
  }

  function getClient() {
    if (!clientPromise) {
      var loadClient = import(input.dataset.searchClient).then(function (mod) {
        var client = mod.createSearch();
        return client.init().then(function () {
          return client;
        });
      });
      // Wait for both so the first results already have dates and categories.
      clientPromise = Promise.all([loadClient, loadPostInfo()]).then(function (loaded) {
        return loaded[0];
      });
      // Allow a retry if loading failed (e.g. offline).
      clientPromise.catch(function () {
        clientPromise = null;
      });
    }
    return clientPromise;
  }

  function escapeHTML(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }



  // Wrap the query's words in <mark>. Every piece of text is HTML-escaped.
  function highlight(text, query) {
    var raw = String(text == null ? '' : text);
    var terms = query
      .replace(/"/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(function (t) {
        return t.length >= 2;
      })
      .sort(function (a, b) {
        return b.length - a.length;
      });
    if (!terms.length || !raw) return escapeHTML(raw);
    var re = new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
    // split() with a capture group alternates: text, match, text, match, ...
    return raw
      .split(re)
      .map(function (part, i) {
        return i % 2 ? `<mark>${escapeHTML(part)}</mark>` : escapeHTML(part);
      })
      .join('');
  }

  // The post's date and categories. Plain text, since the whole result is already a link.
  function postMeta(url) {
    var info = postInfo[url];
    if (!info) return '';
    var categories = info.categories.length
      ? `<span><span class="fa fa-tags" aria-hidden="true"></span> ${info.categories.map(escapeHTML).join(' / ')}</span>`
      : '';
    return `
      <p class="search-result-meta">
        <span><span class="fa fa-calendar" aria-hidden="true"></span> ${escapeHTML(info.date)}</span>
        ${categories}
      </p>`;
  }

  function setStatus(html) {
    statusEl.innerHTML = html;
  }

  function updateURL(query) {
    var url = new URL(window.location.href);
    if (query) {
      url.searchParams.set('q', query);
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState(null, '', url);
  }

  function render(results, total, query) {
    if (!results.length) {
      resultsEl.innerHTML = '';
      setStatus(`No posts found for <strong>${escapeHTML(query)}</strong>.`);
      showHelp(true);
      return;
    }
    showHelp(false);
    var noun = total === 1 ? 'post' : 'posts';
    var shown = results.length < total ? ` (showing the top ${results.length})` : '';
    setStatus(`${total} ${noun} found for <strong>${escapeHTML(query)}</strong>${shown}.`);
    resultsEl.innerHTML = results
      .map(function (r) {
        var crumbs = r.pageCrumbs || [];
        var title = r.title || crumbs[crumbs.length - 1] || r.url;
        var snippet = r.snippet ? `<p class="list-group-item-text">${highlight(r.snippet, query)}</p>` : '';
        return `
          <a class="list-group-item search-result" href="${escapeHTML(r.url)}">
            <h4 class="list-group-item-heading">${highlight(title, query)}</h4>
            ${postMeta(r.pageUrl)}
            ${snippet}
          </a>`;
      })
      .join('');
  }

  function runSearch() {
    var query = input.value.trim();
    var id = ++latest;
    updateURL(query);
    if (!query) {
      resultsEl.innerHTML = '';
      setStatus('');
      showHelp(true);
      return;
    }
    getClient()
      .then(function (client) {
        return client.search(query, { limit: LIMIT });
      })
      .then(function (res) {
        if (id !== latest) return; // a newer search has started
        render(res.results, res.total, query);
      })
      .catch(function (err) {
        if (id !== latest) return;
        console.error('Search failed:', err);
        resultsEl.innerHTML = '';
        var googleUrl = `https://www.google.com/search?q=${encodeURIComponent(`${query} site:${window.location.host}`)}`;
        setStatus(`Search is unavailable right now. Try <a href="${googleUrl}" target="_blank" rel="noopener">Google</a> instead.`);
      });
  }

  input.addEventListener('focus', getClient, { once: true });
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(runSearch, DEBOUNCE_MS);
  });
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(timer);
      runSearch();
    });
  }

  // Support links like /search/?q=hugo
  var initial = new URL(window.location.href).searchParams.get('q');
  if (initial) {
    showHelp(false); // don't flash the tips while the first search runs
    input.value = initial;
    runSearch();
  }
  input.focus();
})();
