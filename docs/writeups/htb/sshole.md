---
title: "SSHole"
tags:
  - HTB
  - Linux
  - Easy
---

## Synopsis
Challenge scenario highlights recent OpenSSH vulnerability (CVE-2026-123158). This website provides the timeline about how this vuln came to be.
The vulnerabiltiy affects Linux machines that:
- sshd version uses musl - a standard C library
- openssh-server doesn't use PAM (Pluggable Authentication Modules) - a set of libraries that allow centralized authentication management on Linux
- password logins enable (enabled by default)
- an account with '*' as password hash in `/etc/shadow`. This denotes accounts that nobody logs into.
- some accounts with passwords.

## Solution
- Linux distribution name and version mentioned in `/etc/os-release` (1)
- Lookup recent RCE CVE for (1) on Google.
- Syslog is enabled on this machine. logs are stored in `/var/log/messages`
- Check `/etc/shadow` for accounts with `*` for password hash. It's `adminsvc`
- Search `adminsvc` in machine logs to find the time of the exploit.
- Find ssh command log in `/home/adminsvc/.ash_history`
