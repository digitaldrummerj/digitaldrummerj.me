---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-09T13:00:00Z
draft: true
title: "T3 Code: Using Threads"
url: '/t3-code-threads'
series: ["Using T3 Code"]
toc: true
---

Threads are where the work happens in T3 Code. Every conversation with an agent is a thread, and once you get going, you end up with a lot of them. Some need to work together, some need to be cleaned up when they are done, some you want to show to someone else, and once you have more than one machine, every one of them needs a place to run.

In this post I am going to cover how to get your threads talking to each other, why you need to settle your threads, how to share a thread with a guest, and how to decide which machine a thread runs on.

<!--more-->

## Getting Your Threads to Talk to Each Other

When you run coding agents in separate terminal windows, each one is an island. If you want Codex to review what Claude just wrote, you copy and paste between windows and hope you grabbed everything.

In T3 Code, threads can talk to each other. An agent can read another thread, send it a message, start new threads, and hand off work to a helper running a different model, and it can do all of that across your linked machines too.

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
- Paste a link to the thread.

The agent doesn't get the whole other thread stuffed into its context. It reads the thread when it needs it. For example:

```text
Read @Fix login redirect and make the same change in the admin app.
```

### Have the Agent Delegate Work

You can ask the agent to hand a task off to a **subagent**. In T3 Code, a delegated subagent is a full thread of its own. You can open it, watch it work, and even type into it. It can:

- Use a different model or provider than the parent thread.
- Work in its own git worktree so it doesn't touch the parent's files.
- Run on one of your linked machines.

To pick the model, type **@** followed by the model's name in your message. The thread keeps its own model, and only the delegated work uses the one you named.

```text
Have @opus review the changes on this branch for bugs and report back before we commit.
```

```text
Delegate writing the unit tests for the new parser to a subagent in its own worktree while we keep working on the UI.
```

A few rules keep this safe:

- A subagent never gets more permissions than the thread that started it.
- Clicking **Stop** on the parent thread also stops its subagents.

### Send Messages Between Threads

Beyond delegating, T3 Code gives agents tools to work with any of your threads. You don't call these tools yourself. You just ask in plain English and the agent picks the right one. Your agent can:

- **List and search** your threads, including the settled ones.
- **Read** another thread to see what it did.
- **Send a message** to another thread, either queued until its current turn finishes or steered into the turn it is already working on.
- **Wait** for another thread to finish.
- **Start new threads**, up to 20 at a time.
- **Pin, snooze, settle, or archive** threads.

Some examples of what I type:

```text
Tell the "API refactor" thread that the user endpoint now returns a list and wait for it to finish updating.
```

```text
Start one new thread in a worktree for each of the 4 failing test files, then let me know when they are all done.
```

```text
Check what the "Upgrade Hugo" thread changed and summarize it for me.
```

{{< alert class="warning" >}}
**Note:** An agent can't give another thread broader permissions than its own. If your thread is in an approval mode, the threads it starts or messages ask for approval too.
{{</alert>}}

### Across Your Linked Machines

Everything above also works across machines once you {{< postlink "/t3-code-linked-environments" >}}link them together{{< /postlink >}}. Turn on **Linked environments** in Labs on both machines and link them, and your agents can list, read, message, and start threads on the other machine, or delegate a task to it.

```text
Delegate the full test suite run to my office desktop and tell me the results.
```

How much an agent can do on the other machine depends on the access level you picked when you linked them. With anything less than **Full access**, the agent can only change the threads it started on that machine. You can always read a linked machine's threads in the right panel, and click **Connect to interact** to work in them yourself.

### From the Command Line

The `t3` command line tool can also start and message threads, which is handy for scripts or for agents running outside T3 Code. Run this to see the options:

```shell
npx t3 thread --help
```

The subcommands are `start`, `send`, `show`, and `list`, with options like `--wait` to wait for the thread to finish and `--json` for output a script can read.

### Prompt Links

A prompt link opens T3 Code with a new thread and a prompt filled in, but it never sends the prompt for you. You can add the repository and model to the link too. I use these to share a ready-to-go prompt with a teammate, or to put a "fix this with T3 Code" link in a README or issue.

To create one from what you have typed in the composer, open the command palette and pick **Copy prompt link**. You can also click **Copy prompt link** on a message you already sent.

## Why You Need to Settle Your Threads

