# DECISIONS.md

Why things are the way they are, and what was rejected. Load on demand —
it is not part of the always-loaded agent context. Rules and open work
are in `AGENTS.md`.

Format: one entry per decision — what, why, what else was tried. Commit
hashes point at the change that introduced it. Add an entry only when the
reasoning is not already visible in the config as a comment.

## Repo pattern and process

- **Mirror-$HOME stow layout** (847b17b). One package per app at the repo
  root, contents are literal `$HOME` paths, one uniform
  `stow -d ~/dotfiles -t ~ <pkg>`. Rejected: per-package stow targets and
  a `.config`-rooted layout — both need a package map to reason about.
  Non-`$HOME` content (`nix/`, `flake.*`, `setup.sh`) is never a package.
- **All packages restructured at once** rather than incrementally
  (847b17b). Mixed layouts were judged worse than a single big, verifiable
  step.
- **No Home Manager.** Stow owns `$HOME`; NixOS owns the system. Nothing
  in between. Deliberate — do not reintroduce.
- **All-XDG migration deferred.** zsh via `ZDOTDIR` and tmux via its XDG
  conf path were considered and postponed; revisit only as a deliberate
  migration.
- **Agents never author commits** (decision 5 of the old register). The
  user commits; agents suggest messages, one commit-group at a time.
- **This tracker replaced `nix/hosts/t480/HANDOVER.md`** (847b17b), which
  was folded in and deleted. In 2026-12 the tracker was split: rules and
  open work stay in `AGENTS.md`, rationale moved here, and per-session
  changelog/generation-number bookkeeping was dropped in favour of git
  history.
- **`setup.sh` is the macOS bridge**, deprecated on Linux. It re-points
  only symlinks that already resolve into `~/dotfiles` and refuses to
  touch anything else. Plan: adopt stow on macOS, then delete it.
- **FOSS-first.** Investigate FOSS options first; non-FOSS only when FOSS
  is unsatisfactory or the alternative is far superior.
- **workmux is config-only** on t480 (not stowed) until it is ported.

## NixOS host (t480)

- **Flake at `~/dotfiles#t480`** (c5e9263), single host. The
  `nixpkgs-unstable` input exists solely for packages that lag in the
  26.05 branch — currently `sesh` (26.05 ships 2.26.2; unstable has the
  picker with ctrl+p/ctrl+n). Do not use it as a general rolling input.
- **Browsers** (475be9b): LibreWolf for general browsing;
  `ungoogled-chromium` as the dedicated Google-account browser (Gmail /
  YouTube only) so Google cookies and fingerprinting stay out of general
  browsing. qutebrowser was tried and liked; it is marked insecure in
  nixpkgs until a fixed release (3.7.1+, QtWebEngine 6.140+ eMudhra fix)
  reaches 26.05 — revisit then rather than using
  `permittedInsecurePackages`.
- **VPN: Mullvad, CLI only** (475be9b). `services.mullvad-vpn.enable`
  with the module default (CLI tools, no GUI). Managed with `mullvad
  account login`, `mullvad connect`, `mullvad status`.
- **Laptop hardware** (5fd6867): TLP with 85/90 charge thresholds on both
  batteries; thermald; bluetooth with **bluetui** as the frontend
  (rejected blueman and raw bluetoothctl as daily drivers); fwupd enabled
  but manual-only (LVFS confirmed all firmware current); VA-API via
  `intel-media-driver` (iHD; ~5% of 8 cores for 1080p60 YouTube); rtkit;
  fstrim (NixOS default). No fingerprint reader on this unit, so no
  fprintd. No zram — swap is unused.
- **Swap partition left unused** (6f2349d). The encrypted swap partition
  (nvme0n1p3, LUKS UUID 9dab28e0-…) is removed from `swapDevices` and
  the mapper device is never opened. Opening it made every switch hang
  ~90s on the systemd device-job timeout; the last line printed before
  the silent wait was `polkit.service`, which is a red herring. Comment
  is at the `swapDevices` site in `hardware-configuration.nix`.
- **Audio/network TUIs:** pulsemixer and nmtui are packaged; `wpctl` and
  `nmcli` remain the primary CLIs.
- **nvim toolchain on the host** (b1c998f): `gcc` + `tree-sitter`
  (parser builds run `tree-sitter build`) and `gnumake`
  (telescope-fzf-native). copilot.nvim is not used on t480; nodejs is
  deliberately not installed.
- **Desktop services** (359a439): fuzzel, cliphist, mako, gammastep,
  libnotify, wl-clipboard, ydotool module, `linger = true` for the user
  (tmux survives relogin; ydotool group membership applies without
  killing tmux). Utilities: btop, zathura, ripgrep, fd, jq. Declined:
  yazi, lazygit, ncdu, wf-recorder.

## Sway session

