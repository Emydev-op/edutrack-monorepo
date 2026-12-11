# UAT environment

A full copy of EduTrack for testing and school demos, on one small server, at `uat.edutrack.ng`:

| Address                            | App                                                  |
| ---------------------------------- | ---------------------------------------------------- |
| `https://uat.edutrack.ng`          | Marketing website (hidden from search)               |
| `https://console.uat.edutrack.ng`  | Back office                                          |
| `https://admin.uat.edutrack.ng`    | School Admin                                         |
| `https://<school>.uat.edutrack.ng` | School entry page, `/teacher`, `/parent`, `/student` |
| `https://cdn.uat.edutrack.ng`      | Uploaded files (signed links only)                   |

Everything runs with Docker Compose on the server ([`compose.yml`](compose.yml)): the API, one web
image with every app, Postgres, Redis, a file store, and Caddy for HTTPS. It is built from the same
Dockerfiles as production and runs with `NODE_ENV=production`, so it behaves like the real thing.
Differences from production:

- **SMS is never sent.** Messages are written to the API log (`uat.sh logs api`), so testing costs no SMS units.
- **Files stay on the server's disk** (not an external bucket).
- **It is kept out of search engines** (`robots.txt` disallows everything and every response says `noindex`).

## Cost

| Item                 | Choice                                                    | Cost                        |
| -------------------- | --------------------------------------------------------- | --------------------------- |
| Server               | Oracle Cloud "Always Free" Ampere A1 (ARM, 2 OCPU, 12 GB) | ₦0                          |
| DNS and certificates | Cloudflare (free) + Let's Encrypt                         | ₦0                          |
| Email                | Brevo free plan (300 emails a day)                        | ₦0                          |
| SMS                  | none (logged)                                             | ₦0                          |
| Domain               | `edutrack.ng`, shared with production                     | about ₦10,000–16,000 a year |

If Oracle refuses the sign-up or has no free ARM capacity, any Ubuntu server works the same way;
the cheapest good one is a Hetzner CX23 (2 vCPU, 4 GB, about €5.50 a month). `server-setup.sh`
adds swap on servers under 8 GB so the image builds fit.

## Who does what

The steps marked **You** need your accounts, card or passwords, so only you can do them. The
rest are commands from your laptop, which Claude can run for you.

### 1. Accounts and domain (You)

1. **Domain.** Buy `edutrack.ng` from an accredited `.ng` registrar (compare the renewal price, not just the first year).
2. **Cloudflare.** Create a free account, _Add a site_ → `edutrack.ng`, Free plan, then at the
   registrar replace the nameservers with the two Cloudflare gives you. Wait until Cloudflare
   says the site is active (minutes to a day).
3. **Cloudflare API token** for certificates: _My Profile → API Tokens → Create Token → Edit zone
   DNS_ template, _Zone Resources: Include → Specific zone → edutrack.ng_. Copy the token somewhere
   safe for step 4; you paste it only into the server's settings file.
4. **Brevo.** Create a free account. _Senders, Domains & Dedicated IPs → Domains → Add a domain_ →
   `edutrack.ng`, and add the DNS records it shows in Cloudflare (Brevo can do this
   automatically). Then _SMTP & API → SMTP_ shows the SMTP login and lets you generate an SMTP key.
