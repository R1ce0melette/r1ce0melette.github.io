---
title: Base
tags:
  - HTB
  - Linux
  - Web
  - Easy
  - Type Juggling
---

# Base

**Difficulty:** Easy · **OS:** Linux · **Techniques:** PHP type juggling, file upload, password reuse, `sudo find`

## Recon

`nmap` shows SSH (22) and an Apache/PHP site (80). Directory fuzzing reveals a `/login/` directory (with directory listing enabled), an `/upload.php`, and an `/_uploaded/` directory.

## Foothold - type juggling login bypass + upload

### Hiccup: which fuzzing flags to use

My first question was about gobuster/ffuf flags. I had to fuzz both *directory* names and *files*, including the editor backup/swap extensions a developer leaves behind (`.swp`, `.bak`, `~`, `.old`, `.php~`). It took me a while to find the key artifacts to progress.

### Artifacts: swap file

`/login/` had directory listing enabled, which exposed `config.php.swp` - a Vim swap file. I got the login page source code by running `strings` over it, revealing the comparison logic (`strcmp`).

`if (strcmp($password, $_POST['password']) == 0) {`

### Login bypass

The password check used `strcmp()`, which is vulnerable to PHP type juggling: submitting the password as an **array** makes `strcmp()` return `NULL`, and `NULL == 0` is true under loose comparison.

```http
POST /login/login.php
username=admin&password[]=dump
```

### Upload to shell

Once logged in, the upload page accepted a PHP reverse shell, which landed in `/_uploaded/`. Visiting it gave me a shell as `www-data`.

## Privilege escalation

### www-data to john 

I initially wrote off `/var/www/` as a dead end. The mistake was a shallow look because the useful data wasn't on the main page but in the app's config/include files. The hardcoded password found the login page source code is reused for the local user `john`:`thisisagoodpassword`. With this I can switch user to john and get user flag.

The user flag was in `/home/john/user.txt`. 

### john to root

I check for the sudo command john can run. Turn out this user can run find as root, so when `john` executes the command below:

```bash
sudo find . -exec /bin/bash \; -quit
```

It drops a root shell.

## Takeaways

- Directory brute-forcing should target *files* and backup extensions, not just directories.
- PHP `strcmp` type juggling is a classic auth bypass.
- Password reuse between app config and local accounts is a common pivot.
- `sudo find` is a textbook GTFOBins privesc.
