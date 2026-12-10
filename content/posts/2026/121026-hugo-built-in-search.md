---
categories: ["blogging", "hugo"]
published: 2026-12-10T13:00:00Z
draft: false
title: "Hugo - Replace Google Search With Hugo's Built-In Search"
url: '/hugo-built-in-search'
series: ['Blogging With Hugo']
toc: true
---

Back in 2022, I added search to this blog in [Hugo - Integrate Google Search](/hugo-Integrate-google-search). It was a text box that sent your search term to Google with `site:digitaldrummerj.me` on the end, and Google did the searching.

It worked, but it was never a great experience:

- Every search opened a new tab and took you off my site.
- Google only finds what it has crawled, so a new post could take days to show up in the results.
- I couldn't test it locally, because Google ignores `site:` for localhost.

The other option was a client-side search library like [lunr.js](https://lunrjs.com), which I passed on because it meant building the search index myself and maintaining one more piece of code.

Hugo 0.172.0 changed that. It added built-in search. Hugo builds a search index of your site as part of the normal build and gives you a small JavaScript client to search it. There is no outside service, no extra build step, and nothing to install. In this post, I'll show you how to turn it on and configure it.

<!--more-->

## What It Looks Like

Here is the search page on this blog now. Results show up as you type, the words you searched for are highlighted, and you never leave the site.

![Search page showing 3 posts found for hugo shortcode, with hugo and shortcode highlighted in each title and summary](/images/hugo/built-in-search/search-results.png)

The search also goes in the address bar, so a search is a link you can share or bookmark, like [/search/?q=netlify](/search/?q=netlify).

Here is what I found when I tried different searches:

| You Type | It Finds |
| --- | --- |
| `deploying` | Posts that say "deploy", because it matches on the root of the word |
| `shortc` | Posts with "shortcodes" and "shortcuts", so results show up before you finish typing a word |
| `angualr` | My Angular posts, even with the typo |
| `hugo netlify` | Only posts that have both words |
| `"github actions"` | Only posts that have those two words next to each other, in that order |

## Before You Start

You need Hugo 0.172.0 or later. Check your version with:

```bash
hugo version
```

If Netlify builds your site, update the `HUGO_VERSION` in your `netlify.toml` too. I set the version for each build context, so I updated all three:

```toml
[build.environment]
HUGO_VERSION = "0.172.0"

[context.deploy-preview.environment]
HUGO_VERSION = "0.172.0"

[context.staging.environment]
HUGO_VERSION = "0.172.0"
```

> **Note:** Built-in search is marked experimental. The Hugo team says the feature is here to stay, but the settings and the JavaScript client may change before they lock them down. If a future Hugo upgrade breaks your search page, check the [search docs](https://gohugo.io/configuration/search/) for changes.

## Turn On Search

Search is off by default. To turn it on, add a `[search]` section to your config.

1. Open `config/_default/config.toml` (or `hugo.toml` if your site has a single config file)
1. Add the following to the file

    ```toml
    [search]
      enable = true
      [[search.includes]]
        kind = 'page'
        path = '/posts/**'
    ```

`enable = true` does two things. Hugo builds the search index every time it builds the site, and it turns on `site.SearchClient`, which the template uses to load the JavaScript client.

`includes` picks which pages go into the index. Without it, Hugo indexes regular pages, section pages, and the home page. That would put my About page, Contact page, and post list pages in the results, and I only want blog posts. So I limit it with two settings, and a page has to match both:

- `kind = 'page'` only includes regular pages. List pages, the home page, and category pages are left out.
- `path = '/posts/**'` only includes pages under `content/posts`, which leaves out the About and Contact pages.

The index is built from the pages in the build and a new post shows up in search the same day it publishes.

## Add the Search Page

The search page is a normal content page with its own layout. I already had it from the Google search post. If you don't, create it.

1. Create the file `content/search.md`
1. Add the following front matter to the file

    ```yaml
    ---
    title: "Search"
    type: "page"
    layout: "search"
    ---
    ```

`layout: "search"` tells Hugo to build the page with the `search.html` template that we create next.

Then add it to the menu so people can find it.

1. Open `config/_default/config.toml`
1. Add a menu entry

    ```toml
    [[menu.main]]
      name = "Search"
      url = "/search/"
      weight = 6
    ```

`weight` sets where it goes in the menu. Search is last on mine.

## Create the Search Template

The template has the search box, a line for the number of results, an empty list that the JavaScript fills in, and a box of search tips.

1. Create the file `layouts/_default/search.html` (mine is in my theme, at `themes/bootstrap/layouts/_default/search.html`)
1. Add the following to the file

    ```go-html-template
    {{ define "main" }}
    <div class="container">
      <div class="row">
        <div class="col-lg-12">
          {{ with site.SearchClient }}
            {{/* Hugo's built-in search (0.172+). The index is built with the site; see [search] in config.toml. */}}
            {{ $client := . }}
            {{ if not hugo.IsDevelopment }}
              {{ $client = $client | minify | fingerprint }}
            {{ end }}
            <form id="site-search" role="search" action="{{ "search/" | relURL }}" method="get">
              <div class="form-group form-group-lg">
                <label for="search-input" class="sr-only">Search posts</label>
                <input
                  type="search"
                  class="form-control"
                  id="search-input"
                  name="q"
                  placeholder="Search posts"
                  autocomplete="off"
                  data-search-client="{{ $client.RelPermalink }}"
                />
              </div>
            </form>
            <p id="search-status" class="text-muted" aria-live="polite"></p>
            <div id="search-results" class="list-group search-results"></div>
            <div id="search-help" class="search-help">
              <h3>Search Tips</h3>
              <ul>
                <li><strong>All of your words.</strong> Every word has to be in the post, so add words to narrow it down. <a href="?q=angular+testing">angular testing</a></li>
                <li><strong>An exact phrase.</strong> Put quotes around words to find them side by side, in that order. <a href="?q=%22visual+studio%22">"visual studio"</a></li>
                <li><strong>Part of a word.</strong> Results show up before you finish typing. <a href="?q=shortc">shortc</a> finds shortcodes and shortcuts.</li>
                <li><strong>Any form of a word.</strong> <a href="?q=deploying">deploying</a> also finds deploy and deployed.</li>
                <li><strong>Small typos are OK.</strong> <a href="?q=angualr">angualr</a> still finds the Angular posts.</li>
                <li><strong>Capital letters don't matter.</strong></li>
              </ul>
            </div>
            {{ $js := resources.Get "js/search.js" | minify }}
            {{ if not hugo.IsDevelopment }}
              {{ $js = $js | fingerprint }}
            {{ end }}
            <script src="{{ $js.RelPermalink }}" defer></script>
          {{ else }}
            {{/* Fallback when [search] is disabled: Google site search. */}}
            <script language="Javascript" type="text/javascript">
              function google_search() {
                var query = document.getElementById('google-search').value;
                // Hugo template actions can't go inside a template literal, so the site URL goes in a variable first.
                var site = '{{ site.BaseURL | absLangURL }}';
                window.open(`https://www.google.com/search?q=${query}+site:${site}`);
              }
            </script>
            <form id="search" onsubmit="google_search(); return false;">
              <div class="form-group form-group-lg">
                <input
                  type="text"
                  class="form-control"
                  id="google-search"
                  placeholder="Enter search term and hit enter"
                />
              </div>
            </form>
          {{ end }}
        </div>
      </div>
    </div>
    <noscript>
      Search
      <a href="https://www.google.com/search?q=site:{{ site.BaseURL | absLangURL }}" target="_blank"
        >Google</a
      >
      for:
      <pre><code>search-term site: {{ site.BaseURL | absLangURL }} </code></pre>
    </noscript>
    {{ end }}
    ```

Here is what the important parts do:

- `{{ with site.SearchClient }}` gets the JavaScript search client file. If search is turned off in the config, it returns nothing and the `else` part shows my old Google search box instead, so the page still works.
- `minify | fingerprint` makes the client smaller and adds a hash to its file name, so browsers download the new one after a Hugo upgrade instead of using an old cached copy. It is skipped under `hugo server` to keep the code readable while you work on it.
- `data-search-client="{{ $client.RelPermalink }}"` is how the JavaScript finds the client. Calling `RelPermalink` is also what tells Hugo to write the client file to `public`, so you need it even if you load the client some other way.
- The form's `action` and the input's `name="q"` mean pressing Enter goes to `/search/?q=your+search`, and the JavaScript runs whatever search is in `q` when the page loads.
- `aria-live="polite"` on the status line makes screen readers read out the number of results.
- The `search-help` box shows a few search tips until there are results to show. Each example is a link like `?q=angular+testing`, so clicking it runs that search on the same page.
- `resources.Get "js/search.js"` loads the JavaScript we write next from the `assets` folder, minified, and fingerprinted outside of development.
- The `noscript` part keeps a link to Google for anyone with JavaScript turned off.

## Write the Search JavaScript

Here is what the javascript in the search.js file below does:

- **Loads the client once.** `getClient()` keeps the client after the first load, so the client and `meta.json` only download once, the first time the search box gets focus. The last line of the file puts the cursor in the search box, so that happens as soon as the page opens. If the download fails, it forgets the failed load so the next search tries again.
- **Searches as you type.** It waits until you stop typing for 150 milliseconds before it searches, so it isn't running a search on every key you press.
- **Ignores old results.** `latest` counts the searches. If an older search finishes after a newer one, its results are thrown away, so the list always matches what is in the search box.
- **Highlights the words you searched for.** `highlight()` wraps them in `<mark>` tags. It escapes the rest of the text first, so a post title with a `<` in it can't break the page. It only highlights the exact words you typed, so a search for "deploying" finds posts that say "deploy" but doesn't highlight them.
- **Keeps the address bar up to date.** `updateURL()` puts the search in `?q=` with `history.replaceState`, which changes the address bar without adding every search to the back button. When the page loads, it runs whatever search is in `?q=`.
- **Shows the tips when there's nothing else to show.** `showHelp()` hides the Search Tips box when there are results and shows it again when the search box is empty or nothing matched.
- **Falls back to Google.** If the client can't load, it shows a link to the same search on Google.

1. Create the file `assets/js/search.js` (mine is at `themes/bootstrap/assets/js/search.js`)
1. Add the following to the file

    ```js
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

      // Show the search tips until there are results to show.
      function showHelp(show) {
        if (helpEl) helpEl.hidden = !show;
      }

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
        var re = new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
        // split() with a capture group alternates: text, match, text, match, ...
        return raw
          .split(re)
          .map(function (part, i) {
            return i % 2 ? `<mark>${escapeHTML(part)}</mark>` : escapeHTML(part);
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
    ```

## Style the Results

My theme uses Bootstrap 3, and the results are Bootstrap list group items, so they mostly style themselves. I added some spacing, the yellow highlight, and a box around the search tips.

1. Open your site's CSS file (mine is `themes/bootstrap/assets/css/custom.css`)
1. Add the following to the file

    ```css
    /* Search page (layouts/_default/search.html) */
    .search-results .search-result {
        padding: 15px 20px;
    }
    .search-results .search-result .list-group-item-heading {
        margin-top: 0;
        margin-bottom: 8px;
        font-size: 20px;
    }
    .search-results .search-result .list-group-item-text {
        color: #555;
        font-size: 16px;
        line-height: 1.5;
    }
    .search-results mark {
        padding: 0;
        background-color: #fff3a3;
        color: inherit;
    }
    .search-help {
        margin-bottom: 30px;
        padding: 20px 25px;
        background-color: #f5f6fb;
        border-left: 4px solid #4b56a8;
        border-radius: 4px;
    }
    .search-help h3 {
        margin-top: 0;
    }
    .search-help ul {
        margin-bottom: 0;
        padding-left: 20px;
    }
    .search-help li {
        margin-bottom: 8px;
        font-size: 16px;
    }
    .search-help a {
        padding: 1px 6px;
        font-family: Menlo, Monaco, Consolas, 'Courier New', monospace;
        font-size: 14px;
        white-space: nowrap;
        background-color: #fff;
        border: 1px solid #d5d8ec;
        border-radius: 4px;
        color: #4b56a8;
        text-decoration: none;
    }
    .search-help a:hover,
    .search-help a:focus {
        color: #fff;
        background-color: #4b56a8;
        border-color: #4b56a8;
    }
    ```

## Test It

1. Run `hugo server`
1. Go to `http://localhost:1313/search/`
1. Type a word that is in one of your posts

You should see results show up as you type, with your search words highlighted. If something is wrong:

- **You see the old Google search box.** `site.SearchClient` returned nothing, which means `[search]` isn't turned on in your config.
- **You get "Search is unavailable right now".** The client didn't load. Open the browser's developer tools and check the console for the error.

`hugo server` builds your drafts if your config has `buildDrafts = true`, so your drafts show up in the results locally. They won't be in the results on the live site.

## Wrap Up

Search on this blog now stays on the blog, shows results as you type, and has new posts in it the day they publish instead of whenever Google gets around to them. All it took was one config section, a template, a bit of JavaScript, and some CSS, with no service to sign up for and no extra build step.

You can read more about [search configuration](https://gohugo.io/configuration/search/) and [site.SearchClient](https://gohugo.io/methods/site/searchclient/) in the Hugo docs, or [try the search on this blog](/search/).

{{< ifpublished "/hugo-search-dates-categories" >}}Next up, [Hugo - Show the Date and Categories in Built-In Search Results](/hugo-search-dates-categories), where I add each post's publish date and categories to the search results.{{< /ifpublished >}}
