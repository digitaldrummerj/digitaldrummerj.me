---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-23T13:00:00Z
draft: false
title: "T3 Code: Using Threads"
url: '/t3-code-threads'
series: ["Using T3 Code"]
toc: true
tocEnd: 3
---

Threads are where the work happens in T3 Code. Every conversation with an agent is a thread, and once you get going, you end up with a lot of them. Some need to work together, and some need to be cleaned up when they are done.

In this post I am going to cover how to get your threads talking to each other and why you need to settle (clean up) your threads. {{< ifpublished url="/t3-code-guest-links" else="Sharing a thread with someone else gets its own upcoming post." >}}Sharing a thread with someone else has its own post, [Sharing a Thread with Guest Links](/t3-code-guest-links).{{< /ifpublished >}}

<!--more-->

## Getting Your Threads to Talk to Each Other

When you run your coding agents in terminal windows, each one is its own island. Multiple instances have no clue what the other agent is doing and they will step on each other.  There is no way to switch between agent platforms in the middle of a thread other than you copy and paste between windows and hope you grabbed everything.  

In T3 Code, threads can talk to each other. An agent can read another thread, send it a message, start new threads, and hand off work to a helper running a different model or even different computer.

### Why Get Threads Talking?

Here is how I use it:

- **A second opinion.** Have a different model review the changes from the current thread. Different models catch different mistakes.
- **Split up a big task.** Have one thread start several others, each one working on its own piece in its own worktree, and pull the results back together.
- **Keep the main thread focused.** Send research or a long-running investigation off to a helper so the main thread's context window doesn't fill up with it.
- **Coordinate work.** Let the thread changing the API tell the thread working on the front end what changed.
- **Use your other machines.** With {{< postlink "/t3-code-linked-environments" >}}linked environments{{< /postlink >}}, a thread on your laptop can hand work to a machine with more horsepower.

### Point an Agent at Another Thread

The easiest way to share context is to reference another thread right in your message.

- Type **@** in the composer and start typing the other thread's title. Pick it from the list.
- Drag a thread from the sidebar onto the composer.
- Right-click, select Copy Link and paste the link into the thread.

> The agent doesn't get the whole other thread stuffed into its context. It reads the thread when it needs it.

### Send Work to a Subagent or Another Model

You can ask the agent to hand a task off to a **subagent**. In T3 Code, a delegated subagent is a full thread of its own. You can open it, watch it work, and even type into it. It can:

- Use a different model or provider than the parent thread.
- Work in its own git worktree so it doesn't touch the parent's files.
- Run on one of your linked machines.

To pick the model, type **@** followed by the model's name in your message. The thread keeps its own model, and only the delegated work uses the one you named.

```text
have model:codex/gpt-6.3-astra review the changes on this branch for bugs and report back before we commit
```

> When you paste the above text into T3, it will pick up the actual model as long as it is enabled.  The same way that doing an @ and selecting the model does.  

```text
Delegate writing the unit tests for the new parser to a subagent in its own worktree while we keep working on the UI.
```

A few rules keep this safe:

- A subagent never gets more permissions than the thread that started it.
- Clicking **Stop** on the parent thread also stops its subagents.

## Settling Your Threads and Why You Need to Settle Them

Once you get going with T3 Code, threads pile up fast. A quick question here, a bug fix there, a couple of subagents doing reviews, and before you know it your sidebar is a wall of threads and you can't find the ones you are actually working on.

That is what **settling** is for. Settling a thread tells T3 Code "we are done working on this thread." 

When you settle a thread:

- **It moves to the Settled section** of the sidebar, so your **Active** section only shows the work in progress.
- **It stays searchable.** Settled threads still show up when you search from the command palette.
- **Any new message brings it back.** Send it a message, or have another thread send it one, and it becomes active again with its full history.
- **Idle terminals are closed.**
- **Scripts marked `stopOnSettle` are stopped.** That dev server you left running for this thread gets shut down.
- **Scripts marked `runOnSettle` are run.** This is a great place for clean-up commands.
- **Watching its pull request stops.**
- **It isn't restarted after an update or reboot.** T3 Code automatically resumes active threads after a restart, but it leaves settled threads alone.

