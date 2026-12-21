---
categories: ["developer tools", "terminal", "chezmoi"]
published: 2026-12-16T13:00:00Z
draft: true
title: "My Terminal Setup: Keep Your Dotfiles in Sync with chezmoi"
url: '/chezmoi-dotfiles'
series: ["My Terminal Setup"]
toc: true
---

In this series I have walked through my [zsh profile](/zsh-profile) and my [Ghostty terminal config](/ghostty-terminal). That is a lot of tuning, and it is only worth it if every machine I sit down at has the same setup.

I work on both Macs and Windows machines, and copying files between them by hand doesn't last. You add a shortcut on one machine, forget to copy it, and then type it on another machine and get "command not found."

[chezmoi](https://www.chezmoi.io/) fixed that. It keeps my dotfiles in a git repository and puts them in place on every machine, Mac or Windows, with one command. In this post I cover what chezmoi is, what I keep in it, how to set it up following the chezmoi quick start, and the few commands I use every day.

<!--more-->

## What Is chezmoi?

chezmoi (pronounced "shay-mwa") is a dotfile manager. Dotfiles are the config files in your home folder, like `.zshrc` and everything in `~/.config`. chezmoi is a single program that runs on macOS, Linux, and Windows.

Here is the big idea. chezmoi stores how you want your dotfiles to look in its own folder, `~/.local/share/chezmoi`. When you run `chezmoi apply`, it works out what each dotfile should contain and then makes the smallest set of changes needed to make your real files match.

The rest falls out of that:

1. chezmoi keeps a copy of each file you tell it to manage in `~/.local/share/chezmoi`. That folder is a git repository.
1. You push that repository to GitHub (or any git host).
1. On another machine, chezmoi clones the repository and applies the files to your home folder.

chezmoi calls its folder the **source** and your home folder the **destination**. Most chezmoi commands are about moving changes between the two.

## Why chezmoi?

There are a lot of ways to sync dotfiles. Here is why I picked chezmoi.

- **It runs everywhere.** The same repository works on my Macs and my Windows machines.
- **Your files are real files.** A lot of dotfile setups use symlinks. chezmoi copies real files into place, so nothing breaks when a tool replaces a symlink with a file.
- **You see changes before they happen.** `chezmoi diff` shows exactly what will change before you apply it.
- **Setting up a new machine is one command.** Clone and apply in one step.
- **It handles differences between machines.** Any file can be a template that changes based on the operating system or the machine name. You can also skip files on machines that don't need them.
- **It handles secrets.** It can encrypt files and pull values from password managers like 1Password and Bitwarden, so secrets never sit in your repository in plain text.

## What I Keep in chezmoi

Here is what is in my chezmoi source folder:

```text
~/.local/share/chezmoi
├── .gitattributes
├── dot_zshrc
├── dot_oh-my-zsh/
│   └── completions/
│       └── _docker
└── dot_config/
    ├── ghostty/
    │   └── config.ghostty
    ├── starship.toml
    ├── terminal/
    │   ├── Pro.terminal
    │   └── Powershell.terminal
    └── zsh/
        ├── bookmarks.json
        ├── theme.omp.json
        └── modules/
            ├── aliases.zsh
            ├── git-shortcuts.zsh
            ├── history.zsh
            ├── ...
            └── dependencies.zsh
```

chezmoi names files in its folder a little differently than in your home folder. A leading `.` becomes `dot_`, so `dot_zshrc` is `~/.zshrc` and `dot_config/ghostty/config.ghostty` is `~/.config/ghostty/config.ghostty`. chezmoi uses the same naming trick for other settings, like marking a file as private or as a template.

A few things worth pointing out:

- **My whole [zsh profile](/zsh-profile)**: the `.zshrc`, every module, the Oh My Posh prompt theme, and my folder bookmarks. This is the part that every machine uses, Mac and Windows.
- **My [Ghostty config](/ghostty-terminal).**
- **My exported macOS Terminal profiles**, so I can import them on a new Mac with a double-click.
- **One file inside Oh My Zsh.** chezmoi only manages the files you add. I let the Oh My Zsh installer own the `~/.oh-my-zsh` folder, and chezmoi only manages the one Docker completion file I put in it.

And a few things that are **not** in chezmoi on purpose:

- **Oh My Zsh, its plugins, and my command line tools.** The dependency check in my zsh profile tells me what to install. chezmoi can download things like Oh My Zsh for you with a [`.chezmoiexternal`](https://www.chezmoi.io/reference/special-files/chezmoiexternal-format/) file, but I haven't needed it.
- **Anything specific to one machine.** For example, the list of dependencies I told my profile to ignore on one machine stays on that machine.
- **Secrets.** No tokens, keys, or passwords live in my dotfiles.

## Install chezmoi

**macOS**

```shell
brew install chezmoi
```

**Windows**

```powershell
winget install twpayne.chezmoi
```

The [install page](https://www.chezmoi.io/install/) also lists Chocolatey, Scoop, and a one-line install script if you would rather use one of those.

On Windows you also need git. If you followed the Windows steps in my [zsh post](/zsh-profile#windows), you already have it from Git for Windows.

{{< ifpublished "/git-github-for-vibe-coders" >}}chezmoi keeps your dotfiles in a Git repository and syncs them through GitHub. If Git and GitHub are new to you, read [Git and GitHub for Vibe Coders](/git-github-for-vibe-coders) first. It covers installing Git and the GitHub CLI, signing in to GitHub, and telling Git who you are.{{< /ifpublished >}}

## Start Using chezmoi on Your First Machine

These steps follow the [chezmoi quick start](https://www.chezmoi.io/quick-start/). Do them once, on the machine that has the dotfiles you want to keep. The commands are the same on macOS and Windows. On Windows I run them in Git Bash.

1. Create the chezmoi source folder. This makes `~/.local/share/chezmoi` and turns it into a git repository.

    ```shell
    chezmoi init
    ```

1. Add your files. You can add a single file or a whole folder.

    ```shell
    chezmoi add ~/.zshrc
    chezmoi add ~/.config/zsh
    chezmoi add ~/.config/ghostty/config.ghostty
    ```

    This copies each file into the source folder. For example, `~/.zshrc` is copied to `~/.local/share/chezmoi/dot_zshrc`.

    {{< alert class="warning" >}}
**Note:** Adding a folder adds every file in it. Look through the folder first and leave out anything with a secret in it or anything that only belongs on this machine.
    {{</alert>}}

1. Add a `.gitattributes` file to the source folder so git stores every file with Mac style line endings.

    ```shell
    echo '* text=auto eol=lf' > ~/.local/share/chezmoi/.gitattributes
    ```

    This one matters when Windows is involved. Without it, git on Windows can convert your files to Windows line endings when it clones the repository, and zsh fails on those with confusing `command not found` errors.

    chezmoi skips files in its source folder that start with a `.` (other than its own `.chezmoi` files), so this file stays in the repository and never gets copied into your home folder.

1. See what chezmoi would change, and then apply it. Right after adding your files there won't be any changes, but these are the two commands you will use the most.

    ```shell
    chezmoi diff
    chezmoi -v apply
    ```

    Every chezmoi command takes `-v` to show exactly what it is changing and `-n` to do a dry run without changing anything. `chezmoi -n -v apply` is a great way to preview a change.

1. Open a shell in the source folder and commit your files.

    ```shell
    chezmoi cd
    git add .
    git commit -m "Initial commit"
    ```

1. Create a new **private** repository on GitHub named `dotfiles`, and then push to it.

    ```shell
    git remote add origin git@github.com:<your-github-user>/dotfiles.git
    git branch -M main
    git push -u origin main
    ```

    If you use the [GitHub CLI](https://cli.github.com/), `gh repo create dotfiles --private --source=. --push` creates the repository and pushes in one step.

1. Leave the source folder and go back to where you were.

    ```shell
    exit
    ```

{{< alert class="warning" >}}
**Note:** Make the repository private unless you have gone through every file and are sure there is nothing personal in it. Folder paths, machine names, and project names add up quickly.
{{</alert>}}

## Use chezmoi on Your Other Machines

This is where chezmoi pays off. The steps are the same on a Mac and on Windows.

1. Install chezmoi (see [Install chezmoi](#install-chezmoi)).
1. Initialize chezmoi with your dotfiles repository.

    ```shell
    chezmoi init git@github.com:<your-github-user>/dotfiles.git
    ```

    {{< alert class="warning" >}}
**Note:** A private repository needs you to be signed in to GitHub. The SSH address above works if this machine has an SSH key on your GitHub account. If it doesn't, run `gh auth login`, let it set up git with your GitHub credentials, and then use `https://github.com/<your-github-user>/dotfiles.git` instead.
    {{</alert>}}

1. Check what chezmoi is going to change in your home folder.

    ```shell
    chezmoi diff
    ```

1. If you are happy with the changes, apply them.

    ```shell
    chezmoi apply -v
    ```

    If you are not happy with the changes to a file, you can edit it first with `chezmoi edit <file>`, or run `chezmoi merge <file>` to merge the file on this machine with the one from your repository.

1. Open a new terminal. My zsh profile runs its dependency check and lists everything that is missing on this machine, with the command to install each one.

On Windows, chezmoi writes to your Windows user folder, `C:\Users\<you>`. Git Bash uses that same folder as its home folder, so zsh finds the `.zshrc` that chezmoi put there without any extra setup. That is what lets one set of dotfiles drive both my Macs and my Windows machines.

{{< alert class="warning" >}}
**Note:** If you install Oh My Zsh after chezmoi has put your `.zshrc` in place, add `--keep-zshrc` to the install command like the one below. Otherwise the Oh My Zsh installer replaces your `.zshrc` with its own template.
{{</alert>}}

```shell
sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)" "" --keep-zshrc
```

## Set Up a New Machine with One Command

Once you trust your dotfiles, you can do the clone and the apply in one step.

```shell
chezmoi init --apply git@github.com:<your-github-user>/dotfiles.git
```

If you use GitHub and your repository is named `dotfiles`, you can shorten it to `chezmoi init --apply <your-github-user>`. That short form uses an HTTPS address, so for a private repository, run `gh auth login` first.

## My Daily Workflow

Here is how a change gets from one machine to all of the others.

### Make the Change

There are two ways to change a file that chezmoi manages.

**Edit it through chezmoi.** This opens the copy in the chezmoi source folder. My `EDITOR` is set to `code --wait` in my [zsh profile](/zsh-profile), so it opens in VS Code. If you don't set an editor, chezmoi falls back to vi on macOS and Notepad on Windows.

```shell
chezmoi edit ~/.zshrc
chezmoi apply
```

**Edit the real file, then pull it back into chezmoi.** This is handy when you are already in the file when you decide to change it.

```shell
code ~/.config/zsh/modules/git-shortcuts.zsh
chezmoi re-add
```

`chezmoi re-add` copies every managed file that changed back into the source folder. My bookmark command even reminds me to run it after I add or remove a bookmark, since the bookmarks file is synced too.

If you aren't sure what changed, `chezmoi diff` shows the difference between the source folder and your home folder.

### Push the Change

```shell
chezmoi push
```

`chezmoi push` runs `git add`, `git commit`, and `git push` in the source folder for you. If your copy of chezmoi doesn't know the `push` command, update chezmoi, or do the same steps yourself after `chezmoi cd`.

### Pull It on the Other Machines

```shell
chezmoi update -v
```

`chezmoi update` pulls the latest changes from your repository and applies them. Then run `omz reload` (or open a new terminal) to pick up a shell change.

I use these so often that I have aliases for them in my zsh profile:

```shell
alias chp="chezmoi push"
alias chu="chezmoi update"
```

Since the profile is the same everywhere, the aliases work on my Windows machines too. So my whole workflow is: change the file, `chezmoi re-add`, `chp`. Then `chu` on the next machine I sit down at, Mac or Windows.

### Other Commands I Use

| Command | What it does |
| --- | --- |
| `chezmoi managed` | List every file chezmoi manages |
| `chezmoi diff` | Show what `chezmoi apply` would change |
| `chezmoi -n -v apply` | Show what `chezmoi apply` would do without changing anything |
| `chezmoi cd` | Open a shell in the source folder |
| `chezmoi git -- log` | Run any git command in the source folder |
| `chezmoi doctor` | Check that chezmoi and its tools are set up correctly |

## Handling Differences Between Machines

My machines aren't identical, but I haven't needed any chezmoi templates yet, even with Windows in the mix. Here is how I handle the differences, from simplest to most powerful.

### Write Files That Work Everywhere

The easiest difference to handle is the one your files handle themselves. My `.zshrc` adds the Homebrew folder to the PATH. That folder doesn't exist on Windows, so the line simply does nothing there. fnm and Oh My Posh are also wrapped in a check like `if command -v fnm`, so a machine that doesn't have them yet still opens a working shell.

### Keep Per-Machine Data in a Synced File

My folder bookmarks are a good example. Some bookmarks work everywhere, like my Downloads folder. Others point to a project folder that only exists on one machine.

Instead of keeping one bookmarks file per machine, `bookmarks.json` has a global section and a local section for each machine:

```json
{
  "global": {
    "dl": "~/Downloads"
  },
  "local": {
    "<machine name>": {
      "blog": "~/Development/blog"
    }
  }
}
```

The file is synced everywhere, and each machine only reads its own local section. Since the paths use `~` instead of my full home folder path, they work on every machine, Mac or Windows.

### Keep Per-Machine Files Out of chezmoi

The list of dependencies I told my profile to ignore is different on each machine. A Windows machine has no use for Homebrew or Ghostty, and a Mac that never runs Docker doesn't need Docker. So that file is simply not in chezmoi. chezmoi only manages files you add.

The catch is that `chezmoi add ~/.config/zsh` would pick it up if I ever re-added the whole folder. To make sure that never happens, list it in a `.chezmoiignore` file in the source folder.

```text
.config/zsh/.ignored-dependencies
```

### Skip Mac-Only Files on Windows

My Ghostty config and macOS Terminal profiles don't do anything on Windows. They are harmless sitting in the Windows `.config` folder, but you can tell chezmoi to skip them there. `.chezmoiignore` is always treated as a template, so you can check the operating system right in it.

```text
{{ if eq .chezmoi.os "windows" }}
.config/ghostty
.config/terminal
{{ end }}
```

Run `chezmoi ignored` on each machine to double check which files chezmoi is skipping there.

### Use Templates for Small Differences

When a file needs to be a little different on one machine, chezmoi can turn it into a [template](https://www.chezmoi.io/user-guide/templating/). Add the file with `--template` (or rename it in the source folder to end in `.tmpl`), and then use template code that checks the operating system or the machine name.

```text
{{ if eq .chezmoi.os "darwin" }}
export PATH="/opt/homebrew/bin:$PATH"
{{ end }}
```

Run `chezmoi data` to see every value you can use, like `.chezmoi.os` and `.chezmoi.hostname`.

## Keeping Secrets Out

It is easy to leak a secret in a dotfiles repository, so it is worth following a few rules:

- **Keep the repository private.**
- **Never put tokens or passwords in a managed file.** If a file needs one, use chezmoi's [password manager support](https://www.chezmoi.io/user-guide/password-managers/) to pull it in when the file is applied, or chezmoi's [encryption](https://www.chezmoi.io/user-guide/encryption/) for whole files.
- **Read the diff before you push.** `chezmoi git -- diff` shows exactly what is about to be committed.
- **Keep secrets out of your shell history too.** My [zsh profile](/zsh-profile) skips saving any command that starts with a space, which helps when you have to type a token on the command line.

## Wrapping Up

That completes my terminal setup. My [zsh profile](/zsh-profile) gives me a prompt and shortcuts I like, [Ghostty](/ghostty-terminal) gives me a fast terminal to run it in on my Macs, Windows Terminal runs the same profile on my Windows machines, and chezmoi makes sure every machine has the same setup.

The best part is how little I think about it now. I change something on one machine, run `chezmoi re-add` and `chp`, and the next time I sit down at another machine, `chu` brings it right over.

## References

- [chezmoi](https://www.chezmoi.io/)
- [Why use chezmoi?](https://www.chezmoi.io/why-use-chezmoi/)
- [Install chezmoi](https://www.chezmoi.io/install/)
- [chezmoi quick start](https://www.chezmoi.io/quick-start/)
- [chezmoi daily operations](https://www.chezmoi.io/user-guide/daily-operations/)
- [Manage machine-to-machine differences](https://www.chezmoi.io/user-guide/manage-machine-to-machine-differences/)
- [chezmoi templating](https://www.chezmoi.io/user-guide/templating/)
- [.chezmoiignore reference](https://www.chezmoi.io/reference/special-files/chezmoiignore/)
- [chezmoi editor setup](https://www.chezmoi.io/user-guide/tools/editor/)
- [chezmoi push command](https://www.chezmoi.io/reference/commands/push/)
- [chezmoi re-add command](https://www.chezmoi.io/reference/commands/re-add/)
- [chezmoi update command](https://www.chezmoi.io/reference/commands/update/)
- [chezmoi password manager support](https://www.chezmoi.io/user-guide/password-managers/)
- [chezmoi encryption](https://www.chezmoi.io/user-guide/encryption/)
- [GitHub CLI](https://cli.github.com/)
- [Git for Windows](https://gitforwindows.org/)
