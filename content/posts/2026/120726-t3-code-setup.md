---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-07T13:00:00Z
draft: false
title: "T3 Code: One Home for All of Your AI Coding Agents (and All of Your Machines)"
url: '/t3-code-setup'
series: ["Setting Up T3 Code"]
toc: true
tocEnd: 2
---

If you are using AI coding agents, you probably have more than one. Claude Code, Codex, Github Copilot and others in one or more terminals, and then the desktop apps for them open off to the side. Each one has its own window, its own history, and its own usage limits, and none of them know the others exist.

[T3 Code](https://t3.codes/) fixes that. It is a free, open source desktop app that gives every coding agent you already pay for one interface. It also links all of your machines together, so you can kick off work from your computer or phone and have it run the tasks on any of the computers you have linked.

In this post I am going to cover why I switched to T3 Code, why it is worth it even if you only have a single computer, and exactly how I installed and configured it and link my machines together.

I will be referencing Claude, Codex and Github Copilot in this article since those are the AI providers that I use but T3 Code will work with lots of other AI providers.

<!--more-->

## What Is T3 Code?

T3 Code calls itself "the open-source control plane for coding agents." In plain English, it is a single app that drives the AI coding agents installed on your computer: Claude Code, Codex, GitHub Copilot, Cursor, OpenCode, and more.

T3 Code is not another AI model and it does not sell you tokens. It runs the agent CLIs you have already installed and signed in to, using the subscriptions you already have. You get a better interface on top of them, plus some features that none of them have on their own.

It runs on macOS, Windows, and Linux. There are also iOS and Android apps.

### A Few Terms to Know

You will see these terms throughout this series:

- **Environment**: A machine running the T3 Code server. It is the machine that has your code and your agent CLIs on it. The desktop app, a browser, and the phone app are clients that connect to one or more environments. When you only have one computer, it is both the environment and the client.
- **Project**: A folder on an environment. It can be a single git repository, a folder with several repositories in it, or a plain folder.
- **Thread**: A conversation with an agent about one task. A thread works either in the project's current checkout or in its own git worktree, which is a separate copy of the repository on its own branch, so several agents can work on the same project without stepping on each other.
- **Permission mode**: How much an agent can do before it has to stop and ask you. You can set it for each thread, from asking before every command and file change all the way to full access.

## Why Use T3 Code?

Here is what sold me on it.

- **Every agent in one place.** All of your providers live in one sidebar. You can change models in the middle of a thread, or have Claude hand a task to Codex or hand off a thread to a different computer or have multiple threads communicate amongst themselves.
- **Your subscriptions, not theirs.** If you pay for Claude, ChatGPT, and GitHub Copilot, you get to use all three from one window without setting up API keys or paying for anything extra.
- **It runs the real agents.** T3 Code drives your actual install for Claude, Codex, etc, so your skills, plugins, MCP servers, and project instructions all come along. You are not giving up the CLI setup you have spent time tuning.
- **Built for code, not chat.** Threads are organized by project. Each thread can work in its own git worktree, and you can review the diff, commit, push, and open a pull request with one button.
- **Usage limits and context are always visible.** You can see how much of your usage limit and context window a thread has used without typing a command.
- **Walk away from your desk.** Start a thread at your desk and approve the next step from the phone app.
- **Multiple machines.** Link your computers together and your agents can hand work to, or continue a thread on, another machine.
- **Open Code In VSCode** Open the code from the remote machine locally in VS Code.

## "But I Only Have One Computer. Why Not Use the Claude or ChatGPT Desktop App?"

This is the question I get the most. The Claude and ChatGPT desktop apps are good apps, but each one is built for their models. T3 Code is built around **you** and the work you are doing.

Even on a single machine, here is what you get that the vendor apps cannot give you:

1. **No vendor lock-in.** The Claude app only talks to Claude, and the ChatGPT app only talks to OpenAI models. In T3 Code, Claude, Codex, and Copilot sit side by side and you pick the best model for each task.
1. **A second opinion is one message away.** Ask Codex to review what Claude just wrote, in the same thread, without copying and pasting between apps. Different models catch different mistakes.
1. **Usage limits stop being a wall.** When you hit your Claude limit in the middle of a task, switch the thread to Codex or Copilot and keep going instead of waiting for the reset.
1. **Parallel work without collisions.** Run several threads on the same repository, each in its own git worktree, so they don't trample each other's changes.
1. **Your git workflow is built in.** Diffs, commits, pushes, and pull requests all happen right from the thread.
1. **One history.** Every conversation for every project with every model is in one sidebar instead of spread across three apps and a pile of terminal windows.
1. **It is open source.** You can see exactly what it does, and if the project ever goes in a direction you don't like, you can fork it.

Here is a quick side-by-side:

| | Claude / ChatGPT Desktop | T3 Code |
| --- | --- | --- |
| Agents you can use | That company's models only | Claude Code, Codex, GitHub Copilot, Cursor, OpenCode, and more |
| Switch vendors mid-thread | No | Yes |
| Hand work to another model | No | Yes |
| You hit a usage limit | Wait for the reset (or pay for more) | Switch to another provider and keep going |
| Pays for | That one subscription | Every subscription you already have |
| Source code | Closed | Open source (MIT) |

And once you do add a second machine, it gets even better. {{< ifpublished url="/t3-code-linked-environments" else="More on that in an upcoming post on linking multiple machines together." >}}More on that in [Linking Multiple Machines Together](/t3-code-linked-environments).{{< /ifpublished >}}

## Install T3 Code

Download T3 Code from [t3.codes](https://t3.codes/) or install it with your package manager.

**macOS**

```shell
brew install --cask t3-code
```

> If you do not have brew installed, you can find the install instructions: [here](https://brew.sh/).

**Windows**

```powershell
winget install T3Tools.T3Code
```

> If you do not have WinGet installed, you can find the install instructions [here](https://learn.microsoft.com/en-us/windows/package-manager/winget/#install-winget)

## Get Started on the Welcome Page

The first time you open T3 Code, it shows the [Welcome page](https://t3.codes/docs/welcome-page). You can get up and running from this page without opening a terminal, and you only need one agent ready to start.

- **Agents**: Claude Code, Codex, and Antigravity are listed first, followed by any other agents T3 Code finds on your computer. Click **Set up** next to an agent and T3 Code installs its CLI if it is missing, opens the sxfign-in page for you, and finishes the sign-in. **Set up all** does every agent that isn't ready yet, one after the other. Everything else is under **Add more agents**.
- **Projects and conversations**: T3 Code looks for the projects and conversations you already have in Claude Code, Codex, and Pi and offers to import them. Git repositories you have used in the last 30 days with at least three conversations are already selected, and you can click **Review all** to change that. Conversations from the last 30 days come along so you can pick them up in T3 Code. The import keeps the first prompt and the most recent messages of each conversation, but not the tool calls or attachments.
- **Phone**: Click **Set up**, scan the QR code with the iOS or Android app, and sign in to T3 Connect on both devices.

Once an agent is ready, click **Start**.

If you skipped the Welcome page or want to import more projects later, you can reopen it from **Settings** -> **About** -> **Welcome page** -> **Open**.

## Configure T3 Code

This section will walk you through the configuration that I have done in my T3 code. The first step is to open the app and then to click on the cog in the lower-left corner to open the settings. 

Below are the settings I change. Anything I don't mention, I leave at the default.

![T3 Code settings cog in the lower left corner](/images/t3-code/settings-cog.png)

### General

- **Thread Notifications**: select Notifications with sound so that you know when a thread needs your attention or is done.
- **In-app notifications**: toggle this on so you get a toast when another thread finishes, fails, or needs your input or approval.

![T3 Code General settings with Thread notifications set to Notifications with sound and In-app notifications turned on](/images/t3-code/settings-general.png)
{.img-75}

### Appearance

#### Interface

- **Chat width**: I set this to **Full** since I normally have T3 Code the full width of my monitor.
- **Thread details**: I turn on all of the items (**14 of 14 on**) so I can always see my sub-agent tasks, usage limits and context window.  Thread details is the card on the right side of every thread shows the options that you select from the dropdown.

![T3 Code Appearance Interface settings with Chat width set to Full and Thread details set to 14 of 14 on](/images/t3-code/settings-appearance-interface.png)
{.img-75}

#### Typography

- I change the interface font to **18 px** and the monospace font to **15 px**. This is purely a personal preference since I am blind as a bat.

![T3 Code Typography settings with the interface font at 18 px and the monospace font at 15 px](/images/t3-code/settings-appearance-typography.png)
{.img-75}

### Chat

#### Follow-ups

- **Follow-up behavior**: I go back and forth between which one I actually want as the default.  Steer sends your message into the turn the agent is already working on, and Queue holds it until the current turn finishes. You can flip to the other behavior for a single message with **Cmd+Enter** (Mac) or **Ctrl+Enter** (Windows).

![T3 Code Chat settings with Follow-up behavior set to Steer](/images/t3-code/settings-chat-follow-ups.png)
{.img-75}

### Settings: Connect Your AI Providers

Next, hook up the AI providers you have. T3 Code drives each provider's CLI, so you install and sign in to the CLI first and then add it in T3 Code. You only need one provider to get started, but the more you connect, the more you get out of T3 Code.

Below I cover Claude Code, Codex and Github Copilot. If you already set up an agent on the [Welcome page](#get-started-on-the-welcome-page), its CLI is installed and signed in, so you can skip the install and sign-in steps for it.

#### Claude Code

1. Install [Claude Code](https://claude.com/product/claude-code) for the terminal.

    **macOS**

    ```shell
    brew install --cask claude-code
    ```

    **Windows PowerShell**

    ```powershell
    winget install Anthropic.ClaudeCode
    ```

1. Restart your terminal
1. Sign in to Claude.

    ```shell
    claude auth login
    ```

    If your shell says `claude` isn't found or isn't recognized, the install directory isn't on your PATH yet. See [Fix your PATH](https://code.claude.com/docs/en/troubleshoot-install#command-not-found-claude-after-installation).

1. In T3 Code, open the settings, click **Providers**, and then click **Add provider**.
1. Select **Claude** and click **Next**.

    ![T3 Code Add provider dialog with Claude selected](/images/t3-code/add-provider-claude.png)
    {.img-60}

1. Set the **Identity** if you would like. I only have a single Claude account, so I left the defaults.

    ![T3 Code Add provider Identity step with the Label and Instance ID fields](/images/t3-code/add-provider-claude-identity.png)
    {.img-60}

1. Click **Next**.
1. To use the [Claude in Chrome extension](https://code.claude.com/docs/en/chrome) in your T3 Code threads, add `--chrome` to **Launch arguments**.

    ![T3 Code Add provider Config step with the Launch arguments field](/images/t3-code/add-provider-claude-config.png)
    {.img-60}

1. Click **Add instance**.
1. Click on the **Claude** provider and scroll down to **Models** to turn models on or off. I turn off all of the older models since I don't want to use them so I don't need to see them in the model list.

    ![T3 Code Providers settings with the Claude provider selected and its older models hidden from the picker](/images/t3-code/settings-providers-claude-models.png)
    {.img-75}

#### Codex

1. Install the [Codex CLI](https://learn.chatgpt.com/docs/codex/cli).

    **macOS with Homebrew**

    ```shell
    brew install --cask codex
    ```

    **Windows PowerShell**

    ```powershell
    winget install -e --id OpenAI.Codex
    ```

1. Restart your terminal
1. Sign in to Codex.

    ```shell
    codex login
    ```

1. In T3 Code, open the settings, click **Providers**, and then click **Add provider**.
1. Select **Codex** and click **Continue with ChatGPT** to sign in.

    ![T3 Code Add provider dialog with Codex selected and the Continue with ChatGPT button](/images/t3-code/add-provider-codex.png)
    {.img-60}

1. Click on the **Codex** provider (it shows your ChatGPT subscription) and scroll down to **Models** to turn models on or off. I turn off all of the older models since I don't want to use them so I don't need to see them in the model list.

    ![T3 Code Providers settings with the Codex provider selected and its older models hidden from the picker](/images/t3-code/settings-providers-codex-models.png)
    {.img-75}

#### GitHub Copilot

1. Install the [GitHub Copilot CLI](https://docs.github.com/en/copilot/get-started/cli-quickstart#installation).

    **macOS**

    ```shell
    brew install --cask copilot-cli
    ```

    **Windows**

    ```powershell
    winget install GitHub.Copilot
    ```

1. Sign in to Copilot

    ```shell
    copilot login
    ```

1. In T3 Code, open the settings and click **Providers**.
1. Click **+ Add Provider**.
1. Click **Show More**.
1. Under **Or choose from ACP Registry**, search for **GitHub**.
1. Click **Add** next to GitHub Copilot. (Mine says **Added** in the screenshot because I already have it.)

    ![T3 Code Add provider dialog searching the ACP Registry for GitHub Copilot](/images/t3-code/add-provider-github-copilot.png)
    {.img-60}

1. Change the **Instance ID** to `github_copilot`.
1. Click **Continue to sign-in**.
1. Click **Sign In**.
1. Click on the **GitHub Copilot** provider and scroll down to **Models** to turn models on or off. You can probably guess that I turn off the older models here too.

    ![T3 Code Providers settings with the GitHub Copilot provider selected and its older models hidden from the picker](/images/t3-code/settings-providers-copilot-models.png)
    {.img-75}

### Settings: Agent Threads

These settings control the defaults for new projects and threads.

#### New Projects

- **Add project starts in**: Set this to the folder where you typically keep your project files.

#### New Threads

- **Default model**: Personally, I use **Opus 5.5** on **Extra High**.  Yes I know that I will use more usage doing this but I also like the output it gives me and I am ok with the usage.  Plus I almost never hit my limits on my Ultra Plan ($200 USD).
- **Fallback model**: I set this to **None**.
- **Permissions**: I personally give **Full access** but understand that this gives the AI access to do what it essentially wants without asking you first. The [permission modes docs](https://t3.codes/docs/permission-modes) explain what each of the other modes does.

  {{< alert class="warning" >}}
**Note:** Full access means the agent can edit files and run commands without asking you first. I am comfortable with that on my machines, but if you are not, pick one of the modes that asks for approval.
  {{</alert>}}

- **Workspace**: **Current checkout**. This works directly in your repository. If you would rather have each new thread get its own git worktree, pick that instead. I cover the differences below.

##### Current Checkout or Git Worktree?

The **Workspace** setting is only the default. The two options are **Current checkout** and **New worktree**, and you can still pick either one for a single thread in the composer.

| | Current checkout | New worktree |
|---|---|---|
| Where the agent works | Right in your project folder, on whatever branch you have checked out | A separate copy of the repository in its own folder, on a new branch that starts with `t3/` |
| Seeing the changes | Your editor shows them right away | They live in the worktree's folder, so you review them in T3 Code or open that folder |
| Several threads on one project | They share the same folder and branch, so they can trip over each other's edits, and T3 Code won't let you switch branches while one is running | Each thread has its own folder and branch, so they can run side by side |
| Setup | Nothing extra. Your dependencies are already installed | Each new worktree needs its dependencies installed. A `runOnWorktreeCreate` script in `t3.json` can do that for you |
| Disk space | Nothing extra | Every worktree is another copy on disk. Turn on cleanup under **Settings** -> **Worktrees** -> **Cleanup** |

I stick with **Current checkout** because I usually run one thread at a time per project. If you like having several agents work on the same repository at once, pick **New worktree**. {{< ifpublished url="/t3-code-projects" else="I go deeper on this in an upcoming post on projects." >}}I go deeper on this in [Your First Project](/t3-code-projects#current-checkout-or-new-worktree).{{< /ifpublished >}}

![T3 Code Threads settings for New projects and New threads](/images/t3-code/settings-threads.png)
{.img-75}

#### Auto-settle

- Toggle on **Keep threads with a PR**. Inactivity no longer settles a thread that has a pull request, so it stays in your sidebar until the PR is merged or closed.

![T3 Code Threads settings for Auto-settle with Keep threads with a PR turned on](/images/t3-code/settings-threads-auto-settle.png)
{.img-75}

### Settings: Agent Browser

T3 Code has a built-in browser that your agents can use. Importing your browser profile means the agents are already signed in to the sites you use.

1. Toggle on **Agent browser access**.
1. Click **Add profile** and import your profile from your browser. You can import from Chrome, Microsoft Edge, Brave, Safari, or Firefox.

    ![T3 Code Browser settings with the Add profile menu open showing the browsers you can import from](/images/t3-code/settings-browser-add-profile.png)
    {.img-75}

1. Click the three dots next to the profile and click **Set as default**.
1. Set the search engine to your preferred search engine.

    ![T3 Code Browser settings with an imported profile set as the default and Brave Search as the search engine](/images/t3-code/settings-browser.png)
    {.img-75}

### Settings: Source Control and Issues

Under **Code** -> **Source control & issues**:

- Sign in to GitHub if you use GitHub.
- Sign in to any other source control provider you use.

{{< ifpublished "/git-github-for-vibe-coders" >}}New to Git and GitHub? [Git and GitHub for Vibe Coders](/git-github-for-vibe-coders) covers what they are, why you want them even if you don't read code, and how to install and set them up.{{< /ifpublished >}}

![T3 Code Source control and issues settings showing the source control providers](/images/t3-code/settings-source-control.png)
{.img-75}

### Settings: Labs

Labs is near the bottom of the settings. These are newer features that you have to opt in to.

1. Turn on **Boring sidebar** (group by project).
1. Turn on **Two-line folder rows**.

![T3 Code Labs settings with Boring sidebar and Two-line folder rows turned on](/images/t3-code/settings-labs.png)

Labs also has **Guest links** and **Linked environments**. {{< ifpublished url="/t3-code-threads" else="I cover Guest links in an upcoming post on using threads." >}}For details on using Guest links, see [Sharing a Thread with Guest Links](/t3-code-threads#sharing-a-thread-with-guest-links).{{< /ifpublished >}} {{< ifpublished url="/t3-code-linked-environments" else="I cover Linked environments in an upcoming post on linking multiple machines together." >}}For details on using Linked environments, see [Linking Multiple Machines Together](/t3-code-linked-environments).{{< /ifpublished >}}

**Rinse and repeat this configuration on each machine running the desktop app.** Most of your machines will be running T3 Code as a background service and don't need the desktop app installed. I have the desktop app installed on my main desktop that I use when I am in the office and on my travel laptop, so I don't have to remote into my desktop to run T3 Code. {{< ifpublished url="/t3-code-linked-environments" else="I cover the background service machines in an upcoming post on linking multiple machines together." >}}I cover the background service machines in [Linking Multiple Machines Together](/t3-code-linked-environments).{{< /ifpublished >}}

Providers are installed and signed in on the machine that runs the agent, so every machine that runs agents, including the background service ones, needs its own provider setup. {{< ifpublished url="/t3-code-linked-environments" else="For the background service machines, you do that from the desktop app, which I also cover in an upcoming post." >}}For the background service machines, you do that from the desktop app, which I cover in [Configure the Background Machines from the Desktop App](/t3-code-linked-environments#configure-the-background-machines-from-the-desktop-app).{{< /ifpublished >}}

## Disable Telemetry

T3 Code sends lightweight usage events, such as which provider and model you used and token counts. According to the [telemetry docs](https://t3.codes/docs/telemetry), your prompts, responses, file contents, and credentials are never included. If you would still rather turn it off, there is no setting in the app for it. You have to set an environment variable instead.

**Desktop app on macOS / Linux**: Add this to your shell profile (for example `~/.zshrc`) and restart T3 Code.

```shell
export T3CODE_TELEMETRY_ENABLED=false
```

**Desktop app on Windows**: Add it as a user environment variable and restart T3 Code.

```powershell
[Environment]::SetEnvironmentVariable("T3CODE_TELEMETRY_ENABLED", "false", "User")
```

**Background service machines**: {{< ifpublished url="/t3-code-linked-environments" else="These work differently, so I cover them in an upcoming post on linking multiple machines together, where you set up the service." >}}These work differently, so I cover them in [Linking Multiple Machines Together](/t3-code-linked-environments#set-up-the-service-on-each-background-machine), where you set up the service.{{< /ifpublished >}}

## Wrapping Up

T3 Code has become the one app I keep open all day. Every agent I pay for is in one window, I can get a second opinion from a different model without copying and pasting, a usage limit no longer stops my work, and all of my machines show up in one sidebar. Even if you only have one computer, it is worth trying for the multi-provider support alone.
