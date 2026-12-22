# AGENTS.md

Working rules for agents and humans in this repo. Read it first.

Scope: rules, open work and non-obvious decisions only. Completed work is
**not** logged here — git history is the record. Rationale and rejected
alternatives live in `DECISIONS.md`.

## Repo purpose

Shared dotfiles for two machines:

| Machine | OS | Role |
|---|---|---|
| t480 | NixOS 26.05 (flake: `~/dotfiles#t480`) | primary, active work |
| macbook | macOS | secondary, shares app configs |

- NixOS owns the system (`nix/hosts/t480/`), configured via the flake.
- GNU Stow owns the `$HOME` configs, one package per application.
- No Home Manager (deliberate — do not reintroduce).
- `setup.sh` is the macOS bridge until stow is adopted there.
  Never run it on the t480.

## Canonical pattern: mirror-$HOME (locked 2026-11-17)

1. One stow package per application, named after the app (`zsh`, `tmux`,
   `nvim`, `sesh`, `ghostty`, `sway`, …). Every top-level directory is a
   package except `nix/`, `flake.*`, `setup.sh` and this file.
2. Package contents are the literal relative paths from `$HOME` — the
   repo mirrors `$HOME`. There is no package map; `ls` is the map.
3. One uniform command, no per-package targets:
   `stow -d ~/dotfiles -t ~ <pkg>`.
4. Exception: the `pi` package links individual files, not the
   `~/.pi/agent` directory, because Pi writes `sessions/` and
   `models-store.json` there. `auth.json`/`trust.json` are never managed.

Migrating zsh/tmux fully under `~/.config` (ZDOTDIR / XDG conf path) is
deliberately deferred; revisit only as a deliberate migration.

## Agent rules (binding)

- **Never author commits.** Make changes, suggest commit messages, and wait
  for the user to commit. Execute one commit-group at a time, then stop.
- Never display or copy `~/.config/gh/hosts.yml` — it contains the GitHub
  auth token.
- Keep credentials and secrets out of the repo and Nix expressions.
- Stow: always dry-run first (`-n -v`); expect zero conflicts before applying.
- FOSS-first for all software: investigate Free/Open Source options first;
  consider non-FOSS only if FOSS options are unsatisfactory or a non-FOSS
  alternative is far superior.
- **Keeping this file short is a rule.** When work completes: delete the
  open-work line. Add a one-line entry to `DECISIONS.md` only if the
  reasoning is not visible in the config itself. No changelog, generation
  numbers or session state here. If a "why" belongs next to the code,
  put it in a comment there instead.

## Commands

```sh
sudo nixos-rebuild switch --flake ~/dotfiles#t480   # NixOS rebuild

stow -d ~/dotfiles -t ~ -n -v <pkg>   # dry-run
stow -d ~/dotfiles -t ~ <pkg>         # apply
stow -d ~/dotfiles -t ~ -D <pkg>      # unstow
```

## Open work

- macOS: re-run `setup.sh` (re-points dotfiles-owned links), adopt stow,
  then deprecate `setup.sh`.
- workmux port on t480 (source: github raine/workmux). Currently
  config-only, linked by `setup.sh`, not stowed.

## Gotchas and deliberate choices

Details and rejected alternatives: `DECISIONS.md`.

- **Swap:** the encrypted swap partition (nvme0n1p3) is deliberately
  unused and absent from `swapDevices`. Re-adding it makes every
  `nixos-rebuild switch` hang ~90s on the systemd device-job timeout —
  it looks like `polkit.service` hanging, which is a red herring.
- **Shell:** if new Ghostty windows or tmux panes run bash, `$SHELL` is
  stale from a TTY login that predates the zsh switch. Fix is a full
  logout/relogin — no config change. Never pin shells in config.
- **Sway** starts from the TTY (no greetd), has no status bar, and a user
  keymap that fully replaces the defaults (no merging).
- **Clipboard paste** uses ydotool, not wtype (wtype mangles
  shift-modified characters in ghostty). Tradeoff: ASCII-only input.
- **tmux** keeps `status-style bg=default` and default popups so they
  inherit Ghostty's background. Ghostty's background is pinned to
  `#20242b`; nvim's theme follows it. Desktop gruvbox configs
  (sway/fuzzel/mako/zathura) are a separate palette and stay at `#282828`.
- **Browsers:** LibreWolf for general browsing; `ungoogled-chromium` only
  for Google accounts (Gmail/YouTube) — compartmentalisation. qutebrowser
  is liked but waits for 3.7.1+ to reach the 26.05 branch.
- **VPN:** Mullvad via the CLI-only package, no GUI.
- **Hardware:** TLP charge thresholds 85/90; bluetui for bluetooth;
  fwupd is manual-only; no zram (no swap); no fingerprint reader.
- **`nixpkgs-unstable`** flake input exists only for packages that lag
  in the 26.05 branch (currently `sesh`).
