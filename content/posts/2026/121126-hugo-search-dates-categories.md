---
categories: ["blogging", "hugo"]
published: 2026-12-11T13:00:00Z
draft: false
title: "Hugo - Show the Date and Categories in Built-In Search Results"
url: '/hugo-search-dates-categories'
series: ['Blogging With Hugo']
toc: true
---

In [Hugo - Replace Google Search With Hugo's Built-In Search](/hugo-built-in-search), I replaced the Google search on this blog with Hugo's built-in search. The results show each post's title and the start of the post, but not when it was written or what it is about.

On a blog with posts going back years, the date matters. A 2016 Angular post doesn't help much with Angular today, and you can't tell which one you are getting until you click it.

In this post, I'll show you how I added each post's publish date and categories to the search results.

<!--more-->

## What It Looks Like

Each result now has the date and categories under the title, with the same calendar and tag icons that my posts use.

![Search results for hugo shortcode, each with its publish date and categories under the title, like February 24, 2022 and blogging / hugo](/images/hugo/built-in-search/search-results-date-categories.png)

## Why Hugo's Search Can't Do This on Its Own

Hugo's search index doesn't have the date or categories. For each page, it only stores the URL and the title and nothing from the post's front matter.

As of Hugo 0.172.0, there is no `[search]` setting to add other front matter to the results. The `fields` setting only changes which parts of a page are searched.

So I add the data myself, in two steps:

1. Hugo builds a small JSON file with the date and categories of every post, looked up by the post's URL.
1. The search JavaScript loads that file with the search client and looks up each result by its URL.

The file is separate from the search page so that browsers can cache it. 

## Build the Date and Category File

The file is built in the search template, using regular Hugo template code.

1. Open `layouts/_default/search.html` (mine is at `themes/bootstrap/layouts/_default/search.html`)
1. Inside `{{ with site.SearchClient }}`, after the `{{ end }}` of the `$client` block, add the following

    ```go-html-template
    {{/* The search index has no dates or categories, so put them in a separate file, by URL, for search.js.
         fingerprint adds a hash of the contents to the file name, so the name changes whenever the data does. */}}
    {{ $info := dict }}
    {{ range where site.RegularPages "Section" "posts" }}
      {{ $info = merge $info (dict .RelPermalink (dict
        "date" (dateFormat site.Params.DateForm .Date)
        "categories" (.Params.categories | default slice)
      )) }}
    {{ end }}
    {{ $postInfo := $info | jsonify | resources.FromString "search-data/post-info.json" | fingerprint }}
    ```

Here is what each part does:

- `where site.RegularPages "Section" "posts"` gets the same posts that the search index has. My `[search]` config only includes pages under `/posts/`, so this matches it. If you change the `includes` in your config, change this too.
- `dateFormat site.Params.DateForm .Date` formats the date the same way my posts show it. `DateForm` is a setting in the `[params]` section of my config, set to `"January 2, 2006"`. If you don't have one, put the format right in, like `dateFormat "January 2, 2006" .Date`.
- `.Params.categories | default slice` gives an empty list for a post without categories, so the JavaScript doesn't have to check for a missing value.
- `merge` adds each post to `$info`, using its `.RelPermalink` as the key. That is the same URL the search results have in `pageUrl`, which is how the JavaScript finds a result's date.
- `jsonify` turns `$info` into JSON, and `resources.FromString` turns that JSON into a file at `search-data/post-info.json`.
- `fingerprint` adds a hash of the file's contents to its name. More on why in [Cache the File](#cache-the-file).

The file it builds looks like this, with one entry for every post:

```json
{
  "/hugo-Integrate-google-search/": {
    "categories": ["blogging", "hugo"],
    "date": "March 1, 2022"
  },
  "/hugo-custom-shortcodes/": {
    "categories": ["blogging", "hugo"],
    "date": "February 24, 2022"
  }
}
```

For the 169 posts on this blog, it is 16 KB.

Next, give the JavaScript the file's URL. It goes in a `data-` attribute on the search box, the same way the search client's URL does.

1. In the same file, find the `<input>` for the search box
1. Add a `data-post-info` attribute under `data-search-client`

    ```go-html-template
    <input
      type="search"
      class="form-control"
      id="search-input"
      name="q"
      placeholder="Search posts"
      autocomplete="off"
      data-search-client="{{ $client.RelPermalink }}"
      data-post-info="{{ $postInfo.RelPermalink }}"
    />
    ```

Like the search client, the file isn't written to `public` until something calls `.RelPermalink` on it, so this line is also what makes Hugo create the file.

## Load the File in the JavaScript

The file loads at the same time as the search client, and the first search waits for both.

1. Open `assets/js/search.js` (mine is at `themes/bootstrap/assets/js/search.js`)
1. Under the `if (!input || !input.dataset.searchClient || !resultsEl) return;` line, add a variable to hold the data

    ```js
    // Date and categories for each post, keyed by URL. Loaded from data-post-info with the search client.
    var postInfo = {};
    ```

1. Replace the `getClient()` function with the following

    ```js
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
    ```

Here is what changed:

- `loadPostInfo()` downloads the file and saves it in `postInfo`.
- `Promise.all` waits for the client and the file, so the first results already have their dates. Without it, the first search could finish before the file did and show results without dates.
- If the file doesn't load, search still works. `res.ok` catches a missing file, and `.catch` catches a failed download. Either way, `postInfo` stays empty, the results just don't have dates, and there is a warning in the console.

## Show the Date and Categories

Now each result needs to look up its post and show the date and categories.

1. In the same file, add the following function above `setStatus()`

    ```js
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
    ```

1. In `render()`, add `${postMeta(r.pageUrl)}` between the title and the snippet

    ```js
    return `
      <a class="list-group-item search-result" href="${escapeHTML(r.url)}">
        <h4 class="list-group-item-heading">${highlight(title, query)}</h4>
        ${postMeta(r.pageUrl)}
        ${snippet}
      </a>`;
    ```

A few things to know about this code:

- **It looks up `pageUrl`, not `url`.** They are the same unless `fragments` is turned on in your search config. Then `url` can have a `#section` on the end, and `pageUrl` is always the post's URL.
- **The categories aren't links.** Each search result is already one big link, and you can't put a link inside a link.
- **Everything is escaped.** The date and categories go through `escapeHTML()` like the rest of the result, so a category with a `<` in it can't break the page.
- **The icons come from Font Awesome 4,** which my theme already loads. They are the same icons my post pages use next to the date and categories. `aria-hidden="true"` keeps screen readers from trying to read them.
- **Posts without categories just show the date.** A few of my older posts don't have any.

## Style It

The date and categories go in a smaller, grey, italic line, so the title and snippet still stand out.

1. Open your site's CSS file (mine is `themes/bootstrap/assets/css/custom.css`)
1. Add the following to the file

    ```css
    .search-results .search-result .search-result-meta {
        margin: 0 0 8px;
        color: #666;
        font-size: 14px;
        font-style: italic;
    }
    .search-results .search-result .search-result-meta > span + span {
        margin-left: 15px;
    }
    ```

`margin: 0 0 8px` keeps the line right under the title. My theme puts a 30-pixel margin above every paragraph, which left a big gap without it. The second rule puts space between the date and the categories.

## Cache the File

Because of `fingerprint`, the file name has a hash of its contents in it, like `/search-data/post-info.94f4c915...json`. The name only changes when the contents do. That happens when you publish a new post, or change a post's date or categories. The search page always points at the current name, so browsers get the new file when there is one.

That also means a file with a given name never changes, so a browser can keep it for as long as it wants. By default it won't, though. Netlify tells browsers to check back with the server every time:

```text
cache-control: public,max-age=0,must-revalidate
```

The server answers quickly when nothing changed, but it is still one more request every time someone opens the search page. To let browsers keep the file, add a header rule for the `search-data` folder.

1. Open `netlify.toml`
1. Add the following to the end of the file

    ```toml
    # Search page dates and categories (layouts/_default/search.html). The file name has a hash of
    # its contents, so a changed file gets a new name and the old one can be cached for a year.
    [[headers]]
    for = "/search-data/*"
    [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
    ```

`max-age=31536000` lets the browser keep the file for a year, and `immutable` tells it not to check for a new version in that time. That is only safe because every file in `/search-data/` has a hash in its name. Don't put a file without one in that folder, or browsers will keep using the old version after you change it.

I used `fingerprint` instead of putting a version number or the build time on the end of the URL, like `post-info.json?v=20261220`. A version that changes on every build makes every visitor download the file again after every deploy, even when no dates or categories changed.

Netlify only applies header rules when it deploys, so you can't test this one with `hugo server`. After your next deploy, open the search page, find the `post-info` file name in the page source, and check its headers:

```bash
curl -I https://digitaldrummerj.me/search-data/post-info.<hash>.json
```

You should see `cache-control: public,max-age=31536000,immutable`. If you host somewhere other than Netlify, check your host's docs for how to set headers.

## Test It

1. Run `hugo server`
1. Go to `http://localhost:1313/search/`
1. Search for a word that is in one of your posts

Each result should have its date and categories under the title. If it doesn't:

- **Open the browser's developer tools and check the Network tab** for the `post-info` file. If it isn't there, check that the search box has the `data-post-info` attribute in the page source.
- **If the file loaded but there are still no dates,** the URLs don't match. Compare a result's `pageUrl` with the keys in the file. The most likely cause is that your `[search]` includes have pages that the `where` in the template doesn't.
- **"Could not load post dates and categories" in the console** means the file didn't load. Search still works, just without the dates.

## Wrap Up

Hugo's built-in search doesn't have a setting for the date or categories yet, but it only took a few lines in the template to build them into their own file, a few more in the JavaScript to show them, and a header rule so browsers only download the file when it changes.

If you want to read more, the Hugo docs cover [resources.FromString](https://gohugo.io/functions/resources/fromstring/), [fingerprint](https://gohugo.io/functions/resources/fingerprint/), and [merge](https://gohugo.io/functions/collections/merge/), and Netlify's docs cover [custom headers](https://docs.netlify.com/manage/routing/headers/). You can also [try the search on this blog](/search/).