Once you get going with T3 Code, threads pile up fast. A quick question here, a bug fix there, a couple of subagents doing reviews, and before you know it your sidebar is a wall of threads and you can't find the ones you are actually working on.

That is what **settling** is for. Settling a thread tells T3 Code "this is done for now." It moves the thread out of the way, and it also cleans up after it: closing terminals, stopping dev servers, and freeing up disk space.

### What Settling Does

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
| **Settle** | The task is done for now | Moves to **Settled**, stays searchable, and any new message brings it back |
| **Snooze** | You want to come back to it later | Hidden until the time you pick, but it keeps working in the background and wakes up early for approvals, questions, errors, or new messages |
| **Archive** | You never want to see it again | Leaves the sidebar and search, lives in **Settings** -> **Archive**, and refuses new messages until you unarchive it |

Most of the time, settle is the one you want.

{{< alert class="warning" >}}
**Note:** If a scheduled task sends messages to a thread, settle that thread instead of archiving it. An archived thread refuses new messages, so the scheduled runs fail.
{{</alert>}}

### Settle Threads Manually

There are several ways to settle a thread yourself:

- **The Settle button.** Click **Settle** on the thread's row in the sidebar.
- **The thread menu.** Open the thread's menu and click **Settle thread**.
- **The keyboard.** Press **Cmd+Shift+S** on macOS or **Ctrl+Shift+S** on Windows. It toggles, so pressing it on a settled thread un-settles it.
- **Several at once.** Select multiple threads in the sidebar, open the menu, and click **Settle** with the number of threads you selected.
- **Drag to settle.** Press on a thread's **Settle** button and drag up or down to settle every thread you drag across. Press **Esc** to cancel.
- **Ask the agent.** Tell the agent "settle this thread when you are done." It settles the thread when its turn ends. You can also ask it to settle other threads, like "settle all of the review threads that are finished."

Settled the wrong thread? A toast pops up for 5 seconds with an undo, or press **Cmd+Z** (**Ctrl+Z** on Windows).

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

- **Settings can differ by machine.** Pick a single environment or **All environments** at the top of the page. A project can override them too.
- **Auto-settle runs on the machine itself**, so it keeps working even when your apps are closed.
- **Busy threads are never auto-settled.** A thread that is working, waiting on an approval or a question from you, waiting on background work, or watching a pull request stays where it is.
- **Exempt a single thread.** Open the thread's menu and set **Auto-settle behavior** to **Never**. Set it back to **Follow settings** to undo it.

### Run Scripts When a Thread Settles

