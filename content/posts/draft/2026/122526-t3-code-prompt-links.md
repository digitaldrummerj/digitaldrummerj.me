---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-25T13:00:00Z
draft: true
title: "T3 Code: Sharing a Predefined Prompt with Prompt Links"
url: '/t3-code-prompt-links'
series: ["Using T3 Code"]
toc: true
tocEnd: 2
---

A prompt link opens T3 Code with a new thread and a prompt filled in, but it never sends the prompt for you. You can add the repository and model to the link too. I use these to share a ready-to-go prompt with a teammate.

<!--more-->

{{< alert class="warning" >}}Warning: The copy link does use the website https://app.t3.codes so don't put sensitive information in the prompt, just to be extra safe{{</alert>}}

## Create a Prompt Link

There are two ways to create a prompt link:

1. For a previously sent message in a thread there is a copy prompt link icon under the sent message (it is the link looking icon when you rollover the message)
1. Type a message in the composer, open the command palette (cmd+k on Mac / ctrl+k on Windows), and select **Copy Prompt Link** or **Copy Prompt Link with repo and model**.  This puts a link on your clipboard and you can send it to others.  When others open the link it with either open in T3 Code Desktop app or allow them to download T3 Code.

## What Happens When Someone Opens the Link

The link never sends the prompt, and it doesn't change the person's permission mode, branch, or worktree. It only opens a draft for them to read and send.

When someone opens the link, T3 Code asks whether to open it in the desktop or mobile app, in the browser, or to go to the download page. They can check **Remember my choice** to skip that question next time. Then:

- **Without a repository**, the prompt opens as a new thread that isn't in a project, on the last machine they used.
- **With a repository**, it opens in their most recent project for that repository. If they don't have it, T3 Code offers to **Clone** it or to **Use without project**.
- **With a model**, T3 Code uses that model if they have it set up. If they don't, it falls back to their default model and tells them.

## Build a Prompt Link by Hand

You can also write a prompt link yourself, which is handy for a "fix this with T3 Code" link in a README or an issue. Start with `https://app.t3.codes/new?` and add these settings, with an `&` between each one:

| Setting | What it does |
| --- | --- |
| `prompt` | The prompt text, up to 8,000 characters. |
| `repo` | The repository, as `owner/name` on GitHub or a repository URL. |
| `provider` | The provider, such as `claude` or `codex`. |
| `model` | The model for that provider. |
| `pr` | A pull request, as `owner/name/123` on GitHub or a pull request URL. It opens the thread for that pull request, or a new draft on its branch. With `pr`, the `prompt` is optional. |

The prompt has to be URL-encoded, so spaces become `%20`. For example:

```text
https://app.t3.codes/new?prompt=Fix%20the%20build&repo=owner/name&provider=codex&model=gpt-5.5
```

## Wrapping Up

Prompt links are an easy way to hand someone a ready-to-go prompt without them having to copy and paste it into the right project. They always get to read the prompt before anything runs.

## References

- [T3 Code Prompt Links](https://t3.codes/docs/prompt-links)
