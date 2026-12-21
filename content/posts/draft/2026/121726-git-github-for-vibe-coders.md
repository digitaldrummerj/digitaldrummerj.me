---
categories: ["git", "github", "AI"]
published: 2026-12-17T13:00:00Z
draft: true
title: "Git and GitHub for Vibe Coders: Why You Need Them (Even If You Can't Read Code)"
url: '/git-github-for-vibe-coders'
toc: true
tocEnd: 2
---

If you are building apps with AI coding agents, sooner or later this happens: the app works, you ask the agent for one more change, and now nothing works. The agent changed fifteen files, you don't know which ones, and you have no way back to the version that worked five minutes ago.

Git fixes that. It gives you save points for your project that you can look at, compare, and go back to whenever you want. GitHub keeps a copy of all of those save points off of your computer, so a dead laptop doesn't take your project with it.

You don't need to be a developer to use either one, and you don't need to be able to read code to get a lot out of them. In this post I cover what Git and GitHub are, why you want them, how to install and set them up, the two files every project should have, the handful of commands you will actually use, and the one rule you never break: no secrets in Git.

<!--more-->

I am keeping this to the basics on purpose. Git can do a lot more, like branches, rebasing, stashes, and worktrees, and GitHub has pull requests, Actions, and project boards. You don't need any of that to get started, so I am not covering it here.

## What Is Git?

Git is a version control system. That is a fancy way of saying it keeps a history of every version of the files in a folder.

Think of it like save points in a video game. Every time you get to a good spot, you save. If things go wrong later, you load your last save and try again. The difference from a video game is that Git keeps every save, not just the last one, and each one has a short note saying what changed.

There are only a few terms you need to know:

| Term | What It Means |
| --- | --- |
| Repository (repo) | A folder that Git is keeping history for. Git stores that history in a hidden `.git` folder inside it. |
| Commit | One save point. A snapshot of your files plus a short message that says what changed. |
| History | The list of every commit, newest first. |
| Diff | What changed between two versions, line by line. Added lines show in green and removed lines in red. |

Git runs on your computer. It is free, it doesn't need an account, and it works without an internet connection.

## Why You Need Git (Even If You Can't Read Code)