Settling also helps with disk space. If you turn on worktree cleanup under **Settings** -> **Worktrees** -> **Cleanup**, one of the triggers is "days after settlement," so the worktrees of settled threads get cleaned up for you.

### Settle vs. Snooze vs. Archive

T3 Code has three ways to get a thread out of your way, and they do different things.

| Action | When to use it | What happens |
| --- | --- | --- |
| **Settle** (most used)| The task is done | Moves to **Settled**, stays searchable, and any new message brings it back |
| **Snooze** | You want to come back to it later | Hidden until the time you pick, but it keeps working in the background and wakes up early for approvals, questions, errors, or new messages |
| **Archive** | You never want to see it again | Leaves the sidebar and search, lives in **Settings** -> **Archive**, and refuses new messages until you unarchive it |

### Settle Threads Manually

You can also settle threads yourself to clear them out of the way before T3 Code's automatic settling runs:

- **The Settle button.** Rollover the thread in the left sidebar and click the checkmark icon
- **The thread menu.** Right click on the thread and select **Settle thread**.
- **The keyboard.** Press **Cmd+Shift+S** on macOS or **Ctrl+Shift+S** on Windows. It toggles, so pressing it on a settled thread un-settles it.

Settled the wrong thread? Find the thread in the settled section, rollover it and click the un-settle icon or click on the thread and press Press **Cmd+Shift+S** on macOS or **Ctrl+Shift+S** on Windows.

### Let T3 Code Settle Threads Automatically

Settling by hand works, but letting T3 Code do it for you is better. The auto-settle settings are under **Settings** -> **Threads** -> **Auto-settle**.

| Setting | Default | What it does |
| --- | --- | --- |
| **Auto-settle merged threads** | On | Settles a thread when its pull request is merged. Closed pull requests settle too. |
| **Auto-settle inactive threads** | On | Settles a thread after it has been inactive for a while. |
| **Days of inactivity before auto-settle** | 7 | How long a thread has to be inactive. You can pick anywhere from 1 to 90 days. |
| **Keep threads with a PR** | Off | Inactivity no longer settles a thread that has a pull request. Merging or closing the PR still does. |

As I mentioned when I [set up T3 Code](/t3-code-setup#auto-settle), I turn on **Keep threads with a PR**. A pull request that is waiting on a review can easily sit for a week, and I want those threads in front of me until the PR is merged or closed.

A few more things to know:

- **Settings can differ by project and machine.** Pick all projects or a single project and then a single environment or **All environments** at the top of the page.  You typically will want to have all projects and all environments so you are consistent between projects as it makes your life way easier.
- **Auto-settle runs on the machine itself**, so it keeps working even when your apps are closed.
- **Busy threads are never auto-settled.** A thread that is working, waiting on an approval or a question from you, waiting on background work, or watching a pull request stays where it is.
- **Exempt a single thread.** Open the thread's then the command pallete and set **Auto-settle behavior** to **Never**. Set it back to **Follow settings** to undo it.

### Run Scripts When a Thread Settles

If your project has a [`t3.json`](https://t3.codes/docs/t3-json), you can hook into settling.

```json
{
  "$schema": "https://t3.codes/schema/t3.json",
  "scripts": [
    {
      "name": "Dev",
      "command": "npm run dev",
      "icon": "play",
      "stopOnSettle": true
    },
    {
      "name": "Clean",
      "command": "npm run clean",
      "icon": "build",
      "runOnSettle": true
    }
  ]
}
```

- **`stopOnSettle`** stops the dev server when the thread settles, so you don't end up with a dozen of them fighting over ports.
- **`runOnSettle`** runs a clean-up command in the thread's worktree when it settles, like deleting build output to get your disk space back.

## Wrapping Up

Threads are where all of the work in T3 Code happens. Get them talking to each other for a second opinion or to split up a big job, and settle them when you are done so your sidebar only shows the work in progress.
