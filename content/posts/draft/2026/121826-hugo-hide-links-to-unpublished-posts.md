---
categories: ["blogging", "hugo"]
published: 2026-12-18T13:00:00Z
draft: true
title: "Hugo - Hide Links to Posts That Aren't Published Yet"
url: '/hugo-hide-links-to-unpublished-posts'
series: ['Blogging With Hugo']
toc: true
---

When I write a series, I write all of the posts up front and schedule them to publish a day apart. The early posts link to the later ones: "Next up, Using Threads", "I cover this in Linking Multiple Machines Together", and so on.

With plain Markdown links, that is a problem. The day the first post goes live, every link in it to a later post is a 404. My old fix was to leave those links out and come back to add them as each post published, which I forgot to do more often than I would like to admit.

So I added two shortcodes to this blog that check whether the post they link to is published yet. Until it is, `postlink` shows its text without the link, and `ifpublished` hides its sentence or shows different wording. The first time the site builds after the other post goes live, the links turn on by themselves. There is nothing to edit on publish day.

<!--more-->

## How It Works

My production build already knows which posts are published. In the [preview site](/blog-preview-with-netlify) and [staging site](/blog-staging-with-netlify) posts, I set up production and staging to leave out draft posts and posts with a future date:

```toml
buildDrafts = false
buildFuture = false
```

That makes "is this post published?" the same question as "is this post part of this build?", and Hugo can answer that while it builds the page with the link on it.

Since Hugo is a static site generator, the site only changes when it builds, so something has to build the site on the day a post goes live. I use a daily scheduled build for that, which I cover in [Schedule Post with Hugo and Netlify](/hugo-scheduled-post). The same build that publishes a post turns on every link to it.

There are three files:

| File | What It Does |
| --- | --- |
| `layouts/partials/is-published.html` | Returns true when the post at a URL is part of this build. |
| `layouts/shortcodes/postlink.html` | A link in the middle of a sentence. Plain text until the post is published. |
| `layouts/shortcodes/ifpublished.html` | A whole sentence. Hidden, or different wording, until the post is published. |

## Create the is-published Partial

Both shortcodes need the same check, so it lives in a partial.

1. Create the file `layouts/partials/is-published.html`
1. Add the following to the file

    ```go-html-template
    {{- /*
      Returns true when the post at the given URL is part of this build.
      Pass the post's url front matter. A #section on the end is ignored.
    */ -}}
    {{- $url := index (split . "#") 0 -}}
    {{- $url = printf "/%s/" (strings.Trim $url "/") -}}
    {{- return gt (len (where site.RegularPages "RelPermalink" $url)) 0 -}}
    ```

Here is what each line does:

- `split . "#"` drops a `#section` off the end, so you can link to a heading in the other post.
- `strings.Trim` and `printf` turn `/t3-code-threads`, `t3-code-threads`, and `/t3-code-threads/` into `/t3-code-threads/`, which is how Hugo writes a page's `RelPermalink`.
- `where site.RegularPages "RelPermalink" $url` looks for a page in this build at that address. In a production build, draft and future posts aren't built, so they never match.
- `return` hands back true or false instead of HTML, which lets the shortcodes use the partial in an `if`.

The value you pass is the post's address, which on this blog is the `url` in its front matter, not its file name.

## Create the postlink Shortcode

`postlink` is for a link in the middle of a sentence, where the sentence reads fine with or without the link.

1. Create the file `layouts/shortcodes/postlink.html`
1. Add the following to the file

    ```go-html-template
    {{- /*
      A link to another post that shows as plain text until that post is published.
    */ -}}
    {{- $href := .Get 0 -}}
    {{- if partial "is-published.html" $href -}}
      {{- printf "[%s](%s)" .Inner $href | .Page.RenderString -}}
    {{- else -}}
      {{- .Inner | .Page.RenderString -}}
    {{- end -}}
    ```

The shortcode takes the URL as its only parameter, and the link text goes between the opening and closing tags (`.Inner`). If the post is published, it builds a Markdown link and renders it. If not, it renders only the text.

`.Page.RenderString` is there because a shortcode called with `{{</* */>}}` gets its inner text as-is. `RenderString` turns that Markdown into HTML, so the link text can still have **bold** or `code` in it.

**Using postlink:**

```markdown
T3 Code uses Tailscale to {{</* postlink "/t3-code-linked-environments" */>}}link multiple machines together{{</* /postlink */>}} so your agents can work across all of them.
```

A `#section` on the end works too:

```markdown
In T3 Code, {{</* postlink "/t3-code-projects#add-a-project" */>}}adding a new project{{</* /postlink */>}} can create the repository for you.
```

**What the reader sees:**

| Before the Post Is Published | After |
| --- | --- |
| T3 Code uses Tailscale to link multiple machines together so your agents can work across all of them. | T3 Code uses Tailscale to [link multiple machines together](/t3-code-linked-environments) so your agents can work across all of them. |

## Create the ifpublished Shortcode