5. **Oracle Cloud.** Sign up for the Free Tier (choose a home region close to Nigeria with ARM
   capacity, e.g. _UK South (London)_ or _Germany Central (Frankfurt)_; it can't be changed later).

### 2. The server (You, about 10 minutes)

1. In Oracle Cloud: _Compute → Instances → Create instance_.
   - Image: **Canonical Ubuntu 24.04**. Shape: **Ampere → VM.Standard.A1.Flex, 2 OCPU, 12 GB**.
   - Networking: create a new VCN with a **public subnet** and _Assign a public IPv4 address_.
   - SSH keys: _Upload public key_ → your laptop's `~/.ssh/id_ed25519.pub`
     (create one with `ssh-keygen -t ed25519` if you don't have it).
   - Boot volume: 100 GB (the free tier includes 200 GB).
   - If it says _Out of capacity_, try another availability domain or try again later.
2. Open the web ports: _Networking → Virtual cloud networks → (your VCN) → Security → Default
   security list → Add ingress rules_: source `0.0.0.0/0`, TCP, destination ports `80,443`.
3. Copy the instance's **public IP address**.
4. In Cloudflare → `edutrack.ng` → _DNS → Records_, add two **A** records pointing at that IP,
   both with the proxy **off (grey cloud, "DNS only")**:

   | Name    | Content       |
   | ------- | ------------- |
   | `uat`   | the server IP |
   | `*.uat` | the server IP |

   The proxy must stay off: Cloudflare's free certificate covers one level (`*.edutrack.ng`), not
   `*.uat.edutrack.ng`. The server gets its own wildcard certificate instead.

5. Add the server to `~/.ssh/config` on your laptop:

   ```
   Host edutrack-uat
     HostName <the server IP>
     User ubuntu
   ```

   Then check `ssh edutrack-uat` logs in (answer `yes` the first time).

### 3. Set up the server (laptop)

```bash
infrastructure/uat/uat.sh setup
```

This copies `origin/dev` to the server and runs [`server-setup.sh`](server-setup.sh): it installs
Docker, opens the firewall, adds swap if needed, creates `~/edutrack`, writes
`~/edutrack/uat.env` with freshly generated database, storage and token secrets, and schedules a
nightly backup.

### 4. Fill in the settings (You)

```bash
infrastructure/uat/uat.sh env
```

This opens the server's settings file in `nano`. Fill in the four blanks under `FILL IN`:
`ACME_EMAIL` (your email, for certificate warnings), `CLOUDFLARE_API_TOKEN`, `SMTP_USER` and
`SMTP_PASSWORD` (from Brevo). Save with Ctrl+O, Enter, and exit with Ctrl+X. The secrets stay on
the server; don't paste them into chat.

### 5. Deploy (laptop)

```bash
infrastructure/uat/uat.sh deploy
```

Copies `origin/dev` to the server, builds the images there (10–20 minutes the first time, a few
minutes after), applies database migrations, and restarts. The first start also gets the
certificates. Deploy a branch or commit instead with `uat.sh deploy origin/<branch>`.

### 6. First back-office user (laptop)

```bash
infrastructure/uat/uat.sh admin you@example.com FirstName LastName
```

Emails an invitation to set a password at `https://console.uat.edutrack.ng`.

A new environment starts empty: **create the subscription plans first** (back office → _Plans_),
or provisioning a school stops at "Choose a plan". Then create schools as you would in
production: each school's admin gets an invitation email, and the school is at
`https://<slug>.uat.edutrack.ng` straight away (no DNS change per school).

## Everyday commands (laptop)

| Command                                   | What it does                                                   |
| ----------------------------------------- | -------------------------------------------------------------- |
| `uat.sh deploy [REF]`                     | Release `origin/dev` (or another branch/commit)                |
| `uat.sh status`                           | Containers, API health, disk use                               |
| `uat.sh logs [api\|web\|caddy\|postgres]` | Follow logs. SMS messages appear in `api`                      |
| `uat.sh backup`                           | Back up the database now                                       |
| `uat.sh ssh`                              | Shell on the server; `uat help` lists the server-side commands |

All of them are `infrastructure/uat/uat.sh …` from the repo root. Set `UAT_HOST` if your SSH
alias isn't `edutrack-uat`. Only committed code is deployed (`git archive`), never local changes.

**Backups** run every night at 02:30 (server time) into `~/edutrack/backups` on the server, keeping
the last 14. To restore one: `uat.sh ssh`, then `uat restore ~/edutrack/backups/<file>.dump`. They
live on the same server, so for anything you can't afford to lose, copy one off:
`scp edutrack-uat:edutrack/backups/<file>.dump .`

## Try it on your laptop first

```bash
npm run infra:up                    # Mailpit catches the emails (http://localhost:8025)
infrastructure/uat/uat.sh try       # builds and starts the same stack
infrastructure/uat/uat.sh try down  # stops it
```

It runs at `https://console.uat.127-0-0-1.nip.io:8443` (`*.nip.io` names point at the IP inside
them) with a local certificate, so the browser warns once. The settings are in
`infrastructure/uat/.try.env` (not committed). Invite yourself with
`docker compose -p edutrack-uat-try -f infrastructure/uat/compose.yml --env-file infrastructure/uat/.try.env exec api node dist/bootstrap-platform.js --email … --first-name … --last-name …`.
