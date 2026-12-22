---
categories: ["AI", "t3 code", "developer tools", "tailscale"]
published: 2026-12-11T13:00:00Z
draft: true
title: "T3 Code: Linking Multiple Machines Together"
url: '/t3-code-linked-environments'
series: ["Setting Up T3 Code"]
toc: true
---

T3 Code is great on a single computer, but linking your machines together is where it really pulls away from the vendor apps. Once your machines are linked, every thread on every machine shows up in one sidebar, and your agents can start, message, and hand off work to threads running on your other machines.

In this post I am going to walk through how I link my machines together: running T3 Code as a background service on the machines I don't sit in front of, pairing them with the desktop app, configuring them from the desktop app, linking them so the agents can work across all of them, and how I decide which machine each thread runs on.

<!--more-->

## What You Get When Your Machines Are Linked

- You see the threads from all of your machines in one place.
- An agent on one machine can start, message, and hand work off to threads on another machine. I cover it in [Work with Threads Across Your Machines](#work-with-threads-across-your-machines).
- You can move a thread, including its uncommitted changes, to another machine with **Continue on another machine**. This is great when you need to shut the laptop and want the work to keep going on your desktop. I cover it in [Move a Thread to Another Machine](#move-a-thread-to-another-machine).

You only need the T3 Code desktop app installed on the machines that you physically sit in front of and work with T3 Code on. For me, that is my main desktop that I use when I am in the office and my travel laptop. The rest of your machines don't need the desktop app installed at all. They run T3 Code as a background service, and you configure them and sign in to their providers from the desktop app.

## Prerequisites

Before you start, you need:

1. **The T3 Code desktop app installed and configured** on the machine you sit in front of. See [the first post in this series](/t3-code-setup).
1. **Tailscale** installed and connected on every machine, with MagicDNS and HTTPS certificates turned on for your tailnet. See [Tailscale: Securely Connect All of Your Machines](/tailscale-setup) for how I set up Tailscale, and read the note about machine names before you turn on HTTPS certificates.

### T3 Connect or Tailscale?

T3 Code has two ways to connect your machines:

- **T3 Connect** is T3 Code's own service. You sign in, and it connects your machines through a secure tunnel without any extra software. A free account can link up to **3 machines** (your phones and browsers don't count). Linking a paid T3 Chat account raises that to 10 on Pro or 100 on Premier.
- **Tailscale** connects the machines over your own tailnet using each machine's MagicDNS name and Tailscale HTTPS certificate. There is no machine limit, and it doesn't depend on T3's service being up.

I have more than 3 machines, so I link everything over Tailscale, and that is what the rest of this post covers. A couple of features, like {{< postlink "/t3-code-guest-links" >}}guest links{{< /postlink >}} and mobile push notifications, still need T3 Connect, so you may end up using both.

{{< alert class="warning" >}}
**Note:** T3 Code only accepts a link over `https`, or over plain `http` to a Tailscale `*.ts.net` name. Plain LAN IP addresses and `100.x.y.z` Tailscale IP addresses are refused, because the link's credentials would be sent unencrypted. This is why every machine needs Tailscale with MagicDNS and HTTPS certificates turned on.
{{</alert>}}

## Set Up the Service on Each Background Machine

Do these steps on every machine that will run the T3 service. These machines don't need the desktop app installed.

1. Install Node. I use [fnm](https://github.com/schniz/fnm) so I can switch between Node versions.

    **macOS**

    ```shell
    brew install fnm
    ```

    **Windows**

    ```powershell
    winget install Schniz.fnm
    ```

1. [Set up your shell for fnm](https://github.com/schniz/fnm#shell-setup).
1. Install Node 26, use it, and make it the default.

    ```shell
    fnm install 26
    fnm use 26
    fnm default 26
    ```

1. Install the T3 service.

    ```shell
    npx t3 service install
    ```

1. Create `~/.t3/service.env` with the following lines.

    ```text
    T3CODE_LAN=true
    T3CODE_HOST=0.0.0.0
    T3CODE_TAILSCALE_SERVE=true
    ```

    If you want to turn off telemetry on this machine, add this line too. The background service doesn't read your shell profile, so the steps in [Disable Telemetry](/t3-code-setup#disable-telemetry) don't work here. `service.env` is where the service gets its [environment variables](https://t3.codes/docs/background-service#configure-the-service-environment).

    ```text
    T3CODE_TELEMETRY_ENABLED=false
    ```

1. Start the service.

    ```shell
    npx t3 up --lan
    ```

    If you change `service.env` later, run `npx t3 service restart` to pick up the changes.

1. Rinse and repeat for each machine that you won't be sitting in front of.

## Pair the Machines

1. On each background machine, create a pairing URL. This is a single-use token.

    ```shell
    npx t3 pair --tailscale
    ```

1. On the machine running the T3 Code desktop app:
    1. Go to **Settings**.
    1. Click on **Connections** -> **Environments**.
    1. Click **+ Add Environment**.

        ![T3 Code Environments page with the Add environment button highlighted and machine names blurred](/images/t3-code/settings-environments-add.png)

    1. Leave **Remote link** selected and paste the pairing URL into the **Host** field. Pasting the full URL fills in both the host and the pairing code for you.
    1. Click **Add Environment**.

        ![T3 Code Add Environment dialog with Remote link selected and the Host and Pairing code fields](/images/t3-code/add-environment.png)

1. Repeat the previous 2 steps for each background machine.

{{< alert class="warning" >}}
**Note:** Treat pairing URLs and codes like passwords. Don't paste them anywhere that gets logged or shared.
{{</alert>}}

## Configure the Background Machines from the Desktop App

Once a background machine is paired, you configure it from the desktop app. The settings apply to whichever machine is selected at the top of **Settings**, and provider installs and sign-ins happen on that machine, not the one you are sitting at.

1. On the machine running the T3 Code desktop app, go to **Settings**.
1. At the top of the settings, select the background machine.
1. Click on **Labs** and turn on **Linked environments**. Both machines need this before you can link them.
1. Click on **Providers** and add your providers like you did in [Connect Your AI Providers](/t3-code-setup#settings-connect-your-ai-providers). If the provider's CLI is missing on the background machine, T3 Code installs it for you.
1. Sign in when T3 Code asks you to. Since you are signing in from another machine, the sign-in uses a code:
    - **Claude**: After you sign in at claude.ai, it shows you a code to paste into T3 Code.
    - **Codex**: T3 Code shows you a code to enter on OpenAI's sign-in page. The first time, you have to turn on device code sign-in in your ChatGPT security settings.
1. Click on **Threads** and pick the default **Permissions** for new threads on that machine. I explain the options in [Permission Modes](#permission-modes) below.
1. Change any of the other settings from [the first post](/t3-code-setup) that you want on that machine too.
1. Repeat for each background machine.

### Permission Modes

A permission mode controls when an agent has to stop and ask you before it runs a command or changes a file. There are four of them:

| Mode | What the agent does |
| --- | --- |
| **Supervised** | Asks you before every command and file change. |
| **Auto-accept edits** | Edits files without asking, but can still ask before running commands. |
| **Auto** | Lets the provider's own safety review approve the routine actions and only asks you about the risky ones. |
| **Full access** | Runs commands and edits files without asking. |

Whichever mode you pick, the agent can still ask you clarifying questions. Not every provider supports every mode, and a provider that doesn't support the one you picked falls back to asking you.

The default for new threads is a setting on **each machine**, not on the desktop app, and it starts out as **Full access**. That matters on the background machines, since you aren't sitting in front of them to watch what the agent is doing. If you want a machine to ask first, change it on that machine. To change every machine at once, select **All environments** at the top of the settings instead of a single machine.

You can also change the mode for a single thread from the composer with **Cmd+Shift+A** (Mac) or **Ctrl+Shift+A** (Windows), or from the **Permissions** menu in the model picker.

I use **Full access** on all of my machines. If you are not comfortable with that, **Auto** only stops to ask about the risky actions, so it interrupts you far less than **Supervised**.

## Link the Machines

Pairing lets the desktop app talk to the machine. Linking is what lets the **agents** on one machine work with threads on another.

1. On the machine running the T3 Code desktop app:
    1. Go to **Settings** -> **Labs** and turn on **Linked environments**. I leave this off until I am ready to link machines.

        ![T3 Code Labs settings with Linked environments turned on](/images/t3-code/settings-labs-linked-environments.png)

    1. Click on **Connections** -> **Environments**.
    1. Scroll down to the **Linked environments** section for each machine and click **Link several...**.

        ![T3 Code Linked environments section with the Link several button highlighted and machine names blurred](/images/t3-code/settings-environments-link-several.png)

    1. Click **Select all**.
    1. Under **What agents here may do there**, select the permission level. These are the same as the [permission modes](#permission-modes), plus a read-only level. An agent working on another machine never gets more than the link's level or its own thread's permission mode, whichever is lower.
    1. Check the **link back** checkbox (if it shows).
    1. Click the **Link** button.

        ![T3 Code Link several machines dialog with machine names blurred](/images/t3-code/link-several.png)

Links are one way, so if the link back checkbox didn't show up, you need to link each background machine back to the desktop machine from the command line.

1. On the machine running the T3 Code desktop app, create a pairing code. It is single use, so create a new one for each background machine.

    ```shell
    npx t3 pair --tailscale
    ```

1. On each background machine, run the following command with the desktop machine's Tailscale HTTPS URL and the pairing code.

    ```shell
    npx t3 environment link <tailscale https url> --pairing-code <token> --access <access-option>
    ```

    The access options are:

    - `read-only`
    - `approval-required`
    - `auto-accept-edits`
    - `auto`
    - `full-access` (this is the one I normally use)

    The default is `approval-required`. With anything less than `full-access`, agents can only change the threads on the other machine that they started themselves.

A few things to know about links:

- **Links are one way.** Linking machine A to machine B lets the agents on A work on B, not the other way around. That is why you want the link back.
- **Links don't chain.** If A is linked to B and B is linked to C, the agents on A still can't reach C. Link every machine to every machine you want it to work with.
- **Unused links expire.** A link that isn't used for 30 days expires, and you have to link the machines again. To remove a link on purpose, see {{< postlink "/t3-code-remove-linked-environments" >}}Removing Linked Environments and Revoking Connections{{< /postlink >}}.

## Work with Threads Across Your Machines

Now that your machines are linked, your agents can list, read, message, and start threads on the other machine, or delegate a task to it. {{< ifpublished "/t3-code-threads" >}}Everything in [Getting Your Threads to Talk to Each Other](/t3-code-threads#getting-your-threads-to-talk-to-each-other) works across machines too.{{< /ifpublished >}}

Type **@** and then the machine name and select it.  Then type up what you want to happen on that machine and T3 Code will kick off work on that machine.

> How much an agent can do on the other machine depends on the access level you picked in [Link the Machines](#link-the-machines). You can always read a linked machine's threads in the right panel, and click **Connect to interact** to work in them yourself.

## Deciding Which Machine to Run a Thread On

With more than one machine to choose from, every new thread comes with a question: which machine should it run on? Your laptop is right in front of you, but the desktop in the office has more horsepower, and the always-on machine in the corner never goes to sleep.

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

Only machines that have the project are useful here. If you pick a machine that doesn't have a copy of the project, T3 Code tells you **This project has no checkout on this environment**. Clone or add the project on that machine first. See [Your First Project](/t3-code-projects).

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

With your machines linked, T3 Code becomes one control panel for every computer you own. You can start a thread on whichever machine makes the most sense, move it when you need to, and let your agents hand work to each other across machines.

## References

- [Tailscale: Securely Connect All of Your Machines](/tailscale-setup)
- [T3 Code Install](https://t3.codes/docs/install)
- [T3 Code Remote Access](https://t3.codes/docs/remote-access)
- [T3 Code Running in the Background](https://t3.codes/docs/background-service)
- [T3 Code Permission Modes](https://t3.codes/docs/permission-modes)
- [T3 Code Settings and Project Overrides](https://t3.codes/docs/project-settings)
- [T3 Code Keybindings](https://t3.codes/docs/keybindings)
- [Tailscale HTTPS Certificates](https://tailscale.com/docs/how-to/set-up-https-certificates)
