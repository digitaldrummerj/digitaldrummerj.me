---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-22T13:00:00Z
draft: false
title: "T3 Code: Your First Project"
url: '/t3-code-projects'
series: ["Using T3 Code"]
toc: true
tocEnd: 2
---

In the [first post of the Setting Up T3 Code series](/t3-code-setup), we got T3 Code installed and configured. Before you start your first thread (e.g. chat) though, we need to talk about projects within T3 Code.  

A project is an important concept and one of the features that makes T3 Code immensely useful over just using the web or desktop app for Claude, Codex, etc. 

The nuances of what a project is and can do, is the reason for a whole article on projects as a project is nothing more than a folder or git repo on your computer.  

<!--more-->

In T3 Code, we use a chat thread to interact with your AI agent that runs on your machine.  Each chat thread belongs to a project.  A project can be:
- a folder on your machine
- a Git repo on your machine
- a repo that lives on GitHub and needs to be cloned to your machine
- just what they call "no project," which is just a bucket to dump things in that don't fit under one given project

For myself, the majority of my projects are Git repos that live on my machine and are stored in GitHub, but I normally have them already cloned to my machine. 

{{< ifpublished "/git-github-for-vibe-coders" >}}> If you aren't sure what a git repository is or why you would want one, start with [Git and GitHub for Vibe Coders](/git-github-for-vibe-coders).{{< /ifpublished >}}

Each chat thread that your agent runs on your machine runs within your project folder with all the tools and credentials that your AI has access to.  T3 Code does not give any more permissions that you allow and that you allow in your AI platform of choice (Claude, Codex, etc) 

## Add a Project

1. In the sidebar, click the **Folder Icon**
1. Click **Add Project**.

    ![T3 Code sidebar with the folder icon and then Add project highlighted](/images/t3-code/projects-add-project.png)

1. Pick the machine the project is on. {{< ifpublished url="/t3-code-linked-environments" else="This step only shows up if you have linked environments set up to spread work across multiple machines. If you don't, go to the next step." >}}This step only shows up if you have [linked environments](/t3-code-linked-environments) set up to spread work across multiple machines. If you don't, go to the next step.{{< /ifpublished >}}
1. Pick how you want to add it:

    ![T3 Code list of ways to add a project: New project, Local folder, Git URL, and GitHub repository](/images/t3-code/projects-add-source.png)

    - **New project**: Give it a name and T3 Code creates a new git repository for you in `~/.t3/projects`, with a README and a first commit. It can also create a private GitHub repository for it.
    - **Local folder**: Browse to a folder that is already on your machine. This is what I use the most since I typically already have my Github Repos cloned to my machine
    - **Git URL**:  Clone from a remote URL.  Paste in any git clone URL and pick the folder to clone it into.
    - **GitHub repository**: Enter the Github URL and T3 Code clones it for you. You need to be signed in to GitHub under **Settings** -> **Source control & issues**.
    
## Current Checkout or New Worktree?

Every new thread either works directly in your project folder with the current checkout or in its own git worktree. 

- **Current checkout** works right in your repository, on whatever branch you have checked out. It is simple, and it is what I use most of the time when I am only running one thread at a time on a project.
- **New worktree** gives the thread its own copy of your project to work in. Use this when you want several threads working on the same project at the same time.

When starting a new thread, you can decide if you want **Current checkout** or **New Worktree**, by clicking the option under the message box.

![T3 Code new thread with Current checkout clicked and New worktree highlighted in the Workspace menu](/images/t3-code/projects-pick-worktree.png)
{.img-75}

### What Is a Worktree?

A worktree is a concept that is confusing to most people including developers but is a super powerful option that allows you to have multiple agents working on different tasks with the same set of files without impacting or conflicting with each other. 

A worktree creates a second copy of your project, in its own folder, that is still connected to the same Git repository.

Think of it like giving someone a copy of a document to mark up instead of your original. They can change anything they want in their copy and your original stays exactly how you left it. If you like their changes, you merge them back in. If you don't, you throw the copy away.

You might be thinking this sounds an aweful lot like what a branch does and you are not wrong that the concept is similar but the huge difference is that a branch checkout would change the code reference for every agent while a worktree gives each agent their own individual reference copy.

This is what lets you run several threads on the same project at once. One agent can fix a bug while another one adds a feature, and neither one touches the files the other is working on.

A few things to know before you use one:

- **Your project has to be a Git repository.** A plain folder can only use the current checkout.
- **The changes are not in your project folder.** They stay in the worktree's folder until you merge them, so you won't see them in your normal project folder right away.
- **Each worktree has its own branch.** A branch is how Git keeps one set of changes separate from the rest. T3 Code creates the branch for you, and the name starts with `t3/` by default.
- **Files that Git ignores don't come along.** That is normally things like `node_modules` and your `.env` file, so you may need to install your dependencies again in the worktree.

### Change the Default for New Threads

You can decide if Currenet Checkout or Worktree is the default when starting a new thread in the settings.

1. Go to **Settings** -> **Threads**.
1. Under **New threads**, change **Workspace** to **New worktree**.

![T3 Code Threads settings with the Workspace setting highlighted](/images/t3-code/projects-workspace-default.png)
{.img-75}

### Override the Default for a Project

A project can override the default for the checkout and worktree, which is handy when you want a project to always work a certain way and not have to remember to change it each time.

1. Go to **Settings** -> **Projects**.
1. Select the **Project** and the **Environment**
1. For **Workspace**, click the dropdown and change it

![T3 Code Projects settings with the project and environment pickers and the Workspace setting highlighted](/images/t3-code/projects-workspace-override.png)
{.img-75}

## Additional Project Settings

There are also several additional project settings that live under **Settings** -> **Projects**.  Then use the **Apply settings for** selector at the top of the page to pick which project and machine you are changing. Then you can change the following:

- The project's name
- The project's icon
- set the default model for the project
- Set up actions and approve worktree setup commands to run when the worktree starts
- Add more repositories to the project with **Add folder** (more on that below).

Settings are applied in this order, with the first one that is set winning:

1. The project override.
1. The environment (machine) setting.
1. The project's `t3.json` file.
1. The built-in default.

Use the **Applying settings for** selector at the top of the page to pick which machine and project you are changing.

## Projects with Multiple Repositories

Some projects are more than one repository, like a front end and an API that live side by side. Add the parent folder as the project, and T3 Code finds the repositories inside it automatically. It looks one level down, and one more level inside any folder that isn't a repository itself. The parent folder doesn't need to be a repository.

If a repository lives somewhere else on disk, add it under **Settings** -> **Projects** -> **Pick Project and Machine** -> **Repositories** -> **Add folder**

When a thread in a multi-repo project uses **New worktree**, every selected repository gets its own worktree on the thread's branch.

{{< alert class="warning" >}}
**Note:** In a multi-repo project, only the `t3.json` in the project folder is read. A `t3.json` inside one of the repositories is ignored.
{{</alert>}}

## Keep the Sidebar Organized

The sidebar groups your threads into **Pinned**, **Active**, **Working**, **Snoozed**, and **Settled** sections. A few things help keep it under control:

- **Group by project.** I turn on **Boring sidebar (group by project)** in Labs in [the first post](/t3-code-setup#settings-labs), so threads are listed under their project. Your pinned threads stay at the top, and **Snoozed** and **Settled** stay at the bottom. The **Working** section goes away, since those threads stay under their project.

  ![T3 Code Labs settings with Boring sidebar turned on](/images/t3-code/projects-boring-sidebar.png)
  {.img-75}

- **Pin your favorite projects.** Right click on the project and click **Pin project** to keep it at the top. You can also click the folder icon, highlight the project in the list, and press **Cmd+Shift+P** (**Ctrl+Shift+P** on Windows).

  ![T3 Code project right click menu with Pin project highlighted](/images/t3-code/projects-pin-project.png)

- **Archive projects you are done with.** Go to **Settings** -> **Projects**, pick the project at the top, and click **Archive**. This hides the project from the project list but keeps its threads and files.

  ![T3 Code Projects settings with the project picker and Archive highlighted](/images/t3-code/projects-archive.png)
  {.img-75}

- **Settle your threads.** This is the big one.  When you are done with a thread, you can tell T3 Code you are done with it by clicking the settle icon (rollover the thread and click the checkmark).

  ![T3 Code thread in the sidebar with the settle checkmark highlighted](/images/t3-code/projects-settle-thread.png)

## Wrapping Up

Projects are the foundation of everything in T3 Code. Add the folders you work in, pick whether threads should use your current checkout or their own worktree, and check a `t3.json` into the repositories you work in the most so every machine sets them up the same way.

{{< ifpublished "/t3-code-threads" >}}Next up, [Using Threads](/t3-code-threads).{{< /ifpublished >}}