- **TTY start, no display manager.** greetd was declined. No status bar
  (user choice). Lock/idle via swayidle: blank+lock after 10 min, dpms
  off 30s later, suspend after 30 min on battery / 60 min on AC, lock
  before sleep. Screenshots to `~/img`: Print for full screen,
  Mod+Print for a region via slurp (3cc834f / 359a439).
- **Launcher: fuzzel**, gruvbox-styled, icons off, dmenu-mode for script
  menus. **Notifications: mako** (gruvbox) — fnott was trialled
  alongside and dropped; mako won on its rules engine, grouping and
  history. **Night light: gammastep** (London, manual provider,
  6500K/3000K) — wlsunset was trialled and dropped because gammastep
  allows one-shot overrides (`-O`, `-g`, `-b`). Method: install both
  candidates, take a verdict by usage, remove the loser in the same
  commit (359a439).
- **Clipboard** (359a439): history via `wl-paste --watch cliphist store`;
  `Mod+Shift+v` pipes `cliphist list` through fuzzel dmenu and
  `cliphist decode` into `ydotool type`. wtype was replaced by ydotool
  because wtype's virtual-keyboard keymap mangled shift-modified
  characters in ghostty (multi-keyboard handling; no delay fixed it).
  ydotool types via evdev/uinput through `ydotoold`. Tradeoff:
  ASCII-only input.
- **Input and looks** (3cc834f): borderless windows; trackpad
  tap-to-click with an `lrm` button map (2-finger right, 3-finger
  middle), natural scroll, `scroll_factor 0.5`, `pointer_accel 0.25`;
  repeat 200/50; `caps:swapescape`. Values live in the sway config.
- **Keymap** (3cc834f): a user config fully replaces sway's default
  keymap. Windows move with `$mod+Ctrl+hjkl`; resize via
  `~/.local/bin/sway-resize` on `$mod+Shift+hjkl` (the divider always
  moves in the pressed direction, per-axis for horizontal/vertical
  splits); split toggle `$mod+Ctrl+e`; workspace toggle only via
  `$mod+Tab` (`workspace back_and_forth`) — `workspace_auto_back_and_forth`
  is off so plain number keys are no-ops when already on target; lock on
  `$mod+Ctrl+Shift+l`. Media-key binds are canonical in the repo config.

## Terminal and app theming

- **Ghostty background pinned to `#20242b`** (ef5c017), two shades darker
  than stock `#282c34`, with matching selection-foreground. nvim's
  tokyonight, lualine and float highlights follow at `#20242b` /
  `#191d23`. tmux deliberately keeps `bg=default` for status and popups
  so they inherit whatever Ghostty uses. Desktop gruvbox configs
  (sway, fuzzel, mako, zathura) are unchanged at `#282828` — two
  palettes on purpose: terminal vs desktop.
- **Zathura: gruvbox dark via `recolor`** (7463c5a). Paper `#282828`,
  ink `#ebdbb2`, `recolor-keephue` so figures and links keep their hue;
  UI chrome on the mako/fuzzel palette (accent `#83a598`, dim bg
  `#1d2021`). `r` flips a document back to its original colours.
- **sesh** (4a0eb54): config was already stowed; the binary was added
  from `nixpkgs-unstable` (see above). tmux bindings in `.tmux.conf`:
  `prefix s` picker popup, `prefix Tab` last session.

## Shell

- **zsh is the login shell; nothing pins shells in config.** A stale
  `SHELL=/run/current-system/sw/bin/bash` inherited from a TTY login
  that predates the zsh switch made Ghostty and the tmux server
  (`default-shell`) spawn bash. Root cause was session state, not
  config; the fix is a full logout/relogin. If it recurs, do not add a
  `default-shell` pin — relogin.
- **nvim compat fixes** (b1c998f): telescope `require` moved inside
  `config`, keymaps made lazy-safe via closures, treesitter ported to the
  `main`-branch API (`install()` + FileType autocmd with
  `vim.treesitter.start()`).

## Pi agent

- **`pi` stow package** (68b0b3f) links individual files into
  `~/.pi/agent` — `AGENTS.md`, `settings.json`, `keybindings.json`,
  `skills/ask/`, `extensions/youtube-transcript.ts` — rather than the
  directory, because Pi writes
  `sessions/` and `models-store.json` there. `auth.json` and
  `trust.json` are never managed. The global `~/.pi/agent/AGENTS.md` is
  billed every turn and kept to three rules (edit-tool discipline,
  inspect-before-edit, call-cost discipline).
- **`youtube_transcript` extension** shells out to `yt-dlp` (a system
  package) for YouTube captions; a keyless pure-Node fetch is no longer
  possible since YouTube gates the `timedtext` endpoint behind a
  proof-of-origin token. Falls back to `nix shell nixpkgs#yt-dlp` when
  `yt-dlp` is not on `PATH`. Full transcripts are cached under
  `~/.cache/pi/youtube-transcripts/`.
