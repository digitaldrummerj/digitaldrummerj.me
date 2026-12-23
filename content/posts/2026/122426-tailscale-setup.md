---
categories: ["tailscale", "networking", "developer tools"]
published: 2026-12-24T13:00:00Z
draft: false
title: "Tailscale: Securely Connect All of Your Machines (and Use It as a VPN)"
url: '/tailscale-setup'
toc: true
---

I have a laptop, several desktops, a phone, and a tablet, and I want to be able to access all of them when I am away from my office and have them act like they are all on the same network. Opening ports on my router and exposing my machines to the internet was never an option (and shouldn't be an option for you either), and setting up a VPN server were always more trouble than it was worth.

Tailscale is a tool that solves this problem, and it is super easy to configure it. Now, granted, you can go down a deep rabbit hole and configure all kinds of crazy routes, access levels, permissions, and things that you really don't need to do to get tailscale working. I see so many times that people are showing this level of configuration, and then it makes folks like us (that don't want to become networking experts) go look for a different solution or to not enable it. I'm here to tell you: Tailscale is super simple to configure and to get running, and you don't have to become a networking genius to figure it out.

In this article, we are going to take a look at how Tailscale solves this problem, how to configure it and get it running on all of your devices.

I use Tailscale every day to reach my devices when I am away from home, to link my machines together in [T3 Code](/t3-code-setup) to manage the running of AI agents on multiple machines, to have client machines look like they are part of my network and act as a full VPN with the Mullvad add-on when I am on an open wifi like at a hotel or conference.  It is one of my secret weapons.

<!--more-->

## What Is Tailscale?

