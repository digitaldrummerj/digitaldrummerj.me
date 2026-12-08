---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-05T13:00:00Z
draft: true
title: "T3 Code: Setting Up Projects"
url: '/t3-code-projects'
series: ["Using T3 Code"]
toc: true
---

In the [first post of the Setting Up T3 Code series](/t3-code-setup), I got T3 Code installed and configured. Before you start your first thread, you need a project, because everything in T3 Code is organized by project.

A project is a folder on one of your machines. Every thread belongs to a project, and the agent in that thread works inside that folder. Get your projects set up the way you want, and the rest of T3 Code falls into place.

In this post I am going to cover how to add projects, the difference between working in your current checkout and a git worktree, project settings, configuring a project with `t3.json`, projects with multiple repositories, and keeping the sidebar organized.

<!--more-->

## What Is a Project?

A project points to a folder on a specific machine, which T3 Code calls an **environment**. When you start a thread in that project, the agent runs on that machine, in that folder, with the tools and credentials that machine has.

If you have the same repository checked out on more than one machine, T3 Code groups them together into one project in the sidebar, so you don't end up with the same project listed three times. You can turn that off under **Settings** → **General** → **Project grouping** (**Combine matching repositories across environments**).

## Add a Project

1. In the sidebar, click **Add project**.
1. Pick how you want to add it:
    - **Local folder**: Browse to a folder that is already on your machine. This is what I use the most.
    - **New project**: Give it a name and T3 Code creates a new git repository for you in `~/.t3/projects`, with a README and a first commit. It can also create a private GitHub repository for it.
    - **GitHub repository**: Pick one of your repositories and T3 Code clones it for you. You need to be signed in to GitHub under **Settings** → **Source control & issues**.
    - **Clone from a remote URL**: Paste in any git clone URL and pick the folder to clone it into.

When you browse for a folder or pick where to clone a repository, T3 Code starts in the **Add project starts in** folder that you set in [the first post](/t3-code-setup#new-projects).

If you clone a lot of repositories, turn on **Clone into host folders** under **Settings** → **Threads**. Clones then go into `<host>/<owner>/<repo>` folders, like `github.com/pingdotgg/t3code`, instead of all landing in the same folder.

There are a couple of other ways to add projects too:

- Drag one or more folders from Finder or File Explorer onto the sidebar.
- Add them from the command line.

    ```shell
    npx t3 project add ~/Development/my-app --title "My App"
    ```

## Current Checkout or New Worktree?

Every new thread either works directly in your project folder or in its own git worktree. You pick this in the composer with the workspace picker (**Cmd+Shift+X** on macOS, **Ctrl+Shift+X** on Windows).

- **Current checkout** works right in your repository, on whatever branch you have checked out. It is simple, and it is what I use most of the time when I am only running one thread at a time on a project.
- **New worktree** creates a separate git worktree on a new branch for the thread. The branch name starts with `t3/` by default. Use this when you want several threads working on the same repository at the same time without stepping on each other's changes.

The default for new threads is set under **Settings** → **Threads** → **New threads** → **Workspace**. A project can override that default, which is handy when one project always wants worktrees and the rest don't.

## Project Settings

Project settings live under **Settings** → **Projects**. This is where you can:

- Change a project's icon.
- Add more repositories to the project with **Add folder** (more on that below).
- Set up actions and approve worktree setup commands.
- Override the global settings, like the default workspace or auto-settle behavior, for just this project.

Settings are applied in this order, with the first one that is set winning:

1. The project override.
1. The environment (machine) setting.
1. The project's `t3.json` file.
1. The built-in default.

Use the **Applying settings for** selector at the top of the page to pick which machine and project you are changing.

## Configure a Project with t3.json

If you want the same project setup on every machine, and for everyone on your team, put it in a `t3.json` file in the root of the repository and check it in. Here is an example:

```json
{
  "$schema": "https://t3.codes/schema/t3.json",
  "defaultThreadEnvMode": "worktree",
  "scripts": [
    {
      "name": "Setup",
      "command": "npm install",
      "icon": "configure",
      "runOnWorktreeCreate": true,
      "async": false
    },
    {
      "name": "Dev",
      "command": "npm run dev",
      "icon": "play",
      "previewUrl": "http://localhost:3000",
      "autoOpenPreview": true,
      "stopOnSettle": true
    }
  ]
}
```

- **`defaultThreadEnvMode`**: Set this to `worktree` or `local` (current checkout) to pick the default workspace for new threads in this project.
- **`scripts`**: Buttons you can run from the thread. You can have up to 50.
    - **`runOnWorktreeCreate`**: Runs the script every time a new worktree is created. This is the perfect place for `npm install` so a fresh worktree is ready to go.
    - **`previewUrl`** and **`autoOpenPreview`**: Opens your dev server in the preview once it is running.
    - **`stopOnSettle`** and **`runOnSettle`**: Stop a script, or run one, when you settle the thread. I cover these in {{< postlink "/t3-code-threads#run-scripts-when-a-thread-settles" >}}Run Scripts When a Thread Settles{{< /postlink >}}.

The `$schema` line gives you autocomplete and validation for the rest of the options in VS Code.

## Projects with Multiple Repositories

Some projects are more than one repository, like a front end and an API that live side by side. Add the parent folder as the project, and T3 Code finds the repositories inside it automatically. It looks one level down, and one more level inside any folder that isn't a repository itself. The parent folder doesn't need to be a repository.

If a repository lives somewhere else on disk, add it under **Settings** → **Projects** → **Add folder**, or from the command line with `--track`.

```shell
npx t3 project add ~/Development/my-product --track ~/Development/shared-library
```

When a thread in a multi-repo project uses **New worktree**, every selected repository gets its own worktree on the thread's branch.

{{< alert class="warning" >}}
**Note:** In a multi-repo project, only the `t3.json` in the project folder is read. A `t3.json` inside one of the repositories is ignored.
{{</alert>}}

## Keep the Sidebar Organized

The sidebar groups your threads into **Pinned**, **Active**, **Working**, **Snoozed**, and **Settled** sections. A few things help keep it under control:

- **Group by project.** I turned on **Boring sidebar (group by project)** in Labs in [the first post](/t3-code-setup#settings-labs), so threads are listed under their project.
- **Pin your favorite projects.** Highlight a project and press **Cmd+Shift+P** (**Ctrl+Shift+P** on Windows) to keep it at the top.
- **Reorder projects.** Drag them into the order you want.
- **Archive projects you are done with** to get them out of the sidebar.
- **Settle your threads.** This is the big one, and it gets its own section: {{< postlink "/t3-code-threads#why-you-need-to-settle-your-threads" >}}Why You Need to Settle Your Threads{{< /postlink >}}.

## Wrapping Up

Projects are the foundation of everything else in T3 Code. Add the folders you work in, pick whether threads should use your current checkout or their own worktree, and check a `t3.json` into the repositories you work in the most so every machine sets them up the same way.

{{< ifpublished "/t3-code-threads" >}}Next up, [Using Threads](/t3-code-threads).{{< /ifpublished >}}

## References

- [T3 Code Source Control](https://github.com/pingdotgg/t3code/blob/main/docs/user/source-control.md)
- [T3 Code Project Settings](https://github.com/pingdotgg/t3code/blob/main/docs/user/project-settings.md)
- [T3 Code t3.json](https://github.com/pingdotgg/t3code/blob/main/docs/user/t3-json.md)
- [T3 Code Multi-Repo Projects](https://github.com/pingdotgg/t3code/blob/main/docs/user/multi-repo-projects.md)
- [T3 Code Thread Sidebar](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md)
