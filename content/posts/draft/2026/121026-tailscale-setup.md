---
categories: ["tailscale", "networking", "developer tools"]
published: 2026-12-10T13:00:00Z
draft: true
title: "Tailscale: Securely Connect All of Your Machines (and Use It as a VPN)"
url: '/tailscale-setup'
toc: true
---

I have a laptop, a couple of desktops, a phone, and a tablet, and I want all of them to be able to talk to each other no matter where I am. Opening ports on my router and exposing machines to the internet was never an option, and the old style VPN servers were always more trouble than they were worth.

[Tailscale](https://tailscale.com/) solves this. It puts all of your devices on one private network that works from anywhere, with no port forwarding and almost no setup. I use it every day to reach my machines when I am away from home, to link my machines together in [T3 Code](/t3-code-setup), and with the Mullvad add-on as a full VPN when I am on hotel and conference Wi-Fi.

In this post I am going to cover what Tailscale is, why you want it even if you never touch T3 Code, when to use an exit node, how I configure my tailnet in the admin console, and how to install the client and connect each of your devices.

<!--more-->

## What Is Tailscale?

Tailscale is a mesh VPN built on top of [WireGuard](https://www.wireguard.com/), the fast, modern, open source VPN protocol. Instead of sending all of your traffic through one central VPN server, every device connects directly to every other device.

A few terms you will see:

- **Tailnet**: Your private Tailscale network. It is created the first time you sign in. Every device you add joins your tailnet and gets its own private `100.x.y.z` IP address and a machine name.
- **Coordination server**: Tailscale's servers handle signing in, swapping keys between your devices, and your access rules. Your traffic does not flow through them, and the private keys stay on your devices.
- **NAT traversal**: Tailscale punches through firewalls and home routers to make a direct connection between two devices, so you don't have to open or forward any ports.
- **DERP relays**: When a direct connection is not possible, traffic goes through one of Tailscale's relay servers instead. The traffic is still encrypted end to end, so the relay cannot read it.

## Why You Need Tailscale

Even if you only have a laptop and a desktop, Tailscale is worth setting up.

- **Reach your machines from anywhere.** SSH, remote desktop, file shares, and the dev server running on your desktop all work from the coffee shop exactly like they do at home.
- **Nothing is exposed to the internet.** There is no port forwarding and nothing listening on your public IP address. Only the devices on your tailnet can reach each other.
- **Names instead of IP addresses.** With MagicDNS, you connect to `desktop` instead of trying to remember `100.101.102.103`.
- **Real HTTPS certificates.** Each machine can get a valid certificate for its tailnet name, so browsers and apps that require HTTPS just work.
- **It runs everywhere.** There are apps for Windows, macOS, iOS, and Android, and it runs on Linux too.
- **It is free for personal use.** As of December 2026, the free Personal plan allows up to 6 users and unlimited devices.
- **Other tools build on it.** T3 Code uses Tailscale to {{< postlink "/t3-code-linked-environments" >}}link multiple machines together{{< /postlink >}} so your agents can work across all of them.

### Install It on Every Machine, Even If Your Router Runs Tailscale

Tailscale can run on your router as a **subnet router**, which lets your tailnet reach the devices on your home network without installing anything on them. That is handy for printers and other devices that can't run Tailscale, but it is not the same as having each machine on your tailnet.

Devices behind a subnet router don't get their own tailnet identity. They don't get a MagicDNS name, and they can't get their own HTTPS certificate, because Tailscale issues certificates to each machine that runs the Tailscale client.

That matters for T3 Code. Its built-in T3 Connect service is limited to 3 machines on a free account. If you want to link more than that, or you don't want to use T3 Connect at all, you link the machines over Tailscale instead. T3 Code uses each machine's own MagicDNS name and HTTPS certificate for that, so every machine has to run the Tailscale client. Running Tailscale only on your router is not enough.

## When to Use an Exit Node

Out of the box, Tailscale only carries the traffic between your own devices. Everything else, like browsing the web, still goes out over whatever network you are on.

An **exit node** changes that. When you pick an exit node, **all** of your internet traffic is encrypted and sent through that exit node first, the same way a traditional VPN works.

Use an exit node when:

- **You are on public Wi-Fi.** Hotels, airports, coffee shops, and conferences are exactly where you don't want to trust the network.
- **You are traveling and want your traffic to come from home.** Your bank and streaming services see your home IP address instead of a hotel in another state.
- **You want to hide your traffic from the local network or ISP** you are connected to.

You can make one of your own always-on machines an exit node, but then your traffic is limited by your home internet upload speed and that machine has to be on.

### The Mullvad VPN Add-on

Instead of running my own exit node, I pay for the [Mullvad VPN add-on](https://tailscale.com/docs/features/exit-nodes/mullvad-exit-nodes). [Mullvad](https://mullvad.net/) is a privacy focused VPN provider, and the add-on makes all of Mullvad's servers show up in Tailscale as exit nodes. It costs $5 per month for every 5 devices.

With the add-on, Tailscale becomes my one VPN client. I pick a Mullvad exit node by country or city right from the Tailscale menu, and all of my traffic goes out through Mullvad's network instead of my home internet. I don't need a separate Mullvad app, and I can still reach all of my own machines while it is on.

## Configure Your Tailnet in the Admin Console

Before you start adding devices, take a few minutes to configure your tailnet. Some of these settings, like the tailnet DNS name, are much harder to change after you turn on HTTPS certificates.

1. Go to [tailscale.com](https://tailscale.com/) and click **Get Started**.
1. Sign in with Google, Microsoft, GitHub, Apple, or another identity provider. Signing in with a personal account puts you on the free Personal plan.
1. Open the [admin console](https://login.tailscale.com/admin). This is where every setting below lives.

### Require Approval for New Devices

By default, any device that signs in to your Tailscale account joins your tailnet. I turn on device approval so that no device can join until I approve it in the admin console. If someone ever gets into the account you sign in with, they still can't add their own machine to your tailnet without you noticing.

1. Go to **Settings** -> **Device management**.
1. Under **Device Approval**, toggle on **Manually approve new devices**.

### Pick Your Tailnet DNS Name

Every tailnet gets a DNS name like `tail1a2b3c.ts.net`. Every machine's full name is its machine name plus this tailnet DNS name, such as `desktop.tail1a2b3c.ts.net`. You can't type in a name of your own, but you can trade the random one for a generated "fun" name that is easier to remember.

1. Go to the **DNS** page.
1. Click **Rename tailnet**.
1. Confirm that you want a randomized name.
1. Pick one of the names. If you don't like any of them, click **Re-roll options** to get more.
1. Click **Rename tailnet**.

{{< alert class="warning" >}}
**Note:** Pick your tailnet DNS name before you turn on HTTPS certificates. After you use a generated name for HTTPS, you can't generate a new one. You can only switch between that name and your original default name, and switching can break existing links and certificates.
{{</alert>}}

### Set Your Machine Names

Each machine's name comes from its computer name, which is how you end up with names like `johns-macbook-pro`. Those names become part of the machine's address, and once you turn on HTTPS certificates, they become public (more on that in the next section).

1. Go to the **Machines** page.
1. Click the three dots at the end of the machine's row.
1. Click **Edit machine name...**.
1. Toggle off **Auto-generate from OS hostname**. If you leave it on, Tailscale changes the name back to match the computer name the next time Tailscale starts.
1. Type the new name in **Machine name**.
1. Click **Update name**.

Keep the names generic. Don't use your real name, your company or client names, or anything else you would not want the world to see. Something like `office-desktop`, `travel-laptop`, or `build-box` is perfect.

You can also set the name from the command line on the machine itself.

```shell
tailscale set --hostname=office-desktop
```

### Turn On MagicDNS

MagicDNS lets you reach your machines by name. It is on by default for every tailnet created since October 2022, so you probably don't need to do anything. If it is off, go to the **DNS** page and click **Enable MagicDNS**.

### Turn On HTTPS Certificates

HTTPS certificates let each machine get a real, trusted certificate for its `*.ts.net` name. T3 Code's linked environments need them, and they are handy any time you want to reach a web app on one of your machines without browser warnings.

{{< alert class="warning" >}}
**Note:** Before you turn on HTTPS certificates, double check that your tailnet DNS name and **every** machine name are generic and don't reveal anything private. Every certificate is recorded in the public Certificate Transparency logs, which anyone can search. Once a machine gets a certificate, its full name, like `office-desktop.cat-crocodile.ts.net`, is in that public directory forever.
{{</alert>}}

1. Go to the **DNS** page.
1. Make sure MagicDNS is turned on. HTTPS certificates require it.
1. Under **HTTPS Certificates**, click **Enable HTTPS**.
1. Acknowledge that your machine names and tailnet DNS name will be published on a public ledger.

Turning on HTTPS does not create any certificates by itself. A machine gets its certificate when something on it asks for one, either by running `tailscale cert` or by using `tailscale serve`. T3 Code uses `tailscale serve`, so it takes care of this for you.

### Disable Key Expiry on Always-On Machines

For security, every device has to sign in to Tailscale again every 180 days. If it doesn't, its key expires and it drops off your tailnet. That is fine for a laptop you use every day, but it is a pain for an always-on machine in the corner of your office that you never sit down at, like the ones I run the T3 Code background service on.

1. Go to the **Machines** page.
1. Click the three dots at the end of the machine's row.
1. Click **Disable key expiry**.

Only do this for machines you trust and that are physically secure.

### Add the Mullvad VPN Add-on (Optional)

If you want to use Mullvad's servers as exit nodes:

1. Go to **Settings** -> **General**.
1. Scroll down to **Mullvad VPN** and click **Configure**.
1. Complete the checkout.
1. Back in the **Mullvad VPN** section, click **Add devices**.
1. Select the devices that should be able to use Mullvad and save.

Each device you add uses one of your licenses, so only add the devices you actually want to use it on, like your laptop and phone.

{{< alert class="warning" >}}
**Note:** If you already have the Mullvad app installed, turn it off before you use Mullvad through Tailscale, including its **Block connections without VPN** setting. Two VPNs fighting over your traffic is not fun.
{{</alert>}}

## Install Tailscale and Connect a Device

Adding a device is the same on every platform:

1. Install the Tailscale app.
1. Sign in to your Tailscale account.
1. Approve the device in the admin console.
1. Turn Tailscale on.

### Windows

1. Install Tailscale.

    ```powershell
    winget install Tailscale.Tailscale
    ```

    Or download the installer from the [Tailscale download page](https://tailscale.com/download/windows).

1. Click the Tailscale icon in the system tray. It may be hiding under the up arrow.
1. Click **Log in** and sign in with the same account you used to create your tailnet.

### macOS

Tailscale has two versions for the Mac: the **Standalone** version and the **Mac App Store** version. I use the Standalone version, which is the one Tailscale recommends. It updates itself, doesn't need an Apple ID, and supports features like Tailscale SSH. Don't install both.

1. Install Tailscale.

    ```shell
    brew install --cask tailscale-app
    ```

    Or download the Standalone installer from the [Tailscale download page](https://tailscale.com/download/mac).

1. Open Tailscale and follow the steps to allow the system extension and VPN configuration.
1. Click the Tailscale icon in the menu bar, click **Log in**, and sign in.

### iOS

1. Install [Tailscale from the App Store](https://apps.apple.com/app/tailscale/id1470499037).
1. Open it and tap **Get Started**.
1. Allow the VPN configuration.
1. Allow notifications. Tailscale uses them to remind you when the device needs to sign in again.
1. Tap **Log in** and sign in.

### Android

1. Install [Tailscale from Google Play](https://play.google.com/store/apps/details?id=com.tailscale.ipn).
1. Open it and tap **Get Started**.
1. Allow the VPN connection.
1. Allow notifications.
1. Sign in with your account.

### Approve the Device

Since you turned on device approval, the new device shows a message saying it needs to be approved by an admin.

1. Go to the **Machines** page in the admin console. The new device is at the top of the list with a **Needs approval** badge.
1. Click the three dots at the end of the row.
1. Click **Approve**.

The device connects right away. There is no need to restart anything.

While you are on the Machines page, [rename the machine](#set-your-machine-names) if it needs a more generic name and [disable key expiry](#disable-key-expiry-on-always-on-machines) if it is an always-on machine.

### Turn It On

Make sure Tailscale is turned on in the app. On the desktop apps, the menu shows that you are connected and lists your other machines. On the phone apps, flip the toggle at the top.

To test it, ping one of your other machines by name.

```shell
ping office-desktop
```

Rinse and repeat for each of your devices.

## Use an Exit Node

To send all of your traffic through an exit node:

- **macOS**: Click the Tailscale icon in the menu bar, click **Exit Nodes**, and pick one. For Mullvad, go to **Location Based Exit Nodes** and pick a country.
- **Windows**: Click the Tailscale icon in the system tray, click **Use exit node**, and pick one.
- **iOS and Android**: Open the Tailscale app, tap **Exit Node**, and pick one.

For countries with more than one Mullvad location, **Best available** picks Mullvad's preferred server, which is not always the closest one. If it matters, pick the city yourself.

While you are using an exit node, you can't reach the devices on your local network, like a printer or NAS, unless you turn on **Allow Local Network Access**. Only turn that on when you trust the network you are on.

To stop using the exit node, pick **None**.

### Make One of Your Machines an Exit Node

If you would rather use your own machine as the exit node:

1. On the machine that will be the exit node:
    - **macOS**: Click the Tailscale icon in the menu bar, click **Exit Node**, and then **Run Exit Node**.
    - **Windows**: Click the Tailscale icon in the system tray, click **Exit node**, and then **Run exit node**.
1. In the admin console, go to the **Machines** page. The machine has an **Exit Node** badge.
1. Click the three dots at the end of the row and click **Edit route settings...**.
1. Check **Use as exit node** and click **Save**.

## Wrapping Up

Tailscale is one of those tools I install on every new device before almost anything else. All of my machines can reach each other from anywhere, nothing is exposed to the internet, and with the Mullvad add-on it doubles as the VPN I use on every untrusted network.

Take a few minutes to set up device approval, generic machine names, and your tailnet DNS name before you turn on HTTPS certificates, and you will be set. If you are here for T3 Code, you are now ready to {{< postlink "/t3-code-linked-environments" >}}link your machines together{{< /postlink >}}.

## References

- [Tailscale](https://tailscale.com/)
- [Tailscale Downloads](https://tailscale.com/download)
- [Tailscale Pricing](https://tailscale.com/pricing)
- [What Is Tailscale?](https://tailscale.com/docs/concepts/what-is-tailscale)
- [Device Approval](https://tailscale.com/docs/features/access-control/device-management/device-approval)
- [Machine Names](https://tailscale.com/docs/concepts/machine-names)
- [Tailnet DNS Name](https://tailscale.com/docs/concepts/tailnet-name)
- [MagicDNS](https://tailscale.com/docs/features/magicdns)
- [Enabling HTTPS](https://tailscale.com/docs/how-to/set-up-https-certificates)
- [Key Expiry](https://tailscale.com/docs/features/access-control/key-expiry)
- [Exit Nodes](https://tailscale.com/docs/features/exit-nodes)
- [Mullvad Exit Nodes](https://tailscale.com/docs/features/exit-nodes/mullvad-exit-nodes)
- [Subnet Routers](https://tailscale.com/docs/features/subnet-routers)
