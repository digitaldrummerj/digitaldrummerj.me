---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-13T13:00:00Z
draft: true
title: "T3 Code: Removing Linked Environments and Revoking Connections"
url: '/t3-code-remove-linked-environments'
series: ["Setting Up T3 Code"]
toc: true
---

Machines don't stick around forever. You replace an old laptop, give a desktop to one of the kids, wipe a machine to start over, or simply stop using one. When that happens, you want to make sure it can no longer reach your other machines, and that your agents stop trying to use it.

Connecting machines in T3 Code takes a few layers, like pairing, linking, and T3 Connect, and each one has its own way to remove it. In this post I am going to cover which one you need, how to unlink a machine, remove it from the desktop app, revoke its access, free up a T3 Connect slot, and completely retire a background machine.

<!--more-->

## Which One Do You Need?

| I want to... | Do this |
| --- | --- |
| Stop the agents on one machine from working on another machine | [Unlink the environment](#unlink-a-linked-environment) |
| Stop seeing a machine and its threads in my desktop app | [Remove the environment from the desktop app](#remove-an-environment-from-the-desktop-app) |
| Cut off an app, phone, or machine that is connected to this machine | [Revoke its access](#revoke-access-on-the-machine-itself) |
| Make room for another machine on my free T3 Connect account | [Deregister it from T3 Connect](#free-up-a-t3-connect-slot) |
| Get rid of a background machine for good | [Retire it completely](#retire-a-background-machine-completely) |

## Unlink a Linked Environment

Unlinking stops the agents on one machine from working with the threads on another. Your threads stay where they are on both machines.

1. Go to **Settings** -> **Connections** -> **Environments**.
1. Scroll down to **Linked environments**.
1. Click **Forget** next to the machine.
1. Confirm. Agents on this machine stop working on that machine, and their session on that machine ends too, if it answers.

Remember that [links are one way](/t3-code-linked-environments#link-the-machines). If you linked both machines to each other, forget the link on both machines.

If the other machine was offline when you forgot the link, its session there doesn't get cleaned up. Revoke it from that machine later. It is listed under **Authorized clients** as **T3 Code** followed by the name of the machine it came from. See [Revoke Access on the Machine Itself](#revoke-access-on-the-machine-itself).

You can also unlink from the command line, which is handy on a background machine.

```shell
npx t3 environment list
npx t3 environment unlink <environment-id>
```

{{< alert class="warning" >}}
**Note:** A link that isn't used for 30 days expires on its own. If you just stop using a machine, its links go away eventually, but don't count on that when you are getting rid of a machine.
{{</alert>}}

## Remove an Environment from the Desktop App

Removing an environment makes your desktop app forget a machine you paired with it. The machine and its threads aren't touched. They just stop showing up in this app.

1. Go to **Settings** -> **Connections** -> **Environments**.
1. Click the three dots at the end of the machine's row.
1. Click **Remove from this device**.
1. Confirm. This forgets the machine's pairing, credentials, and cached threads in this app.

If you only want to hide a machine for a while, switch off the toggle on its row instead. It stays saved, and you can switch it back on at any time.

## Revoke Access on the Machine Itself

The steps above clean things up on your side. To make sure a machine, phone, or app can't connect to **this** machine anymore, revoke its access here.

1. Go to **Settings** -> **Connections** -> **Sharing & access**.
1. Under **Authorized clients**, click **Revoke** next to the client you want to cut off.

If you aren't sure which client is which, **Revoke all other clients** signs out everything except the app you are using. They have to pair again with a new pairing link before they can reconnect.

On a background machine without the desktop app, use the command line.

1. List and revoke the connected clients.

    ```shell
    npx t3 auth session list
    npx t3 auth session revoke <session-id>
    ```

1. List and revoke any pairing links that were never used. These are the links you created with `npx t3 pair`.

    ```shell
    npx t3 auth pairing list
    npx t3 auth pairing revoke <id>
    ```

1. If you turned on approval for T3 Connect devices, revoke any approved devices you no longer use.

    ```shell
    npx t3 auth connect-device list
    npx t3 auth connect-device revoke <code>
    ```

## Free Up a T3 Connect Slot

A free T3 Connect account can only link 3 machines. To make room for a new one, deregister one you no longer use.

- **Desktop app**: Open your account menu, go to **T3 Connect**, and click **Deregister**.
- **Command line**: On the machine itself, run one of the following.

    ```shell
    # Turn off T3 Connect but keep the sign-in
    npx t3 connect unlink

    # Turn off T3 Connect and sign out
    npx t3 connect logout
    ```

If you link your machines over [Tailscale](/tailscale-setup) instead of T3 Connect, there is no machine limit, so you don't need this step unless you used T3 Connect for that machine too.

## Retire a Background Machine Completely

When a machine that runs the [T3 Code background service](/t3-code-linked-environments#set-up-the-service-on-each-background-machine) is going away for good, here is the full clean-up, in order.

1. **Unlink it** on every machine that was linked to it, and on the machine itself. See [Unlink a Linked Environment](#unlink-a-linked-environment).
1. **Remove it from your desktop app.** See [Remove an Environment from the Desktop App](#remove-an-environment-from-the-desktop-app).
1. **Deregister it from T3 Connect** if you used T3 Connect for it. See [Free Up a T3 Connect Slot](#free-up-a-t3-connect-slot).
1. **Stop and remove the background service** on the machine.

    ```shell
    npx t3 service uninstall
    ```

1. **Remove the `t3` launcher and downloads.** Your projects and threads in `~/.t3/userdata` and your `service.env` file are kept, in case you change your mind.

    ```shell
    npx t3 uninstall
    ```

    If you want those gone too, delete the `~/.t3` folder. There is no undo, so only do this if you are sure.

1. **Stop sharing it over Tailscale.** The background service set up Tailscale Serve to give it an HTTPS address. Turn that off.

    ```shell
    tailscale serve --https=443 --set-path=/ off
    ```

1. **Remove it from your tailnet** if the machine is leaving for good. In the Tailscale [admin console](https://login.tailscale.com/admin/machines), click the three dots at the end of the machine's row and click **Remove...**.

{{< alert class="warning" >}}
**Note:** Signing out of T3 Connect does not stop the background service. If you skip the uninstall step, the service keeps running on that machine.
{{</alert>}}

## Wrapping Up

Removing a machine from T3 Code is as important as adding one. Unlink it so your agents stop using it, remove it from your apps, revoke anything it was allowed to do, and if it is going away for good, uninstall the service and take it off your tailnet.

That wraps up the Setting Up T3 Code series. If you missed any of the earlier posts, start with [T3 Code: One Home for All of Your AI Coding Agents](/t3-code-setup).

## References

- [T3 Code Remote Access: Manage or Revoke Access](https://github.com/pingdotgg/t3code/blob/main/docs/user/remote-access.md#manage-or-revoke-access)
- [T3 Code Background Service](https://github.com/pingdotgg/t3code/blob/main/docs/user/background-service.md)
- [T3 Code CLI](https://github.com/pingdotgg/t3code/blob/main/docs/user/cli.md)
- [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve)