If your project has a [`t3.json`](/t3-code-projects#configure-a-project-with-t3json), you can hook into settling.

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

### Find and Un-settle a Thread

- Expand the **Settled** section at the bottom of the sidebar.
- Search for it from the command palette. Settled threads are included.

To bring it back, do any of these:

- Send it a message.
- Open the thread's menu and click **Un-settle thread**.
- Press **Cmd+Shift+S** (**Ctrl+Shift+S** on Windows).

## Sharing a Thread with Guest Links

Sometimes you want someone else to see what your agent is doing. Maybe you are pairing with a teammate, showing a client how a fix is coming along, or getting help from a friend who knows the code better than you do. Screen sharing works, but it ties up your screen and the other person can only watch.

T3 Code's **guest links** let you share a single thread with someone in their browser. They don't need an account or T3 Code installed. They watch the thread live as the agent works, and they can even send messages, which wait for you to approve them before anything runs.

### What You Need

Guest links have two requirements on the machine that runs the thread:

1. **Guest links turned on.** Go to **Settings** -> **Labs** and turn on **Guest links**. I leave this off until I want to share a thread.

    ![T3 Code Labs settings with Guest links turned on](/images/t3-code/settings-labs-guest-links.png)

1. **T3 Connect signed in and turned on.** Your guest's browser reaches the thread through T3 Connect, so the machine has to be signed in to T3 Connect, with T3 Connect turned on under **Settings** -> **Sharing & access**, and it has to stay online while your guest is using the link.

{{< alert class="warning" >}}
**Note:** Guest links need T3 Connect even if you {{< postlink "/t3-code-linked-environments" >}}link your machines together over Tailscale{{< /postlink >}}. Your guest isn't on your tailnet, so Tailscale can't get them to your thread.
{{</alert>}}

### Create a Guest Link

1. Open the thread you want to share.
1. Open the thread's menu, or the command palette, and click **Share with guest**. On the phone app, long-press the thread.
1. Click **Create link**.
1. Click **Copy** and send the link to the person you are sharing with.
1. Click **Done**.

A few things to know about the link:

- **It is for one person.** The link works once, in one browser. If you need to share with someone else, create a new link, which ends the old one.
- **It expires in 24 hours.** After that your guest sees that the link expired, and you have to create a new one.

### What Your Guest Can See and Do

The guest sees the thread just like you do, live, as the agent works:

- Your messages and the agent's replies
- Files and images in the thread
- The agent's reasoning, plans, and questions
- Command output

Your guest can also send messages, with up to 4 attached files (10 MB total) per message.

What your guest **can't** do:

- See diffs or browse the files in your project
- Switch models
- Fork or revert the thread
- Answer the agent's approval requests or questions

{{< alert class="warning" >}}
**Note:** Your guest sees everything in the thread, including command output and the agent's reasoning. If the agent ever printed an API key, a password, or customer data in that thread, your guest can see it. Only share threads you are comfortable showing to someone else.
{{</alert>}}

### Approve or Dismiss Guest Messages

When your guest sends a message, nothing runs until you say so.

1. You get a **Guest request** notification, and the thread shows a **Request** pill in the sidebar.
1. Open the thread. The guest's message is waiting at the end of the thread.
1. Read the message and look at any attached files.
1. Click **Send** to run it, or **Dismiss** to throw it away.

When you click **Send**, the message runs as a normal turn using the thread's current permission mode. If the thread is set to **Full access**, the agent does whatever the message asks without checking with you again, so read it carefully before you send it.

If the thread was settled, a guest message brings it back to active.

### Stop Sharing

Click **Stop sharing** at any time to end the link immediately. The link also ends when you:

- Archive the thread.
- Create a new guest link for the thread.
- Unlink the machine from T3 Connect.
- Turn off **Guest links** in Labs, which stops every guest link on that machine.

Dismissing a message or ending the link also deletes any files your guest attached that you hadn't sent yet.

## Deciding Which Machine to Run a Thread On

Once you {{< postlink "/t3-code-linked-environments" >}}link your machines together{{< /postlink >}}, every new thread comes with a question: which machine should it run on? Your laptop is right in front of you, but the desktop in the office has more horsepower, and the always-on machine in the corner never goes to sleep. If you only have one machine, you can skip this section.

The good news is that it is an easy choice once you know what actually runs where, and if you pick wrong, you can move the thread later.

### Where Does a Thread Actually Run?

The T3 Code app is just the window. The agent runs on the machine that has the project's folder, which T3 Code calls an **environment**. That means a thread uses that machine's:

- **Code.** The project folder, the branch that is checked out, and any uncommitted changes.
- **AI providers.** The Claude Code, Codex, or Copilot CLI installed and signed in on that machine.
- **Credentials.** Git, GitHub, and any cloud command line tools you are signed in to on that machine.
- **Tools and hardware.** The SDKs, build tools, CPU, memory, and disk on that machine.

If you open a thread from your laptop that runs on your desktop, the agent is running on the desktop. Your laptop is only showing it to you.

### Pick the Machine for a New Thread

When you start a new thread, use the **Run on** picker in the composer to choose the machine. You can also press **Cmd+Shift+H** (**Ctrl+Shift+H** on Windows) to open it. If you switch machines a lot, bind **Composer: Cycle Host** to a shortcut to step through them without opening the menu.

Only machines that have the project are useful here. If you pick a machine that doesn't have a copy of the project, T3 Code tells you **This project has no checkout on this environment**. Clone or add the project on that machine first. See [Setting Up Projects](/t3-code-projects).

### Let T3 Code Pick for You

If you have the same projects on several machines, T3 Code can pick the machine for you.

1. Go to **Settings** -> **Connections** -> **Environments**.
1. Turn on **Automatically balance load**.
1. Set each machine to **Prefer**, **Normal**, or **Manual only**.

New threads in projects that live on more than one machine then start on the machine with the most free CPU and memory, weighted by the preference you set. The **Run on** picker shows **Auto balance**. A machine set to **Manual only** only gets a thread when you pick it yourself.

This setting is per app, so you can turn it on in the desktop app and leave it off on your phone, for example.

### How I Decide

Here is the checklist I run through:

1. **Is the code there?** The project has to be checked out on that machine, ideally on the right branch.
1. **Are the providers set up there?** The model you want has to be installed and signed in on that machine.
1. **Are the credentials there?** If the agent needs to push, open a pull request, or talk to a cloud service, that machine needs to be signed in.
1. **Will the machine stay awake?** If I am about to close my laptop, a long-running thread belongs on an always-on machine instead.
1. **Does the task need a specific platform?** Anything with Xcode or the iOS Simulator needs a Mac. Anything that has to run on Windows needs a Windows machine.
1. **How heavy is it?** Big builds, test suites, and anything that spins up containers go to my most powerful machine so my laptop stays responsive. T3 Code also warns you when a machine is **Low on memory**, **Almost out of disk space**, or **Machine overloaded**.

If none of that matters for the task, I run it on whatever machine I am sitting at.

### Move a Thread to Another Machine

Picked the wrong machine, or need to leave? You can move a thread to another linked machine with **Continue on another machine**. It takes the conversation and the code with it, including commits you haven't pushed, uncommitted edits, and new files.

{{< alert class="warning" >}}
**Note:** **Continue on another machine** is newer than T3 Code 0.1.13. If you don't see it, update T3 Code.
{{</alert>}}

1. Wait for the thread to finish its current turn. The thread has to be idle to move.
1. Open the thread's menu, or the command palette, and click **Continue on another machine**.
1. Pick the machine.

If the project isn't on that machine yet, click **Add project and move** to clone it there as part of the move.

You can also just ask the agent:

```text
I need to wrap up for the day, move this thread to my office desktop.
```

The agent can't move the thread on its own. It shows you a card where you pick the machine and confirm, or decline. Once you accept, the agent finishes its reply, and then the thread moves and picks up where it left off.

After the move:

- The thread continues on the other machine in a new worktree.
- The copy on the original machine becomes read-only, with a link to open it on the new machine.

There are a few limits to know about:

- **Ignored files stay behind.** Files like `.env` aren't moved, so make sure the other machine has them.
- **Big moves need a push first.** If the changes are larger than 50 MB, T3 Code asks you to push the branch first.
- **No Git submodules.** Repositories with submodules can't be moved.
- **No Git LFS.** Repositories with Git LFS files stay on the original machine.
- **Conflicting branches are refused.** If the branch on the other machine has commits that this one doesn't, the move is refused and nothing changes on either machine.

## Wrapping Up

Threads are where all of the work in T3 Code happens. Get them talking to each other for a second opinion or to split up a big job, settle them when you are done so your sidebar only shows the work in progress, share one with a guest when you want someone else in the loop, and run each one on the machine that has the code, providers, and credentials it needs.

{{< ifpublished "/t3-code-open-in-vscode-ssh" >}}Next up, [Opening a Project in VS Code over SSH](/t3-code-open-in-vscode-ssh).{{< /ifpublished >}}

## References

- [T3 Code Subagents](https://github.com/pingdotgg/t3code/blob/main/docs/user/subagents.md)
- [T3 Code Composer](https://github.com/pingdotgg/t3code/blob/main/docs/user/composer.md)
- [T3 Code Prompt Links](https://github.com/pingdotgg/t3code/blob/main/docs/user/prompt-links.md)
- [T3 Code Outside Agents](https://github.com/pingdotgg/t3code/blob/main/docs/user/outside-agents.md)
- [T3 Code Thread Sidebar: Settle, Snooze, and Archive](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md#settle-snooze-and-archive)
- [T3 Code t3.json](https://github.com/pingdotgg/t3code/blob/main/docs/user/t3-json.md)
- [T3 Code Project Settings](https://github.com/pingdotgg/t3code/blob/main/docs/user/project-settings.md)
- [T3 Code Guest Links](https://github.com/pingdotgg/t3code/blob/main/docs/user/guest-links.md)
- [T3 Code Remote Access](https://github.com/pingdotgg/t3code/blob/main/docs/user/remote-access.md)
- [T3 Code Keybindings](https://github.com/pingdotgg/t3code/blob/main/docs/user/keybindings.md)
- [T3 Code Background Service](https://github.com/pingdotgg/t3code/blob/main/docs/user/background-service.md)