Tailscale is a zero configuration mesh VPN built on top of [WireGuard](https://www.wireguard.com/), that connects your devinces into one private, encrypted network without opening ports or configuring firewalls. Instead of sending all of your traffic through one central VPN server, every device connects directly to every other device which offers faster speeds.  The connections between devices are secure and private.

A few terms you will see:

- **Tailnet**: Your private Tailscale network. It is created the first time you sign in. Every device you add joins your tailnet and gets its own private `100.x.y.z` IP address and a machine name.
- **Coordination server**: Tailscale's servers handle signing in, swapping keys between your devices, and your access rules. Your traffic does not flow through them, and the private keys stay on your devices.
- **NAT traversal**: Tailscale works deamlesslyu across firewalls and NAT without requiring port forwarding or complex firewall rules.

## Why You Need Tailscale

Even if you only have a single machine and a smart phone, Tailscale is worth setting up.

- **Reach your devices from anywhere.** SSH, remote desktop, file shares, and the dev server running on your desktop all work from the coffee shop exactly like they do at home. (yes I am nerdy enough that I do some remote thing on my phone)
- **Nothing is exposed to the internet.** There is no port forwarding and nothing listening on your public IP address. Only the devices on your tailnet can reach each other.
- **Names instead of IP addresses.** With MagicDNS, you connect to `desktop` instead of trying to remember `100.101.102.103`.
- **Real HTTPS certificates.** Each machine can get a valid certificate for its tailnet name, so browsers and apps that require HTTPS just work.
- **It runs everywhere.** There are apps for Windows, macOS, iOS, and Android, and it runs on Linux too.
- **It is free for personal use.** As of December 2026, the free Personal plan allows up to 6 users and unlimited devices.
- **Other tools build on it.** T3 Code uses Tailscale to {{< postlink "/t3-code-linked-environments" >}}link multiple machines together{{< /postlink >}} so your agents can work across all of them.

## Getting Started with Tailscale

Before you start adding devices, take a few minutes to configure your tailnet. Some of these settings, like the tailnet DNS name, are much harder to change after you turn on HTTPS certificates.

1. Go to [tailscale.com](https://tailscale.com/) and click **Get Started**.
1. Sign in with Google, Microsoft, GitHub, Apple, or another identity provider. Signing in with a personal account puts you on the free Personal plan.
1. Open the [admin console](https://login.tailscale.com/admin). This is where every setting below lives.

### Require Approval for New Devices

By default, any device that signs in to your Tailscale account joins your tailnet. I turn on device approval so that no device can join until I approve it in the admin console. If someone ever gets into the account you sign in with, they still can't add their own machine to your tailnet without you noticing.

1. Click **Settings** in the left sidebar.
1. Click **Device management**.
1. Under **Device Approval**, toggle on **Manually approve new devices**.

![Tailscale admin console Device management settings with Manually approve new devices turned on](/images/tailscale/device-approval.png)

### Pick Your Tailnet DNS Name

Every tailnet gets a DNS name like `tail1a2b3c.ts.net`. Every machine's full name is its machine name plus this tailnet DNS name, such as `desktop.tail1a2b3c.ts.net`. You can't type in a name of your own, but you can trade the random one for a generated "fun" name that is easier to remember.

1. Go to the **DNS** page on the left sidebar.
1. Click **Rename tailnet**.

    ![Tailscale admin console DNS page with the Rename tailnet button highlighted and the tailnet name blurred](/images/tailscale/rename-tailnet.png)

1. Confirm that you want a randomized name.
1. Pick one of the names. If you don't like any of them, click **Re-roll options** to get more.
1. Click **Rename tailnet**.

{{< alert class="warning" >}}
**Note:** Pick your tailnet DNS name before you turn on HTTPS certificates. After you use a generated name for HTTPS, you can't generate a new one. You can only switch between that name and your original default name, and switching can break existing links and certificates.
{{</alert>}}

## Install Tailscale on Your Devices

Tailscale can run on your router if your router supports it.  I am using GL.iNET routers which have a number of [models that support tailscale](https://docs.gl-inet.com/router/en/4/interface_guide/tailscale/).  This makes it so that I do not have to install tailscale on every device in the office, just on my mobile devices (laptop, phone, tablet).

However, devices behind a Tailscale router instance don't get their own tailscale machine name and they can't get their own HTTPS certificate, because Tailscale issues certificates to each machine that runs the Tailscale client.  So you have to know the IP address of the machines you want to access which is fine for a techie like myself that has all of his machines set with various IP addresses that I know but referencing by name is way easier to remember.

Also, for myself I am using [T3 Code](https://t3.codes) to manage my AI agents across multiple computers and T3 Code does require each machine to have tailscale running to connect them together as of December 2026.  

### Installing Tailscale on Your Device

Adding a device is the same on every platform:

1. Install the Tailscale app.
1. Sign in to your Tailscale account.
1. Approve the device in the admin console.
1. Turn Tailscale on.

#### Windows

1. Install Tailscale.

    ```powershell
    winget install Tailscale.Tailscale
    ```

    Or download the installer from the [Tailscale download page](https://tailscale.com/download/windows).

1. Click the Tailscale icon in the system tray. It may be hiding under the up arrow.
1. Click **Log in** and sign in with the same account you used to create your tailnet.

#### macOS

Tailscale has two versions for the Mac: the **Standalone** version and the **Mac App Store** version. I use the Standalone version, which is the one Tailscale recommends. It updates itself, doesn't need an Apple ID, and supports features like Tailscale SSH. Don't install both.

1. Install Tailscale.

    ```shell
    brew install --cask tailscale-app
    ```

    Or download the Standalone installer from the [Tailscale download page](https://tailscale.com/download/mac).

1. Open Tailscale and follow the steps to allow the system extension and VPN configuration.
1. Click the Tailscale icon in the menu bar, click **Log in**, and sign in.

#### iOS

1. Install [Tailscale from the App Store](https://apps.apple.com/app/tailscale/id1470499037).
1. Open it and tap **Get Started**.
1. Allow the VPN configuration.
1. Allow notifications. Tailscale uses them to remind you when the device needs to sign in again.
1. Tap **Log in** and sign in.

#### Android

1. Install [Tailscale from Google Play](https://play.google.com/store/apps/details?id=com.tailscale.ipn).
1. Open it and tap **Get Started**.
1. Allow the VPN connection.
1. Allow notifications.
1. Sign in with your account.

### Approve the Device

Since you turned on device approval, a new device can't connect until you approve it in the admin console. Here is what that looks like when I add a Windows machine:

1. In the Tailscale app, click **Sign in**.

    ![Tailscale Windows app showing Needs authentication with the Sign in button highlighted](/images/tailscale/win-sign-in.png)
    {.img-75}

1. Sign in on the Tailscale website with the same account you used to create your tailnet.
1. Click **Connect**.

    ![Tailscale Connect device page with the Connect button highlighted, with the device name, tailnet name, and email blurred](/images/tailscale/connect-device.png)

1. The page now says the device is logged in but can't connect until it is approved. Click **Open in admin console**.

    ![Tailscale Logged in, but device not connected page with the Open in admin console button highlighted](/images/tailscale/not-connected.png)

1. Click **Approve**.

    ![Tailscale admin console machine page showing Needs approval with the Approve button highlighted](/images/tailscale/approve-device.png)

The device connects right away. There is no need to restart anything.

You can also approve a device from the **Machines** page in the admin console. New devices are at the top of the list with a **Needs approval** badge. Click the three dots at the end of the row, and then click **Approve**.

While you are on the Machines page, rename the machine if it needs a more generic name.  If you decide to change it later, you can click on the **Machines** link in the left sidebar, find the machine, click the three dots, select Edit Machine Name and rename it.  

![Tailscale admin console Machines page with the machine menu open and Edit machine name highlighted, with machine names and addresses blurred](/images/tailscale/edit-machine-name.png)
{.img-75}

> Personally I like to keep the names generic since ultimately when you turn on the https certificate the machine names will end up in a public directory.  Don't use your real name, your company or client names, or anything else you would not want the world to see. Something like `office-desktop`, `travel-laptop`, or `build-box` is perfect.

### Connect to Tailscale

Make sure Tailscale is turned on in the app. On the desktop apps, the menu shows that you are connected and lists your other machines. On the phone apps, flip the toggle at the top.

![Tailscale Mac app turned on and showing Connected, with the tailnet name blurred](/images/tailscale/mac-connected.png)

To test it, ping one of your other machines by name.

1. Open Terminal
1. Run the following (replace office-desktop with your machine name)

    ```shell
    ping office-desktop
    ```

Rinse and repeat for each of your devices.

### Turn On HTTPS Certificates

Connections between Tailscale devices are secured with end to end encryption.  However, browsers, web apis, and products like Visual Studio Code are not aware of that and can warn users or disable featrues based on the that http urls to your tailnet services look unencrypted since they are not using a TLS (https) certificate.

HTTPS certificates let each machine get a real, trusted certificate for its `*.ts.net` name. T3 Code's linked environments require them, and they are handy any time you want to reach a web app on one of your machines without browser warnings.

{{< alert class="warning" >}}
**Note:** Before you turn on HTTPS certificates, double check that your tailnet DNS name and **every** machine name are generic and don't reveal anything private. Every certificate is recorded in the public Certificate Transparency logs, which anyone can search. Once a machine gets a certificate, its full name, like `office-desktop.cat-crocodile.ts.net`, is in that public directory forever.
{{</alert>}}

1. Go to the **DNS** page.
1. Make sure MagicDNS is turned on. HTTPS certificates require it.
1. Under **HTTPS Certificates**, click **Enable HTTPS**.

    ![Tailscale admin console DNS page with the MagicDNS and HTTPS Certificates sections highlighted, both already turned on](/images/tailscale/https-certificates.png)

1. Acknowledge that your machine names and tailnet DNS name will be published on a public ledger.

Turning on HTTPS does not create any certificates by itself. A machine gets its certificate when something on it asks for one, either by running `tailscale cert [machine name with domain]`. T3 Code uses `tailscale serve`, so it takes care of this for you.

## Turn Tailscale into a full VPN

Out of the box, Tailscale only carries the traffic between your own devices. Everything else, like browsing the web, still goes out over whatever network you are on.

An **exit node** changes that. When you pick an exit node, **all** of your internet traffic is encrypted and sent through that exit node first, the same way a traditional VPN works.

Use an exit node when:

- **You are on public wifi.** Hotels, airports, coffee shops, and conferences are exactly where you don't want to trust the network.
- **You are traveling and want your traffic to come from home.** Your bank and streaming services see your home IP address instead of a hotel in another state.
- **You want to hide your traffic from the local network or ISP** you are connected to.

You can make one of your own always-on machines an exit node, but then your traffic is limited by your home internet upload speed and that machine has to be on.

### Turn Your Device into an Exit Node

You can configure a device in your tailscale network as an exit node to route your public internet traffic from other tailscale device.  In plain english, this means that instead of connecting directly to a website, your device sends its traffic to the exit node and the exit node then forwards the traffic to the internet and sends the responses back to the device over your tailscale network.

To configure one of your devices as an exit node:

1. Open the Tailscale client
1. Go to settings

    ![Tailscale Mac app with the settings button highlighted](/images/tailscale/mac-settings-button.png)

1. Click Run as exit node

    ![Tailscale Mac app settings with Run as exit node highlighted](/images/tailscale/mac-run-exit-node.png)

1. Approve using this device as an exit node
1. Now go to the [Tailscale Admin Page](https://login.tailscale.com/admin)
1. Go to Machines
1. Find the machine that will be acting like an exit node
1. Scroll down to Routing Settings and select Edit under the Exit Node

    ![Tailscale admin console machine Routing Settings with the Exit Node Edit link highlighted](/images/tailscale/exit-node-edit.png)

1. Check the allow exit node routing for "machine name" box
1. Click save

    ![Tailscale Edit exit node settings dialog with the allow exit node routing checkbox and Save highlighted, with the machine name blurred](/images/tailscale/exit-node-allow.png)

> If you have Key Expiry on, it will warn you that you may want to disable it for the exit node machine.  

### The Mullvad VPN Add-on

Instead of running my own exit node, you can pay for the [Mullvad VPN add-on](https://tailscale.com/docs/features/exit-nodes/mullvad-exit-nodes). [Mullvad](https://mullvad.net/) is a privacy focused VPN provider, and the add-on makes all of Mullvad's servers show up in Tailscale as exit nodes. It costs $5 per month for every 5 devices.

> I am using the Mullvad add-on as my router's built-in tailscale is not able to act as an exit node and I didn't want one of my machines to do it.

With the add-on, you pick a Mullvad exit node by country or city right from the Tailscale menu, and all of your traffic goes out through Mullvad's network instead of my home internet. It doesn't need a separate Mullvad app, and you can still reach all of your own machines while it is on.

If you want to use Mullvad's servers as exit nodes:

1. Go to **Settings** -> **General**.
1. Scroll down to **Mullvad VPN** and click **Configure**.

    ![Tailscale admin console General settings with the Mullvad VPN Configure button highlighted](/images/tailscale/mullvad.png)
    {.img-75}

1. Complete the checkout.
1. Back in the **Mullvad VPN** section, click **Add devices**.
1. Select the devices that should be able to use Mullvad and save.

Each device you add uses one of your licenses, so only add the devices you actually want to use it on, like your laptop and phone.

### Using an Exit Node

To send all of your traffic through an exit node it is super simple to do:

- **macOS**: Click the Tailscale icon in the menu bar, click **Exit Nodes**, and pick one. For Mullvad, go to **Location Based Exit Nodes** and pick a country.

  ![Tailscale Mac app with Exit Nodes selected and the Location Based Exit Nodes list highlighted](/images/tailscale/mac-exit-nodes.png)
  {.img-75}

- **Windows**: Click the Tailscale icon in the system tray, click **Use exit node**, and pick one.
- **iOS and Android**: Open the Tailscale app, tap **Exit Node**, and pick one.

For countries with more than one Mullvad location, **Best available** picks Mullvad's preferred server, which is not always the closest one. If it matters, pick the city yourself.

While you are using an exit node, you can't reach the devices on your local network, like a printer or NAS, unless you turn on **Allow Local Network Access**. For example, you're staying at a hotel and want to route traffic through an exit node but still want to connect to the printer in the hotel's business center.  

On the Mac, the setting is under **Exit Nodes** in the app's settings.

![Tailscale Mac app settings with Allow local network access highlighted](/images/tailscale/mac-local-network.png)

> Keep in mind that allowing local network access exposes you to potentially untrusted devices in the network.  Consider enabling local network access only when you trust the local network or only for as long as you need it.

To stop using the exit node, depending on the device, it is a click the pause button, right-clicking on the exit node and selecting none, or clicking the disable button for the exit node.

## Wrapping Up

Tailscale is one of those tools I install on every new device before almost anything else. All of my machines can reach each other from anywhere, nothing is exposed to the internet, and with the Mullvad add-on it doubles as the VPN I use on every untrusted network.
