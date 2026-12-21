---
categories: ["AI", "t3 code", "developer tools", "vs code"]
published: 2026-12-12T13:00:00Z
draft: true
title: "T3 Code: Opening a Project in VS Code over SSH"
url: '/t3-code-open-in-vscode-ssh'
series: ["Using T3 Code"]
toc: true
---

Agents do most of the work in T3 Code, but sometimes you want to open the code yourself to look around, make a quick change, or run something in the debugger. When the thread is running on your own computer, the **Open in VS Code** button opens the project right in VS Code.

When the thread is running on one of your [linked machines](/t3-code-linked-environments), the files aren't on your computer. Instead, T3 Code opens VS Code connected to the other machine over SSH, using VS Code's Remote - SSH extension. You browse and edit the files on that machine as if they were local.

In this post I am going to cover how that works, how to turn on SSH on macOS and Windows, how to set up an SSH key so you aren't typing passwords, and what to check when it doesn't work.

<!--more-->

## How It Works

In a thread, click **Open** in the toolbar (it shows **Open in VS Code** or your favorite editor), or press **Cmd+O** (**Ctrl+O** on Windows). You can also open individual files from the file menu with **Open with**, or by clicking a file link in the chat.

- **If the thread runs on this computer**, the project opens in VS Code like any other folder.
- **If the thread runs on another machine**, T3 Code builds a link that tells VS Code to connect to that machine over SSH and open the project's folder there.

For the second case, T3 Code needs two things from the other machine:

- **The machine's address.** It uses the machine's Tailscale MagicDNS name, like `office-desktop.cat-crocodile.ts.net`. If Tailscale isn't running, it falls back to the machine's local network name, like `office-desktop.local`.
- **The username.** It uses the account that runs T3 Code on that machine.

The SSH connection goes straight from your computer to the other machine, over your tailnet. It doesn't go through T3 Connect.

It isn't only VS Code. The same thing works with VS Code Insiders, Cursor, VSCodium, Zed, and JetBrains IDEs, as long as the editor is installed on your computer.

## What You Need

1. **Tailscale on both machines.** If you followed [the Tailscale post](/tailscale-setup) and [linked your machines](/t3-code-linked-environments), you already have this.
1. **VS Code and the Remote - SSH extension** on the computer you are sitting at.
1. **An SSH server** turned on for each machine you want to open projects on.
1. **An SSH key** on your computer that the other machine trusts, so VS Code can connect without a password prompt.

## Install the Remote - SSH Extension

Install the [Remote - SSH](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-ssh) extension from the Extensions view in VS Code, or from the command line.

```shell
code --install-extension ms-vscode-remote.remote-ssh
```

## Turn On SSH on Each Machine

Do this on every machine that runs threads you want to open in VS Code.

### macOS

On the Mac, turning on **Remote Login** enables SSH.

1. Open **System Settings**.
1. Go to **General**.
1. Go to **Sharing**.
1. Toggle on **Remote Login**.

### Windows

1. Open PowerShell as an administrator.
1. Install the OpenSSH server.

    ```powershell
    Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
    ```

1. Restart the computer.
1. Start the SSH service.

    ```powershell
    Start-Service sshd
    ```

    If it says it can't find `sshd`, check whether the OpenSSH server is installed.

    ```powershell
    Get-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
    ```

    - **Installed**: The feature is present, so the problem is elsewhere.
    - **NotPresent**: It is not installed. Re-run step 2.
    - **Pending**: It is staged but incomplete. Restart your PC, then check again.

1. Set the SSH service to start automatically.

    ```powershell
    Set-Service -Name sshd -StartupType 'Automatic'
    ```

## Set Up an SSH Key

With an SSH key, VS Code connects without asking for a password every time. Do these steps on the computer you are sitting at.

1. Check whether you already have a key.

    ```shell
    ls ~/.ssh/id_ed25519.pub
    ```

1. If you don't, create one. Press **Enter** to accept the default location, and add a passphrase if you would like.

    ```shell
    ssh-keygen -t ed25519
    ```

1. Copy the public key to each machine.

    **macOS (or Linux) machines**

    ```shell
    ssh-copy-id <username>@office-desktop
    ```

    **Windows machines**

    Windows keeps the trusted keys for administrator accounts in a different file than it does for normal accounts, so `ssh-copy-id` doesn't work for most people. Instead, copy the contents of `~/.ssh/id_ed25519.pub` from your computer, then run the following in PowerShell as an administrator on the Windows machine.

    ```powershell
    Add-Content -Force -Path "$env:ProgramData\ssh\administrators_authorized_keys" -Value "<paste your public key here>"
    icacls.exe "$env:ProgramData\ssh\administrators_authorized_keys" /inheritance:r /grant "Administrators:F" /grant "SYSTEM:F"
    ```

    If your Windows account is **not** an administrator, put the key in `C:\Users\<username>\.ssh\authorized_keys` instead.

1. Test the connection from a terminal. The first time, type **yes** to trust the machine.

    ```shell
    ssh <username>@office-desktop
    ```

    If you get in without typing a password, you are ready to go.

## Open the Project

1. Open a thread that runs on the other machine.
1. Click **Open in VS Code**.
1. VS Code opens a new window connected to the other machine. The first time you connect to a machine, VS Code installs its server there, which takes a minute.

If VS Code asks for the platform of the remote host, pick **macOS**, **Windows**, or **Linux** for that machine. To stop it from asking, set `remote.SSH.remotePlatform` for that host in your VS Code settings.

```json
"remote.SSH.remotePlatform": {
  "office-desktop.cat-crocodile.ts.net": "windows"
}
```

## Troubleshooting

- **T3 Code says No SSH route to the machine.** T3 Code couldn't find an address to use. Make sure Tailscale is running on that machine with MagicDNS turned on, and that its SSH server is running. You can also tell T3 Code exactly how to reach it: go to **Settings** -> **Connections** -> **Environments**, click **Routes** on the machine's row, and add an SSH route with `username@host` or an SSH alias from your `~/.ssh/config`.
- **Permission denied.** The other machine doesn't trust your key. Repeat the steps in [Set Up an SSH Key](#set-up-an-ssh-key), and on Windows double check that the key went into the right file for your account type.
- **Wrong username.** T3 Code uses the account that runs T3 Code on the other machine. If you log in to that machine with a different account, add an SSH route with the right username as described above.
- **It connects, but the folder is empty or missing.** Make sure the thread's project is checked out on that machine. If the thread uses a worktree, the worktree has to still exist.

## Wrapping Up

Being able to open any thread's project in VS Code, no matter which machine it runs on, makes it easy to jump in and look at what the agent is doing. Turn on SSH, set up your key once, and the **Open in VS Code** button just works.

{{< ifpublished "/t3-code-remove-linked-environments" >}}Next up, [Removing Linked Environments and Revoking Connections](/t3-code-remove-linked-environments).{{< /ifpublished >}}

## References

- [VS Code Remote Development using SSH](https://code.visualstudio.com/docs/remote/ssh)
- [Remote - SSH Extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-ssh)
- [Key-based authentication in OpenSSH for Windows](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_keymanagement)
- [Get started with OpenSSH for Windows](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse)
- [T3 Code Remote Access](https://github.com/pingdotgg/t3code/blob/main/docs/user/remote-access.md)
