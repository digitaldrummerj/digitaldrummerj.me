---
categories: ["developer tools", "terminal", "zsh"]
published: 2026-12-14T13:00:00Z
draft: true
title: "My Terminal Setup: A Modular Zsh Profile"
url: '/zsh-profile'
series: ["My Terminal Setup"]
toc: true
---

I spend a good part of every day in a terminal, and on every machine I use, Mac or Windows, that terminal runs zsh. If you have used zsh for a while, your `.zshrc` has probably turned into a junk drawer of aliases, PATH tweaks, and lines that installers added without asking.

I split mine up. My `.zshrc` is now short and only sets up the environment. Everything else lives in small modules, one per topic, with a built-in `help` command so I can find my own shortcuts and a dependency check that tells me what is missing on a new machine.

This is the first post in my **My Terminal Setup** series. In this post I walk through my zsh profile. {{< ifpublished "/ghostty-terminal" >}}Next up is the [Ghostty terminal](/ghostty-terminal) that it runs in on my Macs, and then how I keep all of it in sync on every machine with {{< postlink "/chezmoi-dotfiles" >}}chezmoi{{< /postlink >}}.{{< /ifpublished >}}

<!--more-->

## What You Get

Here is what this profile gives me every time I open a terminal:

- **A prompt that tells me where I am.** The current folder, the git branch and status, and the Node version for the project, all drawn by [Oh My Posh](https://ohmyposh.dev/).
- **Suggestions as I type.** Commands from my history show up in gray, and a typo turns red before I press Enter.
- **Better versions of the basics.** `ls` shows icons and git status, `cat` has syntax highlighting, and `cd` learns the folders I use the most.
- **Short commands for the tools I use all day.** `g s` for `git status`, `n i` for `npm install`, `fn u` to switch Node versions.
- **Bookmarks for folders** that work on every machine.
- **A `help` command** that lists all of my shortcuts.
- **A dependency check** that tells me what to install on a new machine.

## Install the Tools

I use this same profile on my Macs and on my Windows machines. On macOS everything comes from [Homebrew](https://brew.sh/). On Windows, zsh runs inside Git Bash and the tools come from winget.

Here is what each tool is for:

| Tool | What it does |
| --- | --- |
| [fnm](https://github.com/Schniz/fnm) | Fast Node Manager. Installs Node and switches versions per project |
| [Oh My Posh](https://ohmyposh.dev/) | Draws the prompt |
| [eza](https://eza.rocks/) | A modern `ls` with icons and git status |
| [bat](https://github.com/sharkdp/bat) | A `cat` with syntax highlighting and line numbers |
| [zoxide](https://github.com/ajeetdsouza/zoxide) | A smarter `cd` that remembers the folders you use |
| [fzf](https://github.com/junegunn/fzf) | Fuzzy finder, used for interactive `cd` |
| [jq](https://jqlang.org/) | Reads JSON. My bookmarks are stored in a JSON file |

{{< ifpublished "/git-github-for-vibe-coders" >}}The install steps below also install Git and the GitHub CLI. If those are new to you, [Git and GitHub for Vibe Coders](/git-github-for-vibe-coders) covers what they are and how to set them up.{{< /ifpublished >}}

You also need a [Nerd Font](https://www.nerdfonts.com/). Oh My Posh and eza use the extra icons in a Nerd Font. Without one, you get empty boxes instead of icons.

### macOS

1. Install [Homebrew](https://brew.sh/) if you don't have it yet.
1. Install the command line tools.

    ```shell
    brew install git gh jq fnm oh-my-posh eza bat zoxide fzf
    ```

1. Install the Nerd Font.

    ```shell
    brew install --cask font-jetbrains-mono-nerd-font
    ```

    I cover setting the font in the terminal in the {{< postlink "/ghostty-terminal" >}}Ghostty post{{< /postlink >}}.

### Windows

Windows doesn't come with zsh, but [Git for Windows](https://gitforwindows.org/) includes Git Bash, a small Linux-style environment that zsh can be added to. I run it in Windows Terminal.

1. Install Git for Windows, and PeaZip to unpack the zsh download.

    ```powershell
    winget install --id Git.Git -e --source winget
    winget install Giorgiotani.Peazip
    ```

1. Download the latest zsh package from [MSYS2](https://packages.msys2.org/package/zsh?repo=msys&variant=x86_64). The file is named like `zsh-<version>-x86_64.pkg.tar.zst`.
1. Open the file in PeaZip and extract it. You get an `etc` folder and a `usr` folder.
1. Copy the `etc` and `usr` folders into `C:\Program Files\Git`. When Windows asks, merge the folders and give it admin permission.
1. Open Git Bash and type `zsh` to make sure it starts. If zsh offers to create a config file for you, press **q** to quit without creating one. Your `.zshrc` comes from {{< postlink "/chezmoi-dotfiles" >}}chezmoi{{< /postlink >}}.
1. Make Git Bash start zsh for you by adding these lines to `~/.bashrc`.

    ```shell
    if [ -t 1 ]; then
      exec zsh
    fi
    ```

    The `-t 1` check only switches to zsh when Git Bash is running in a terminal window.

1. Install the command line tools.

    ```powershell
    winget install GitHub.cli
    winget install jqlang.jq
    winget install Schniz.fnm
    winget install JanDeDobbeleer.OhMyPosh --source winget
    winget install eza-community.eza
    winget install sharkdp.bat
    winget install ajeetdsouza.zoxide
    winget install junegunn.fzf
    ```

    Close and reopen your terminal afterward so it picks up the new PATH.

1. Install the Nerd Font.

    ```powershell
    winget install DEVCOM.JetBrainsMonoNerdFont
    ```

1. Set up [Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/). It comes with Windows 11. On Windows 10, install it with `winget install Microsoft.WindowsTerminal`.
    1. Open the Windows Terminal **Settings**.
    1. If you don't have a **Git Bash** profile yet, click **Add a new profile** and set the **Command line** to `C:\Program Files\Git\bin\bash.exe -li` and the **Starting directory** to `%USERPROFILE%`.
    1. Under **Startup**, set the **Default profile** to **Git Bash**.
    1. In the Git Bash profile, go to **Appearance** and set the **Font face** to **JetBrainsMono Nerd Font**.

{{< alert class="warning" >}}
**Note:** Git Bash uses your normal Windows user folder as its home folder, so `~/.zshrc` on Windows is `C:\Users\<you>\.zshrc`. That is the same folder chezmoi writes to on Windows, which is why the same dotfiles work on both.
{{</alert>}}

### Oh My Zsh and Plugins

These steps are the same on macOS and Windows. On Windows, run them in Git Bash.

1. Install [Oh My Zsh](https://ohmyz.sh/).

    ```shell
    sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
    ```

    {{< alert class="warning" >}}
**Note:** The Oh My Zsh installer replaces your `~/.zshrc` with its own template and saves your old one as `~/.zshrc.pre-oh-my-zsh`. If you already have a `.zshrc` you want to keep, add `"" --keep-zshrc` to the end of the command. On Windows, the installer will tell you it can't change your default shell. That is fine, since the `.bashrc` lines above start zsh for you.
    {{</alert>}}

1. Install the two community plugins that don't come with Oh My Zsh.

    ```shell
    git clone https://github.com/z-shell/zsh-eza ${ZSH_CUSTOM:-$HOME/.oh-my-zsh/custom}/plugins/zsh-eza
    git clone https://github.com/fdellwing/zsh-bat.git ${ZSH_CUSTOM:-$HOME/.oh-my-zsh/custom}/plugins/zsh-bat
    ```

    My copy of Oh My Zsh already includes `zsh-autosuggestions` and `zsh-syntax-highlighting` in its `plugins` folder. If yours doesn't, clone them from the [zsh-users](https://github.com/zsh-users) organization into the same custom plugins folder.

## How My Profile Is Organized

My `.zshrc` does four things, in this order:

1. Sets environment variables and the PATH.
1. Sets up Node with fnm.
1. Loads Oh My Zsh and its plugins, then Oh My Posh for the prompt.
1. Loads my modules.

Everything else lives in `~/.config/zsh`:

```text
~/.zshrc
~/.config/zsh/
├── theme.omp.json          # Oh My Posh prompt theme
├── bookmarks.json          # folder bookmarks
└── modules/
    ├── history.zsh
    ├── help.zsh
    ├── aliases.zsh
    ├── navigation.zsh
    ├── git-shortcuts.zsh
    ├── package-npm.zsh
    ├── package-fnm.zsh
    ├── ...
    └── dependencies.zsh
```

Why split it up?

- **It is easy to find things.** Git shortcuts are in `git-shortcuts.zsh`. I don't have to scroll through hundreds of lines.
- **It is easy to turn something off.** Comment out one `source` line and that whole feature is gone.
- **Changes are small.** When I sync my dotfiles with {{< postlink "/chezmoi-dotfiles" >}}chezmoi{{< /postlink >}}, a change to my npm shortcuts only touches the npm module.

## Environment and PATH

The top of my `.zshrc` sets the PATH and a few environment variables.

```shell
export PATH="/opt/homebrew/bin:$PATH"
export PATH="$PATH:/Applications/Visual Studio Code.app/Contents/Resources/app/bin"

export EDITOR="code --wait"
```

- **Homebrew goes first** so the Homebrew version of a tool wins over the older one that ships with macOS.
- **The VS Code folder** gives me the `code` command so I can open any file or folder from the terminal.
- **On Windows** neither folder exists, so those two lines do nothing there. Winget and the VS Code installer put their tools on the Windows PATH, and Git Bash picks that up.
- **`EDITOR`** tells other tools which editor to open. Git and chezmoi both use it. The `--wait` flag matters: without it, VS Code returns right away and the tool thinks you are already done editing.

## Node with fnm

I work on a lot of Node projects, and they don't all use the same Node version. fnm switches versions for me.

```shell
if command -v fnm >/dev/null 2>&1; then
  eval "$(fnm env --use-on-cd --corepack-enabled --shell zsh)"
fi
```

- **`--use-on-cd`** switches to the right Node version when I `cd` into a folder that has a `.nvmrc` or `.node-version` file. I never have to remember which project uses which version.
- **`--corepack-enabled`** turns on [Corepack](https://nodejs.org/api/corepack.html) so Yarn and pnpm come along with each Node version.
- **The `command -v` check** means a brand new machine that doesn't have fnm yet still opens a working shell instead of throwing an error.
- **It runs before Oh My Zsh** because the Oh My Zsh `npm` plugin needs `npm` on the PATH when it loads.

## Oh My Zsh and Plugins

Oh My Zsh gives me a plugin system and a pile of tab completions without having to wire them up myself.

```shell
export ZSH="$HOME/.oh-my-zsh"
ZSH_THEME=""
plugins=(git npm docker yarn gh fnm docker-compose zsh-autosuggestions zsh-interactive-cd zsh-syntax-highlighting zsh-eza zsh-bat)
zstyle ':omz:update' mode disabled
[ -f "$ZSH/oh-my-zsh.sh" ] && source "$ZSH/oh-my-zsh.sh"
```

- **`ZSH_THEME=""`** turns off the Oh My Zsh theme because Oh My Posh draws my prompt.
- **`mode disabled`** stops Oh My Zsh from asking to update itself when I open a terminal. I run `omz update` when I am ready for it.

Here is what each plugin does:

| Plugin | What it does |
| --- | --- |
| git, npm, yarn, docker, docker-compose, gh, fnm | Tab completion (and some aliases) for each of those tools |
| zsh-autosuggestions | Shows a gray suggestion from your history as you type. Press the right arrow to accept it |
| zsh-syntax-highlighting | Colors the command as you type. A command that doesn't exist turns red before you press Enter |
| zsh-interactive-cd | Press Tab after `cd` to pick a folder with fzf |
| zsh-eza | Sets up eza for the `ls` family of commands |
| zsh-bat | Points `cat` and `man` at bat |

If you change your profile, run `omz reload` to reload it without opening a new terminal. I alias that to `rl`.

## The Prompt with Oh My Posh

[Oh My Posh](https://ohmyposh.dev/) draws my prompt from a JSON theme file.

```shell
if command -v oh-my-posh >/dev/null 2>&1; then
  eval "$(oh-my-posh init zsh --config "$HOME/.config/zsh/theme.omp.json")"
fi
```

My theme is three lines:

1. The machine name and the full path of the current folder.
1. The git branch and status, plus the version of Node, Python, Go, .NET, Angular, Yarn, or PHP, but only when the folder is that kind of project.
1. The exit code of the last command if it failed, then the cursor.

Splitting the prompt over three lines means the cursor starts in the same spot every time, no matter how long the path or the git status gets. The machine name helps since I work across several machines, and the exit code tells me something failed even when the error scrolled off the screen.

Oh My Posh runs on macOS, Windows, and Linux, so the same theme file gives me the same prompt on every machine.

I also have a [Starship](https://starship.rs/) config in my dotfiles that I have been trying out, but Oh My Posh is the one that is turned on today.

## Loading the Modules

The rest of my `.zshrc` loads the modules.

```shell
ZSH_CONFIG="$HOME/.config/zsh"
source "$ZSH_CONFIG/modules/history.zsh"
source "$ZSH_CONFIG/modules/help.zsh"
source "$ZSH_CONFIG/modules/aliases.zsh"
source "$ZSH_CONFIG/modules/navigation.zsh"
source "$ZSH_CONFIG/modules/package-npm.zsh"
source "$ZSH_CONFIG/modules/package-yarn.zsh"
source "$ZSH_CONFIG/modules/package-fnm.zsh"
source "$ZSH_CONFIG/modules/git-shortcuts.zsh"
source "$ZSH_CONFIG/modules/copilot-shortcuts.zsh"
source "$ZSH_CONFIG/modules/docker-shortcuts.zsh"
source "$ZSH_CONFIG/modules/docker-compose-shortcuts.zsh"
source "$ZSH_CONFIG/modules/t3code.zsh"
source "$ZSH_CONFIG/modules/utilities.zsh"
source "$ZSH_CONFIG/modules/banner.zsh"
source "$ZSH_CONFIG/modules/dependencies.zsh"
```

The order matters:

- **`help.zsh` loads early** because the other modules register their help topics with it.
- **`git-shortcuts.zsh` loads after Oh My Zsh** because it removes the `g` alias from the Oh My Zsh git plugin so `g` can be my own command.
- **`dependencies.zsh` loads last** so any warnings print right above the prompt where I will see them.

I also have a few modules for specific projects I work on. I left those out of this post since they won't help anyone else, but they follow the same pattern.

### History

Good history settings are the cheapest productivity win in zsh. Here are the ones I use.

```shell
HISTFILE=$HOME/.zhistory
SAVEHIST=10000
HISTSIZE=10000

setopt INC_APPEND_HISTORY      # save each command right away
setopt share_history           # share history between open terminals
setopt hist_ignore_dups        # skip a command repeated back to back
setopt hist_expire_dups_first  # trim duplicates first when the file is full
setopt HIST_FIND_NO_DUPS       # don't show the same command twice when searching
setopt HIST_IGNORE_SPACE       # don't save commands that start with a space
setopt hist_verify             # show a history expansion before running it
setopt EXTENDED_HISTORY        # save a timestamp with each command
setopt HIST_REDUCE_BLANKS      # strip extra spaces
```

The two that make the biggest difference:

- **`share_history`** means a command I run in one tab shows up when I press the up arrow in another tab.
- **`HIST_IGNORE_SPACE`** means any command that starts with a space is not saved. If you ever have to type a token or password on the command line, put a space in front of it so it never lands in your history file.

### Better ls, cat, and cd

These aliases swap the classic commands for the modern tools I installed earlier.

```shell
alias cat="bat"
alias cd="z"

alias ls='eza --icons=always --group-directories-first --git-repos --header'
alias ll='eza -l --icons=always --group-directories-first --git --all --header --long'
alias lt='eza -L 3 --icons=always --group-directories-first --tree'
```

- **`cat`** now has syntax highlighting and line numbers.
- **`cd`** is zoxide. It works like normal `cd` with a path, but it also remembers the folders you visit so `cd blog` takes you to the blog folder you use the most from anywhere.
- **`ls`, `ll`, and `lt`** show icons, put folders first, and show the git status of each file. `lt` shows a tree three levels deep.

zoxide gets set up with one line at the very end of my `.zshrc`, which is where its docs say to put it.

```shell
eval "$(zoxide init zsh)"
```

### One-Letter Shortcuts

I have a short command for each tool I use all day. They all follow the same pattern: a few letters map to the commands I type the most, and anything the shortcut doesn't know gets passed straight through to the real tool. That means `g push --force-with-lease` still works even though there is no `g` shortcut for it.

Here is a trimmed version of my git shortcut.

```shell
unalias g 2>/dev/null

g() {
  local cmd=$1
  (( $# )) && shift

  case $cmd in
    ''|h|help) _help_git ;;
    s)   git status "$@" ;;
    d)   git diff "$@" ;;
    cm)  git add . && git commit -m "$*" ;;
    cp)  git add . && git commit -m "$*" && git push ;;
    psu) git push -u origin HEAD ;;
    *)   git "$cmd" "$@" ;;
  esac
}
```

Here are the shortcuts I use the most:

| I type | It runs |
| --- | --- |
| `g s` | `git status` |
| `g cm 'fix typo'` | `git add .` and `git commit -m 'fix typo'` |
| `g cp 'fix typo'` | Same as `g cm`, then `git push` |
| `g psu` | Push a new branch and set its upstream |
| `g ll` | A pretty one-line git log graph |
| `n i` / `n d` | `npm install` / `npm run dev` |
| `yn i` | `yarn install` |
| `fn u` | Use the project's Node version and install it if it is missing |
| `c 'add tests'` | Start the GitHub Copilot CLI with that prompt |
| `dkr` / `dkrc` | Docker and Docker Compose shortcuts |
| `t` | My [T3 Code](/t3-code-setup) service shortcuts |

Since I use this same profile on Windows too, the shortcuts are the same on every machine, and my fingers don't have to care which computer I am on.

### Folder Bookmarks

The `bookmark` command (or `bk` for short) saves folders I go to all the time.

```shell
bk add blog            # bookmark the current folder on this machine
bk add dl -Global      # bookmark the current folder on every machine
bk blog                # go to the blog bookmark
to blog                # same thing
f blog                 # open the blog bookmark in Finder (macOS)
cd ~blog               # every bookmark is also a zsh named folder
bk list                # show my bookmarks
```

The bookmarks live in `~/.config/zsh/bookmarks.json`. Global bookmarks work on every machine, and local bookmarks are saved under the machine's name so each machine gets its own. Since chezmoi syncs that file, a global bookmark I add on one machine shows up on all of the others. More on that in the {{< postlink "/chezmoi-dotfiles" >}}chezmoi post{{< /postlink >}}.

The named folder trick is handy. Because every bookmark is also a zsh named folder, I can use it anywhere a path goes, like `cp report.pdf ~dl/`.

### A Built-In Help Command

I have a lot of shortcuts, and I don't remember all of them. So my profile has its own `help` command.

```shell
help          # list every help topic
help git      # show all of the git shortcuts
g h           # same thing, from the shortcut itself
```

Each module registers its own help topic when it loads, so adding a new module also adds its help. The startup message reminds me that `help` exists.

### Dependency Check

The last module checks that every tool the profile uses is installed. It only looks for the commands, fonts, and plugins on disk and doesn't call Homebrew, so it doesn't slow down opening a terminal.

Each dependency is one line with a name, a description, how to check for it, and how to install it.

```shell
_dep fnm        'Fast Node Manager'          cmd:fnm         'brew install fnm'
_dep oh-my-posh 'Oh My Posh (prompt)'        cmd:oh-my-posh  'brew install oh-my-posh'
_dep eza        'eza (ls, ll, la, lt)'       cmd:eza         'brew install eza'
_dep ghostty    'Ghostty (terminal)'         dir:/Applications/Ghostty.app  'brew install --cask ghostty'
```

If anything is missing, I get a warning with the exact command to install it. It also checks every plugin in the Oh My Zsh `plugins` list.

```shell
deps                  # show every dependency and whether it is installed
deps install          # install everything that is missing (asks first)
deps ignore docker    # stop warning about docker on this machine
```

This is what makes a new machine painless. chezmoi puts my profile on the machine, I open a terminal, and the profile tells me exactly what to install. `deps ignore` is for the machine that doesn't need everything, like a Mac that never runs Docker. That ignore list is saved per machine and is not synced.

My dependency check was written on a Mac, so the install commands it shows are Homebrew commands. On Windows, use the winget commands from the [install steps](#windows) instead, and run `deps ignore` for the Mac-only items like `brew`, `ghostty`, and the fonts so they stop showing up as missing.

## Let Installers Edit the Bottom

Plenty of installers add lines to your `.zshrc` without asking. Docker Desktop adds its completions, and other tools add a folder to the PATH.

Instead of fighting that, the bottom of my `.zshrc` has a section just for them.

```shell
# ================================================================
# ADDED BY INSTALLERS
# ================================================================
# Tools append their setup below. Move anything worth keeping into a module.
```

Installers append to the end of the file, so their lines land under that heading. Every so often I look at what is there and move anything worth keeping into a module.

## Wrapping Up

My zsh profile went from one long file to a short `.zshrc` and a folder of small modules. It is easier to find things, easier to change things, and the `help` and `deps` commands mean I am never stuck wondering what a shortcut was or why something isn't working on a new machine.

{{< ifpublished "/ghostty-terminal" >}}Next up in the series is the [Ghostty terminal](/ghostty-terminal) that all of this runs in, and then I show how I keep it in sync on every machine with {{< postlink "/chezmoi-dotfiles" >}}chezmoi{{< /postlink >}}.{{< /ifpublished >}}

## References

- [Oh My Zsh](https://ohmyz.sh/)
- [Oh My Zsh on GitHub](https://github.com/ohmyzsh/ohmyzsh)
- [Oh My Posh](https://ohmyposh.dev/)
- [Oh My Posh install for macOS](https://ohmyposh.dev/docs/installation/macos)
- [Homebrew](https://brew.sh/)
- [fnm (Fast Node Manager)](https://github.com/Schniz/fnm)
- [eza](https://eza.rocks/)
- [bat](https://github.com/sharkdp/bat)
- [zoxide](https://github.com/ajeetdsouza/zoxide)
- [fzf](https://github.com/junegunn/fzf)
- [zsh-eza plugin](https://github.com/z-shell/zsh-eza)
- [zsh-bat plugin](https://github.com/fdellwing/zsh-bat)
- [Nerd Fonts](https://www.nerdfonts.com/)
- [Zsh history options](https://zsh.sourceforge.io/Doc/Release/Options.html#History)