`postlink` leaves the words in place, but sometimes the whole sentence needs to go. A "Next up, Using Threads." at the end of a post with no link to click is worse than no sentence at all. That is what `ifpublished` is for.

1. Create the file `layouts/shortcodes/ifpublished.html`
1. Add the following to the file

    ```go-html-template
    {{- /*
      Shows its content only once the post at the given URL is published.
      The optional "else" shows different wording until then.
    */ -}}
    {{- $url := "" -}}
    {{- if .IsNamedParams }}{{ $url = .Get "url" }}{{ else }}{{ $url = .Get 0 }}{{ end -}}
    {{- if partial "is-published.html" $url -}}
      {{- .Inner | .Page.RenderString -}}
    {{- else -}}
      {{- with .Get "else" }}{{ . | $.Page.RenderString }}{{ end -}}
    {{- end -}}
    ```

A few things to point out:

- `.IsNamedParams` lets you pass the URL either on its own (`"/t3-code-threads"`) or by name (`url="/t3-code-threads"`).
- Hugo doesn't let one shortcode call mix the two styles. Once you add `else`, you have to use `url=` too, or Hugo stops the build with "Cannot mix named and positional parameters".
- Inside `with`, the dot changes to the `else` text, so the page has to come from `$.Page`.

**Using ifpublished:**

The short version hides the sentence until the post is out. The link inside is a regular Markdown link, since the shortcode only shows it once the post is live:

```markdown
{{</* ifpublished "/t3-code-threads" */>}}Next up, [Using Threads](/t3-code-threads).{{</* /ifpublished */>}}
```

Add `else` to show different wording until the post is published:

```markdown
{{</* ifpublished url="/t3-code-linked-environments" else="More on that in an upcoming post on linking multiple machines together." */>}}More on that in [Linking Multiple Machines Together](/t3-code-linked-environments).{{</* /ifpublished */>}}
```

**What the reader sees:**

| Before the Post Is Published | After |
| --- | --- |
| More on that in an upcoming post on linking multiple machines together. | More on that in [Linking Multiple Machines Together](/t3-code-linked-environments). |

You can also put a `postlink` inside an `ifpublished`. I do that when a sentence names two posts that come out on different days:

```markdown
{{</* ifpublished "/ghostty-terminal" */>}}Next up is the [Ghostty terminal](/ghostty-terminal), and then how I keep it all in sync with {{</* postlink "/chezmoi-dotfiles" */>}}chezmoi{{</* /postlink */>}}.{{</* /ifpublished */>}}
```

The sentence shows up once the Ghostty post is live, and "chezmoi" turns into a link once the chezmoi post is live.

## Which One to Use

| What You Are Writing | Use | Example |
| --- | --- | --- |
| A link on a phrase that reads fine without the link | `postlink` | "...uses Tailscale to link multiple machines together so..." |
| A sentence that only makes sense once the post is out | `ifpublished` | "Next up, Using Threads." |
| A sentence where the link text is the other post's title | `ifpublished` with `else` | "I cover this in Linking Multiple Machines Together." |

I got the last row wrong at first. I used `postlink` on post titles, so before the post came out, readers saw "More on that in Linking Multiple Machines Together." with no link and no way to find it. A title without a link reads like a broken reference. Now I wrap those sentences in `ifpublished` with an `else` that says "in an upcoming post on ..." instead.

## Test It Locally

`hugo server` runs the development environment, and my `config/_default/config.toml` has `buildDrafts = true` and `buildFuture = true` so I can see my drafts while I write. That means every post counts as published locally, and every `postlink` and `ifpublished` shows its link.

To see what readers see today, turn drafts and future posts off for that run:

```bash
hugo server --buildDrafts=false --buildFuture=false
```

Command line flags win over the config file, so this builds the same set of posts that production does. Your drafts are left out too, so use it to check the posts that are already live.

`hugo` on its own, the build command, uses the production environment by default, so a plain `hugo` build already hides the links the same way the live site does.

## Things to Know

- **Links only change when the site builds.** If nothing builds the site after a post's publish date, the links to it stay off. Make sure your scheduled build runs at or after the time your posts publish.
- **Pass the URL, not the file name.** The partial compares against the address Hugo gives the page, so use the post's `url` front matter, or whatever your permalinks setting turns its file name into.
- **The URL in the shortcode is the only one checked.** `ifpublished` doesn't look at the links inside it. If you copy and paste a sentence and only change one of the URLs, the sentence shows up on the wrong day.
- **A `#section` isn't checked.** The partial only checks that the post is published, not that the heading exists. If you rename a heading, update the links to it.

## Wrap Up

Now I write a whole series at once, link the posts to each other as I go, and schedule them. Each post goes out with live links only to posts that are already published, and the rest of the links turn on by themselves on the day each post publishes.

You can read more about [calling partials](https://gohugo.io/functions/partials/include/), [returning a value from a partial](https://gohugo.io/functions/go-template/return/), and [shortcode templates](https://gohugo.io/templates/shortcode/) in the Hugo docs.