- **An undo button for your AI agent.** Agents are fast, and they are confidently wrong some of the time. When a change breaks things, you go back to the last commit that worked instead of trying to talk the agent back to where you were.
- **You can see exactly what changed.** Even if the code itself means nothing to you, the diff tells you *which* files changed and how much. If you asked for a new button color and twelve files changed, that is your cue to ask the agent why before you keep the change.
- **You approve changes before they stick.** Committing is how you say "yes, keep this." If you don't like a change, you throw it away and you are right back at your last commit.
- **You can go back in history.** "It worked yesterday" stops being a mystery. Git can show you every change since yesterday, and you can undo just the one that broke things.
- **Small commits are easy to follow.** When the agent commits after each small change, your history reads like a list of everything that happened to your project, in plain English. I cover how to set your agent up to do this in [Let Your AI Agent Do the Git Work](#let-your-ai-agent-do-the-git-work).
- **AI agents already speak Git.** Claude Code, Codex, GitHub Copilot, and the rest all know how to use Git. They can commit, read the history, and undo changes for you. You just have to ask.

## What Is GitHub?

Git keeps the history on your computer. GitHub is a website that keeps a copy of that history online.

Git and GitHub are not the same thing. Git is the tool, and GitHub is one of several places you can store a Git repository online. GitLab and Bitbucket do the same job. I use GitHub, and it is the one your AI tools are most likely to support out of the box.

Here is what GitHub gives you:

- **A backup that isn't on your machine.** If your laptop dies, gets stolen, or meets a cup of coffee, your project is still on GitHub. You download it to your new machine and keep going.
- **Every version, in your browser.** You can click through your commits, see what changed in each one, and look at any file as it was on any day.
- **Public or private repositories.** A private repository is only visible to you and the people you invite. A public one can be seen by anyone on the internet. A free GitHub account includes unlimited private repositories, so **start everything as private**. You can make it public later if you want to share it.
- **Releases.** A release puts a name like `v1.0` on a commit, with notes about what is in it. It makes "the version I shipped to my users" easy to find later.
- **Your project on any machine.** Download (clone) it onto another computer, and push and pull to keep them in sync.

Two more terms:

- **Push** sends the commits on your machine up to GitHub.
- **Pull** brings commits from GitHub down to your machine.

{{< alert class="warning" >}}
**Note:** Committing only saves to your machine. Your commits are not backed up until you push them to GitHub.
{{</alert>}}

## Never Put Secrets in Git

This is the one rule you never break. **Never commit anything secret to Git.** That includes:

- API keys (OpenAI, Anthropic, Stripe, Supabase, and so on)
- Passwords and database connection strings
- Access tokens
- Private keys and certificates
- `.env` files

Git remembers everything. If you commit a key and delete it in the next commit, it is still sitting in your history, and anyone with a copy of your repository can go back and find it. On a public repository, bots scan GitHub for keys around the clock, and a leaked key can be in use within minutes. Even a private repository gets shared with every person and tool you give access to.

Secrets belong in a file on your machine, usually named `.env`, that Git is told to ignore. I show how in [The .gitignore File](#the-gitignore-file). To let yourself (and your agent) know which secrets the project needs, commit a `.env.example` file with the names but no values.

```shell
# .env.example: the names only, never the real values
OPENAI_API_KEY=
DATABASE_URL=
```

AI agents will sometimes paste a key right into your code to "make it work." That is another good reason to look at the diff before you commit.

{{< alert class="warning" >}}
**If you commit a secret by accident, treat it as leaked.** Go to the service it came from and revoke it or create a new one right away. Cleaning the old key out of your Git history is an advanced job. Replacing the key is the part that actually protects you.
{{</alert>}}

On public repositories, GitHub scans what you push for many common key formats and can block the push. That is a safety net, not a plan, and it isn't turned on for private repositories on a free account.

## Install Git and the GitHub CLI

You need two things on every machine you work on:

- **Git**, the version control tool.
- **The [GitHub CLI](https://cli.github.com/)** (`gh`). It signs you in to GitHub, sets Git up to use that sign-in, and lets you (and your agent) create repositories and releases from the terminal.

**macOS**

1. Install [Homebrew](https://brew.sh/) if you don't have it yet.
1. Install Git and the GitHub CLI.

    ```shell
    brew install git gh
    ```

**Windows**

1. Install [Git for Windows](https://gitforwindows.org/) and the GitHub CLI.

    ```powershell
    winget install --id Git.Git -e --source winget
    winget install --id GitHub.cli -e
    ```

1. Close and reopen your terminal so it picks up the new commands.

> If you do not have WinGet installed, you can find the install instructions [here](https://learn.microsoft.com/en-us/windows/package-manager/winget/#install-winget).

Git for Windows also installs Git Bash, a terminal that understands the same commands as macOS. The commands in the rest of this post work in Git Bash, PowerShell, or the macOS terminal.

Check that both are installed:

```shell
git --version
gh --version
```

If you would rather click than type, [GitHub Desktop](https://github.com/apps/desktop) is a free app that does the basics with buttons. I don't use it. I let my AI agents run Git and use the GitHub CLI for the rest, so that is what I cover here.

## Sign In to GitHub

1. Create a free account at [github.com](https://github.com/) if you don't have one.
1. Sign in with the GitHub CLI.

    ```shell
    gh auth login
    ```

1. Answer the prompts:
    - Where do you use GitHub: **GitHub.com**
    - Preferred protocol for Git operations: **HTTPS**
    - Authenticate Git with your GitHub credentials: **Yes**
    - How to authenticate: **Login with a web browser**

1. Copy the one-time code it shows you, press **Enter**, and paste the code into the browser window that opens.
1. Check that you are signed in.

    ```shell
    gh auth status
    ```

That "Authenticate Git with your GitHub credentials" answer is what lets `git push` work without asking for a password every time.

## Tell Git Who You Are

Every commit records a name and an email. GitHub uses the email to tie your commits to your GitHub account, so your picture and username show up next to them. You only have to do this once per machine.

```shell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

- **user.name** is the name shown on your commits. Use your real name or whatever you go by online.
- **user.email** needs to be an email address on your GitHub account, or GitHub won't know the commits are yours.
- **init.defaultBranch** names the main line of history in new projects `main`, the same name GitHub uses, so your machine and GitHub match.

{{< alert class="warning" >}}
**Note:** Your commit email is visible to anyone who can see the repository. If you don't want your personal email out there, go to **Settings** -> **Emails** on GitHub, turn on **Keep my email addresses private**, and use the `noreply` address GitHub shows you. It looks like `12345678+yourname@users.noreply.github.com`.
{{</alert>}}

Check your settings:

```shell
git config --global --list
```

## The .gitignore File

A `.gitignore` file is a list of files and folders Git should never track. It lives in the top folder of your project, and it is how you make sure secrets and junk files never get committed by accident.

Here is a good starting point for most JavaScript projects:

```gitignore
# Secrets
.env
.env.*
!.env.example

# Packages your project downloads (they get reinstalled)
node_modules/

# Build output
dist/
build/

# Logs and operating system files
*.log
.DS_Store
Thumbs.db
```

A few things to know:

- **Create it before your first commit.** It only keeps out files Git isn't tracking yet.
- **The `!` means "except."** `!.env.example` keeps the example file in the repository while every other `.env` file stays out.
- **Lock files stay in.** Files like `package-lock.json` should be committed. They make sure every machine installs the same versions.
- **You don't have to write it yourself.** GitHub keeps [templates for almost every language](https://github.com/github/gitignore), most project starters create one for you, and your agent can write one. Ask it to "create a .gitignore for this project and make sure .env files are ignored."

If a file was already committed before you added it to `.gitignore`, Git keeps tracking it. Ask your agent to "stop tracking .env but keep the file on my machine," and if that file had secrets in it, replace them.

## The .gitattributes File

Windows ends each line of a text file differently than macOS and Linux do. When people (or machines) on both work on the same project, Git can flag every line of a file as changed even though nothing really changed, and some scripts stop working.

The fix is a file named `.gitattributes` in the top folder of your project with one line in it:

```gitattributes
* text=auto eol=lf
```

That tells Git to work out which files are text and to always use macOS/Linux line endings for them, on every machine. Create it, commit it, and forget about it. If you only ever use one computer, it still doesn't hurt, and it saves you trouble the day you add a second one.

## Create Your First Repository

**Starting a new project or have a folder with no Git yet?**

1. Open a terminal in your project folder.
1. Turn the folder into a Git repository.

    ```shell
    git init
    ```

1. Add your `.gitignore` and `.gitattributes` files.
1. See what Git is about to track. Make sure there is no `.env` file or anything else secret in the list.

    ```shell
    git status
    ```

1. Make your first commit.

    ```shell
    git add .
    git commit -m "First commit"
    ```

1. Create a private repository on GitHub and push to it in one step.

    ```shell
    gh repo create my-app --private --source=. --push
    ```

**Already have the project on GitHub?** Download it to your machine.

```shell
gh repo clone your-github-user/my-app
```

Or skip all of that and ask your agent: "Turn this folder into a Git repository with a .gitignore that ignores .env files and a .gitattributes file, make the first commit, and create a private GitHub repository for it." If you use T3 Code, {{< postlink "/t3-code-projects#add-a-project" >}}adding a new project{{< /postlink >}} can create the repository for you too.

## The Everyday Loop

Once your project is set up, working with Git is the same few steps over and over:

1. Ask your agent for **one** change.
1. Try it.
1. Look at what changed with `git status` and `git diff`, or in your tool's diff view.
1. **Like it?** Commit it. **Don't like it?** Throw it away, or ask the agent to undo it.
1. Push to GitHub whenever you want a backup, and at least at the end of every session.

Here are the commands behind that loop, and the few others you will use:

| Command | What It Does |
| --- | --- |
| `git status` | Shows which files changed since your last commit |
| `git diff` | Shows the changes line by line |
| `git add .` | Gets every changed file ready for the next commit, skipping anything in `.gitignore` |
| `git commit -m "message"` | Saves a commit with a message saying what changed |
| `git log --oneline` | Lists your commits, newest first, one per line. Press **q** to get out of it. |
| `git show <commit>` | Shows what one commit changed |
| `git restore <file>` | Throws away the changes to a file since your last commit. This can't be undone. |
| `git revert <commit>` | Undoes a commit by adding a new commit that does the opposite |
| `git push` | Sends your commits to GitHub |
| `git pull` | Brings commits from GitHub down to your machine |
| `git clone <url>` | Downloads a repository from GitHub to your machine |
| `gh browse` | Opens the repository on github.com |
| `gh release create v1.0.0 --generate-notes` | Creates a release named `v1.0.0` |

The `<commit>` is the short ID at the start of each line of `git log --oneline`, something like `a1b2c3d`.

`git revert` is the safe way to undo a commit. It doesn't delete anything from your history. It adds a new commit that reverses the old one, so you can change your mind again later. If an agent (or a blog post) tells you to use `git reset --hard` or `git push --force`, stop and make sure you understand what you are about to throw away first.

## Let Your AI Agent Do the Git Work

You don't have to type any of those commands yourself. Your agent can run all of them, and it is good at it. What you want from it is **small commits**: one commit per change, with a message that says what changed in plain English.

Small commits are small undo steps. If a single commit holds a whole afternoon of changes, undoing it throws away the whole afternoon. If each commit is one change, you undo just the one that broke things, and your history reads like a diary of the project.

Most agents read an instructions file in your project folder: `AGENTS.md` for Codex, GitHub Copilot, and most others, and `CLAUDE.md` for Claude Code. Add something like this to it:

```markdown
## Git

- Before starting a big change, make sure everything is committed.
- Make small commits. Commit after each change that works, before starting the next one.
- Write a short commit message that says what changed and why, in plain English.
- Never commit secrets: API keys, passwords, tokens, or .env files.
- Never use `git reset --hard` or `git push --force` without asking me first.
```

Then talk to it like you would a person:

- "Commit this with a message that explains what changed."
- "What changed since the last commit? Explain it in plain English."
- "What did the last five commits do?"
- "The login page broke. Find the commit that broke it and revert it."
- "Push to GitHub."
- "Create a release called v1.0 with notes about what's in it."

**When should it push?** That is up to you. You can say "push to GitHub" whenever you are happy with where things are, or add "Push to GitHub after every commit" to the instructions file and let the agent handle it. Committing protects you from the agent. Pushing protects you from losing your machine. If you use [T3 Code](/t3-code-setup), the diff, commit, and push are buttons right in the thread.

## Wrapping Up

That is all of Git and GitHub you need to get started:

- **Git** gives you save points you can look at, compare, and go back to.
- **GitHub** keeps a copy of those save points off of your machine and lets you see every version in your browser.
- **Small commits** from your agent make every change easy to follow and easy to undo.
- **`.gitignore`** keeps secrets and junk out, and **`.gitattributes`** keeps line endings the same everywhere.
- **Secrets never go in Git.** If one slips in, replace it.

Set it up once on each machine, have your agent commit as it goes, and you will never again be one bad prompt away from losing a working app.

## References

- [Git](https://git-scm.com/)
- [Pro Git book (free)](https://git-scm.com/book/en/v2)
- [Git for Windows](https://gitforwindows.org/)
- [GitHub CLI](https://cli.github.com/)
- [gh auth login](https://cli.github.com/manual/gh_auth_login)
- [GitHub Desktop](https://github.com/apps/desktop)
- [Creating an account on GitHub](https://docs.github.com/en/account-and-profile/how-tos/account-management/creating-an-account-on-github)
- [Setting your commit email address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)
- [Ignoring files](https://docs.github.com/en/get-started/git-basics/ignoring-files)
- [GitHub .gitignore templates](https://github.com/github/gitignore)
- [Configuring Git to handle line endings](https://docs.github.com/en/get-started/git-basics/configuring-git-to-handle-line-endings)
- [gitattributes documentation](https://git-scm.com/docs/gitattributes)
- [About releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- [GitHub push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection)
- [Remediating a leaked secret](https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret)
