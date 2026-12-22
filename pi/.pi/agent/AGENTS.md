# Global agent rules

- Edit with the `edit`/`write` tools, never with python/perl/awk scripts
  (no python3 on the t480; the tools are checked and cheaper).
- Before any edit, grep/sed the exact target lines and copy `oldText` from
  that output. All edits to a file go in one call, none sharing a line,
  old/new the right way round. After a failed edit, re-read before retrying.
- Every call re-sends the whole conversation: batch reads, trim output
  (`head`, `cut`, `grep -n`), one call per file edited in multi-step jobs.
