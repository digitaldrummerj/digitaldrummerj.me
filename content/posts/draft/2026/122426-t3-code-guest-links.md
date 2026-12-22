---
categories: ["AI", "t3 code", "developer tools"]
published: 2026-12-24T13:00:00Z
draft: true
title: "T3 Code: Sharing a Thread with Others"
url: '/t3-code-guest-links'
series: ["Using T3 Code"]
toc: true
tocEnd: 2
---

Sometimes you want someone else to see what your agent is doing. Maybe you are pairing with a teammate, showing a client how a fix is coming along, or getting help from a friend who knows the code better than you do. Screen sharing works, but it ties up your screen and the other person can only watch.

T3 Code's **guest links** let you share a single thread with someone in their browser. They don't need an account or T3 Code installed. They watch the thread live as the agent works, and they can even send messages, which wait for you to approve them before anything runs.

Guest links are still an experimental feature, so you turn them on in Labs.

<!--more-->

{{< alert class="warning" >}}
**Note:** Guest links need T3 Connect even if you {{< postlink "/t3-code-linked-environments" >}}link your machines together over Tailscale{{< /postlink >}}. Your guest isn't on your tailnet, so Tailscale can't get them to your thread.
{{</alert>}}

## Setup Guest Links Feature

Guest links have two requirements on the machine that runs the thread:

1. **Guest links turned on.** Go to **Settings** -> **Labs** and turn on **Guest links**. 

    ![T3 Code Labs settings with Guest links turned on](/images/t3-code/settings-labs-guest-links.png)

1. **T3 Connect signed in and turned on.** Your guest's browser reaches the thread through T3 Connect, so the machine has to be signed in to T3 Connect, with T3 Connect turned on under **Settings** -> **Sharing & access**, and it has to stay online while your guest is using the link.

## Create a Guest Link

1. Open the thread you want to share.
1. Open the thread's menu, or the command palette, and click **Share with guest**. On the phone app, long-press the thread.
1. Click **Share with guest**.
1. Send the link to the person you are sharing with.

A few things to know about the link:

- **It is for one person.** The link works once, in one browser. If you need to share with someone else, create a new link, which ends the old one.
- **It expires in 24 hours.** After that your guest sees that the link expired, and you have to create a new one.

## What Your Guest Can See and Do

The guest sees the thread just like you do, live, as the agent works:

- Your messages and the agent's replies
- Files and images in the thread
- The agent's reasoning, plans, and questions
- Command output

Your guest can also send messages, with up to 4 attached files (10 MB total) per message.

What your guest **can't** do:

- See diffs or browse the files in your project
- Switch models
- Fork or revert the thread
- Answer the agent's approval requests or questions

{{< alert class="warning" >}}
**Note:** Your guest sees everything in the thread, including command output and the agent's reasoning. If the agent ever printed an API key, a password, or customer data in that thread, your guest can see it. Only share threads you are comfortable showing to someone else.
{{</alert>}}

## Approve or Dismiss Guest Messages

When your guest sends a message, nothing runs until you say so.

1. You get a **Guest request** notification, and the thread shows a **Request** pill in the sidebar.
1. Open the thread. The guest's message is waiting at the end of the thread.
1. Read the message and look at any attached files.
1. Click **Send** to run it, or **Dismiss** to throw it away.

When you click **Send**, the message runs as a normal turn using the thread's current permission mode. If the thread is set to **Full access**, the agent does whatever the message asks without checking with you again, so read it carefully before you send it.

If the thread was settled, a guest message brings it back to active.

## Stop Sharing

Click **Stop sharing** at any time to end the link immediately. The link also ends when you:

- Archive the thread.
- Create a new guest link for the thread.
- Unlink the machine from T3 Connect.
- Turn off **Guest links** in Labs, which stops every guest link on that machine.

Dismissing a message or ending the link also deletes any files your guest attached that you hadn't sent yet.

## Wrapping Up

Guest links are the easiest way to let someone watch your agent work and chip in without giving them access to your machine. Turn the feature on in Labs, create a link when you need it, read every guest message before you click **Send**, and stop sharing when you are done.

## References

- [T3 Code Guest Links](https://t3.codes/docs/guest-links)
