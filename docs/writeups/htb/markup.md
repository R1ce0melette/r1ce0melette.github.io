---
title: Markup
tags:
  - HTB
  - Windows
  - Web
  - Easy
  - XXE
---

# Markup

**Difficulty:** Easy · **OS:** Windows · **Techniques:** XXE, SSH key extraction, PATH hijack

## Recon

`nmap` shows SSH (OpenSSH for Windows) and an Apache/PHP site (80/443) - a XAMPP-style stack. The session cookie (`PHPSESSID`) isn't flagged HttpOnly, a hint worth noting even though the real path lies elsewhere.

## Foothold - XXE

### Default creds

The site is a shopping app with a login form. `admin:password` logged in on the first try.

### The vulnerable Order page

The "Order" page serializes input into XML before sending it to the backend, and it's vulnerable to XXE. A basic `file://` entity read `c:\Windows\win.ini` to confirm.

### Hiccup: only warnings, no data

My first XXE payloads returned only error strings. Restructuring the entity got me clean file reads. With SSH open, the highest-value target became a user's private key:

```text
file:///C:/Users/daniel/.ssh/id_rsa
```

I saved the key, set permissions, and connected:

```bash
chmod 600 daniel_rsa
ssh -i daniel_rsa daniel@<target>
```

The user flag was in Daniel's home directory.

## Privilege escalation - PATH hijack

### The Log-Management script

`C:\Log-Management\` held a batch script (`job.bat`) that runs `wevtutil` and `bcdedit` without full paths, and it runs as Administrator on a schedule (`wevtutil` is visible in the process list). I had **Full Control** over the folder.

### Hiccup: still getting Daniel's shell

I planted reverse-shell binaries named `wevtutil.exe` and `bcdedit.exe`, but the callback kept coming back as Daniel. The misunderstanding: the scheduled task runs `job.bat` with the *system* PATH, where `C:\Windows\System32` is searched first - so my planted binary only executed when I ran the script myself (as Daniel), not when the admin task ran it.

### The fix

Since I control `job.bat` itself, the clean fix was to edit the script to run my reverse shell directly (with a full path). With netcat transferred over, the script launched a reverse shell as Administrator on its next run, and I grabbed the root flag.

## Takeaways

- The HttpOnly flag observation was a red herring - the real bug was XXE in the order form.
- When you can read arbitrary files, SSH keys are the highest-value target.
- PATH hijacking only works if you control a directory that precedes `System32` in the *target process's* PATH - or, better, if you can edit the script the privileged task runs.
