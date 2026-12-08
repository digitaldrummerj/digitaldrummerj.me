---
categories: ["developer tools", "terminal", "ghostty"]
published: 2026-12-15T13:00:00Z
draft: true
title: "My Terminal Setup: Configuring the Ghostty Terminal"
url: '/ghostty-terminal'
series: ["My Terminal Setup"]
toc: true
---

In the [last post](/zsh-profile) I walked through my zsh profile. All of that runs inside a terminal app, and on my Macs that app is [Ghostty](https://ghostty.org/).

Ghostty is a free, open source terminal that is fast, looks and feels like a real Mac app, and has tabs and splits built in. The part I like the most is that the whole configuration is one plain text file. That makes it easy to read, easy to change, and easy to sync to every machine.

In this post I cover why I use Ghostty, how to install it, and every setting in my config file and why I picked it.

<!--more-->

## Why Ghostty?

Here is what sold me on it.

- **It is fast.** Ghostty draws with the GPU, so scrolling through a big log or a long build output stays smooth.
- **It is a real Mac app.** Windows and tabs use the native macOS controls, so it behaves like every other app on my Mac.
- **Splits are built in.** I can split a window into several terminals without learning tmux.
- **The config is one text file.** No settings screens to click through. That also means it syncs perfectly with {{< postlink "/chezmoi-dotfiles" >}}chezmoi{{< /postlink >}}.
- **Hundreds of built-in themes.** Changing the whole color scheme is one line.
- **Good defaults.** Ghostty works fine with an empty config file. Everything in my config is something I chose to change.

## Install Ghostty

**macOS**

```shell
brew install --cask ghostty
```

You can also download it from [ghostty.org](https://ghostty.org/download).

**Windows**

Ghostty runs on macOS and Linux. There is no Windows version. On my Windows machines I run the same zsh profile in Windows Terminal instead, and I cover setting that up in the [zsh post](/zsh-profile#windows).

## Install the Font

I use [JetBrains Mono](https://www.jetbrains.com/lp/mono/) in its [Nerd Font](https://www.nerdfonts.com/) version. JetBrains Mono is easy to read, and the Nerd Font version adds the icons that eza and Oh My Posh use from my [zsh profile](/zsh-profile).

```shell
brew install --cask font-jetbrains-mono-nerd-font
```

## Where the Config Lives

Ghostty reads its config from `~/.config/ghostty/config.ghostty`. Create the folder and file if they don't exist yet.

```shell
mkdir -p ~/.config/ghostty
touch ~/.config/ghostty/config.ghostty
```

{{< alert class="warning" >}}
**Note:** Before Ghostty 1.2.3 the file was named `config` instead of `config.ghostty`. On macOS, Ghostty also reads `~/Library/Application Support/com.mitchellh.ghostty/config.ghostty`. I use the `~/.config` location because it is the same path on macOS and Linux and it is where chezmoi already keeps my other config files.
{{</alert>}}

A few shortcuts make editing the config easy:

- **Cmd+,** opens the config file.
- **Cmd+Shift+,** reloads the config so you can see a change without restarting Ghostty.

Every line in the file is `setting = value`, and lines that start with `#` are comments. For most settings, if the same setting is in the file twice, the last one wins.

## My Config

Here is my config, one section at a time.

### Font

```text
font-family = "JetBrainsMono Nerd Font"
font-size = 22
font-thicken = true
adjust-cell-height = 3
adjust-cursor-thickness = 2
```

- **`font-size = 22`** is big. I am blind as a bat, and I would rather have bigger text than lean into the screen all day. Pick what is comfortable for you.
- **`font-thicken`** draws the text with a slightly thicker stroke, which makes it a little bolder and smoother. It only works on macOS.
- **`adjust-cell-height`** adds a little extra space between lines so a screen full of text doesn't feel crowded.
- **`adjust-cursor-thickness`** makes the bar and outline cursors a bit thicker so they are easier to spot.

To see the exact name to use for an installed font, run `ghostty +list-fonts`.

### Theme and Colors

```text
theme = Adwaita Dark
background = #1e1e1e
foreground = #d4d4d4
```

Ghostty ships with hundreds of themes. Run `ghostty +list-themes` to browse them with a live preview, and then put the name you like on the `theme` line.

Any color you set yourself overrides the theme. I like the Adwaita Dark colors, but I override the background and text with a dark gray and a light gray. They are the same two colors VS Code's Dark+ theme uses.

If you want the terminal to follow the macOS light and dark mode, you can give it a pair of themes instead.

```text
theme = light:Neobones Light,dark:Argonaut
```

### Window

```text
background-opacity = 0.98
background-blur = 20

window-padding-x = 10
window-padding-y = 10
window-padding-balance = true
window-colorspace = display-p3

macos-titlebar-style = tabs
window-save-state = always
```

- **`background-opacity`** and **`background-blur`** make the window just barely see-through, with whatever is behind it blurred so it doesn't distract. At 0.98 it is subtle. Lower the number if you want more see-through.
- **`window-padding-x`** and **`window-padding-y`** keep the text from touching the edges of the window, and **`window-padding-balance`** spreads any leftover space evenly around the edges.
- **`window-colorspace = display-p3`** reads colors in the wider color range that Mac displays support, so colors come out a bit more vivid.
- **`macos-titlebar-style = tabs`** puts the tabs in the title bar instead of in a bar under it, which gives me back a line of screen space.
- **`window-save-state = always`** brings back my windows, tabs, and splits the next time I open Ghostty. The programs that were running in them don't come back, but the layout does.

{{< alert class="warning" >}}
**Note:** Older versions of Ghostty called the blur setting `background-blur-radius`. It still works, but `background-blur` is the current name. If you are on macOS 26 or later, you can also try `background-blur = macos-glass-regular` for the native macOS glass look.
{{</alert>}}

### Cursor and Mouse

```text
cursor-style = block
cursor-style-blink = false
cursor-color = white
cursor-text = black
cursor-click-to-move = true
mouse-hide-while-typing = true
```

- **A solid block cursor that doesn't blink** is easy to find on a big screen, and it isn't distracting while I am reading code.
- **`cursor-color`** and **`cursor-text`** make the cursor white with black text under it, so the letter under the cursor is still readable.
- **`cursor-click-to-move`** lets me click in the command I am typing to move the cursor there, instead of holding down the arrow keys. It needs the shell integration covered next.
- **`mouse-hide-while-typing`** hides the mouse pointer when I start typing so it isn't sitting on top of my text.

### Shell Integration

```text
shell-integration = detect
shell-integration-features = no-cursor,sudo,title
```

Shell integration lets Ghostty and zsh talk to each other. With `detect`, Ghostty sees that I am running zsh and sets it up for me. There is nothing to add to my `.zshrc`.

Here is what it gets me:

- **New tabs and splits open in the same folder** as the terminal I was just in.
- **Jump between prompts** with **Cmd+Up** and **Cmd+Down** to scroll back to where each command started.
- **No "are you sure" prompt** when closing a terminal that is just sitting at a prompt.
- **Clicking to move the cursor** in the command you are typing, from the `cursor-click-to-move` setting above.

The features line turns a few things on and off:

- **`no-cursor`** keeps my block cursor. By default, shell integration switches the cursor to a thin bar while you are at a prompt. I used to force a block cursor with escape codes in my `.zshrc`, and this one setting replaced all of that.
- **`sudo`** keeps Ghostty's terminal settings when I run a command with `sudo`, so full screen programs still draw correctly.
- **`title`** sets the window and tab title to the current folder or running command, so I can tell my tabs apart.

### Clipboard

```text
copy-on-select = true
clipboard-read = allow
clipboard-write = allow
```

- **`copy-on-select`** copies text to the clipboard as soon as I select it. No Cmd+C needed.
- **`clipboard-read`** and **`clipboard-write`** let programs running in the terminal read from and write to the clipboard. Writing is allowed by default, but reading asks first.

{{< alert class="warning" >}}
**Note:** Setting `clipboard-read = allow` means any program running in the terminal can read your clipboard without asking, including programs on a server you SSH into. If you copy passwords or tokens, consider leaving it at the default of `ask`.
{{</alert>}}

### Keyboard

```text
macos-option-as-alt = true
keybind = cmd+k=clear_screen
```

- **`macos-option-as-alt`** makes the Option key act like the Alt key. In zsh, that means **Option+B** and **Option+F** jump back and forward a word at a time. The trade-off is that Option no longer types special characters like accented letters in the terminal.
- **Cmd+K** clears the screen. This is already the default on macOS, but I keep it in my config so I remember it is there.

### Splits

Splits let you divide one window into several terminals. They are great for keeping a dev server running in one split while you work in another.

```text
keybind = cmd+shift+e=new_split:up
keybind = cmd+shift+d=new_split:down
keybind = cmd+shift+s=new_split:left
keybind = cmd+shift+f=new_split:right
keybind = cmd+shift+z=toggle_split_zoom

unfocused-split-opacity = 0.7
unfocused-split-fill = #0d1117
split-divider-color = #2a3140
```

The E, S, D, and F keys sit under your left hand in the same shape as the arrow keys, so **Cmd+Shift** plus one of them opens a new split in that direction. **Cmd+Shift+Z** zooms the current split to fill the whole window, and pressing it again puts it back.

The other three settings dim the splits I am not typing in and color the line between splits, so I can tell at a glance which split has focus.

Ghostty has more split shortcuts built in that I use all the time:

| Shortcut | What it does |
| --- | --- |
| **Cmd+D** | New split to the right |
| **Cmd+Shift+D** | New split below |
| **Cmd+[** / **Cmd+]** | Go to the previous or next split |
| **Cmd+Option+Arrow** | Go to the split in that direction |
| **Cmd+Ctrl+Arrow** | Make the current split bigger in that direction |
| **Cmd+Ctrl+=** | Make all of the splits the same size |
| **Cmd+Shift+Enter** | Zoom the current split |

Run `ghostty +list-keybinds --default` to see every built-in shortcut.

### Closing

```text
confirm-close-surface = false
```

By default, Ghostty asks before closing a tab or split that has something running in it. I turned that off so closing a tab or split is instant.

{{< alert class="warning" >}}
**Note:** With this off, closing a tab that is running a dev server or a long build stops it with no warning. If that sounds like something you would do by accident, leave this setting out.
{{</alert>}}

### Scrollback

```text
scrollback-limit-lines = 10000
```

This keeps the last 10,000 lines of output for each terminal so I can scroll back through a long build.

{{< alert class="warning" >}}
**Note:** Watch out for `scrollback-limit`. It is easy to read `scrollback-limit = 10000` as 10,000 lines, but it is measured in bytes, and newer versions of Ghostty call it `scrollback-limit-bytes`. 10,000 bytes is only a screen or two of text. The default is 50 MB, so either leave it out or use `scrollback-limit-lines` if you want to limit by lines.
{{</alert>}}

## Handy Ghostty Commands

The `ghostty` command has a few helpers that make working on the config easier.

| Command | What it does |
| --- | --- |
| `ghostty +list-themes` | Browse the built-in themes with a preview |
| `ghostty +list-fonts` | List the fonts Ghostty can see and their exact names |
| `ghostty +list-keybinds` | List your keyboard shortcuts |
| `ghostty +show-config` | Show the settings that are actually in effect |
| `ghostty +validate-config` | Check your config file for mistakes |

Inside Ghostty, shell integration puts the `ghostty` command on your PATH. In any other terminal, it lives at `/Applications/Ghostty.app/Contents/MacOS/ghostty`.

`+show-config` is the one I use the most. It shows what Ghostty is really using after all of the duplicates and defaults are worked out. For example, it shows `scrollback-limit = 10000` as `scrollback-limit-bytes = 10000`, which makes the mix-up in the scrollback note above easy to spot.

## Wrapping Up

Ghostty gives me a fast terminal that feels like a Mac app, with splits built in and a config that is a single text file. Every setting in my file is there for a reason, and `ghostty +show-config` makes it easy to check what is actually in effect.

Since the config is just a file in `~/.config/ghostty`, keeping it the same on every Mac is easy. In the last post of the series, I show how I use {{< postlink "/chezmoi-dotfiles" >}}chezmoi{{< /postlink >}} to keep my Ghostty config and my [zsh profile](/zsh-profile) in sync on every machine.

## References

- [Ghostty](https://ghostty.org/)
- [Ghostty docs](https://ghostty.org/docs)
- [Installing Ghostty](https://ghostty.org/docs/install/binary)
- [Ghostty configuration](https://ghostty.org/docs/config)
- [Ghostty option reference](https://ghostty.org/docs/config/reference)
- [Ghostty keybind reference](https://ghostty.org/docs/config/keybind/reference)
- [Ghostty color themes](https://ghostty.org/docs/features/theme)
- [Ghostty shell integration](https://ghostty.org/docs/features/shell-integration)
- [JetBrains Mono](https://www.jetbrains.com/lp/mono/)
- [Nerd Fonts](https://www.nerdfonts.com/)
