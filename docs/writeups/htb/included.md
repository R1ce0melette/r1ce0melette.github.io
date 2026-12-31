---
title: Included
tags:
  - HTB
  - Linux
  - Web
  - Easy
  - LFI
  - LXD
---

# Included

**Difficulty:** Easy · **OS:** Linux · **Techniques:** LFI, TFTP upload, LXD privesc

## Recon

The target runs a web server on port 80 whose path handling is vulnerable to Local File Inclusion (LFI).

## Foothold - LFI to shell

### LFI

A basic traversal payload read `/etc/passwd` straight away.

### Hiccup: which files matter

Rather than reading blindly, I fingerprinted for interesting files. That surfaced a username (`mike`) and led me to an overlooked service.

### TFTP upload

A fuller port scan turned up an open TFTP service (UDP). Its config revealed the client can write to the TFTP root at `/var/lib/tftpboot` without authentication. I uploaded a PHP reverse shell there, then triggered it through the LFI:

```text
http://<target>/?path=/var/lib/tftpboot/shell.php
```

This returned a shell as `www-data`.

## Privilege escalation - LXD

### mike

The web root's `.htpasswd` held `mike`'s plaintext password:

```bash
cat .htpasswd
# mike:Sheffield19
su mike
```

The user flag was in `/home/mike/user.txt`. `id` showed mike is in the `lxd` group.

### LXD container privesc

Membership in `lxd` is effectively root - you can create a privileged container that mounts the host filesystem:

```bash
lxc init <image> privesc -c security.privileged=true
lxc config device add privesc host-root disk source=/ path=/mnt/root recursive=true
lxc start privesc
lxc exec privesc -- /bin/sh
```

The host's root is then reachable at `/mnt/root`.

### Hiccup: no image, no internet

The box had no container image and no internet access. I transferred an Alpine image over TFTP - slow, but there's no real shortcut when the target can't reach out. TFTP was the only route available to get the image onto the box.

## Takeaways

- LFI is most powerful when paired with a way to *write* files (TFTP here).
- Plaintext creds in `.htpasswd` are a gift.
- `lxd`/`lxc` group membership is a well-known privesc: mount the host and read root.
