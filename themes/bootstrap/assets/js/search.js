// Search page for Hugo's built-in search (Hugo 0.172+).
// The search client module is loaded on demand from the URL in data-search-client.
(function () {
  'use strict';

  var input = document.getElementById('search-input');
  var form = document.getElementById('site-search');
  var statusEl = document.getElementById('search-status');
  var resultsEl = document.getElementById('search-results');
  if (!input || !input.dataset.searchClient || !resultsEl) return;

  var LIMIT = 30;
  var DEBOUNCE_MS = 150;
  var clientPromise = null;
  var latest = 0;
  var timer = null;

  function getClient() {
    if (!clientPromise) {
      clientPromise = import(input.dataset.searchClient).then(function (mod) {
        var client = mod.createSearch();
        return client.init().then(function () {
          return client;
        });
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
    var re = new RegExp('(' + terms.map(escapeRegex).join('|') + ')', 'gi');
    // split() with a capture group alternates: text, match, text, match, ...
    return raw
      .split(re)
      .map(function (part, i) {
        return i % 2 ? '<mark>' + escapeHTML(part) + '</mark>' : escapeHTML(part);
      })
      .join('');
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
      setStatus('No posts found for <strong>' + escapeHTML(query) + '</strong>.');
      return;
    }
    var shown = results.length < total ? ' (showing the top ' + results.length + ')' : '';
    setStatus(total + (total === 1 ? ' post' : ' posts') + ' found for <strong>' + escapeHTML(query) + '</strong>' + shown + '.');
    resultsEl.innerHTML = results
      .map(function (r) {
        var crumbs = r.pageCrumbs || [];
        var title = r.title || crumbs[crumbs.length - 1] || r.url;
        return (
          '<a class="list-group-item search-result" href="' + escapeHTML(r.url) + '">' +
          '<h4 class="list-group-item-heading">' + highlight(title, query) + '</h4>' +
          (r.snippet ? '<p class="list-group-item-text">' + highlight(r.snippet, query) + '</p>' : '') +
          '</a>'
        );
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
        setStatus(
          'Search is unavailable right now. Try <a href="https://www.google.com/search?q=' +
            encodeURIComponent(query + ' site:' + window.location.host) +
            '" target="_blank" rel="noopener">Google</a> instead.'
        );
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
    input.value = initial;
    runSearch();
  }
  input.focus();
})();
