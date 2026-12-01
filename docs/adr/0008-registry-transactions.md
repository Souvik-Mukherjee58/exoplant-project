# ADR 0008: Model registry transactions

- **Status**: Accepted by the project owner on 2026-11-30; implemented on branch `m0/unblock` (not merged)
- **Date**: 2026-11-30
- **Decider**: Souvik Mukherjee (project owner)

## Context

CI run `46118088343` (commit `2d95278`, backend job, step 8) failed in
`tests/test_model_promotion.py::test_concurrent_promotions_always_leave_a_valid_pointer` with
`json.decoder.JSONDecodeError: Extra data: line 57 column 4`.

Cause, reproduced locally (1 of 300 rounds of the test's own thread pattern; same error, line and column):

- `_save_registry` staged every write in the fixed file `registry.tmp`, and `promote` staged the pointer in
  the fixed file `active_version.txt.tmp`. Two writers opened the same temporary file with `"w"`; the
  shorter registry was written over the longer one, the longer one's tail remained after the closing
  brace, and `os.replace` moved that file onto `registry.json`.
- Each `ModelRegistry` read `registry.json` once when constructed, so concurrent promotions were
  read-modify-write cycles on stale copies: about 1 in 100 rounds lost history entries of promotions that
  had succeeded, and one round left the pointer on a version the registry did not mark as production.
- `pipeline.py` wrote `active_version.txt` itself, with a plain `open("w")`, before registering and
  promoting the build; when the registry step then failed, it printed "NOT promoted (active version
  unchanged)" although the pointer had already moved.
- On Linux, `os.replace` never refuses because another thread has the file open, so nearly every
  concurrent promotion reached the shared temporary file; on Windows most failed early and were tolerated
  by the test's `except OSError`. That is why CI failed and local runs passed.

Constraints: `active_version.txt` is the deployment contract (committed; read by the query engine, the
explainer, `ltr_model`, the Dockerfile, CI and six scripts). `registry.json` is a git-ignored local index;
each committed `artifacts/<version>/registry_entry.json` is authoritative for its version.

## Decision

1. **One source of truth.** Which version is active is stored only in `active_version.txt`. Its atomic
   replacement is a promotion's commit point. Statuses returned by reads are derived from the pointer
   (`production` for the version it names; a stored `production` otherwise reads as `archived`); the
   statuses stored in `registry.json` are a cache.
2. **Atomic writes.** `atomic_write_text()` writes a private temporary file (`mkstemp` in the same
   directory), fsyncs it, `os.replace`s it onto the target and, on POSIX, fsyncs the directory. It keeps
   the target's permission bits (a new file gets `0644`; `mkstemp`'s `0600` never reaches a target). It
   raises only if the target does not hold the new content; once the target holds it, a failed directory
   fsync returns `UNSYNCED` and never undoes the write.
3. **One cross-process lock** (`filelock.FileLock` on `artifacts/registry.lock`) around `register_version`,
   `promote`, `rollback` and `recover`. Each mutation reloads `registry.json` inside the lock.
4. **Promotion sequence:** recover → write the intent (`pending`: txn_id, from, to, reason) → switch the
   pointer → record the history entry and clear `pending` (idempotent by `txn_id`).
   - Failure before the pointer's rename: the intent is cleared; nothing changed.
   - Intent written but not known to be durable: the pointer is not switched; the intent is cleared and
     `PromotionNotPerformed` is raised.
   - Pointer rename reported an error: the pointer is re-read. It names the new version → committed; it
     names the old one → aborted as above; anything else → `RegistryConflict`, intent left for recovery.
   - Pointer switched but its durability unconfirmed, or the finalisation failed: the promotion is live;
     `promote` returns, the intent stays, and recovery completes the record. The old registry is never
     restored once the pointer has switched.
5. **Recovery** (under the lock, first in every mutation): delete orphaned temporary files; with a
   `pending` intent, re-read the pointer: names `to` → finalise; names `from` → abort; names neither →
   the pointer wins, `pending` is cleared, no history entry is invented.
6. **Reads take no lock.** Each read operation reads the pointer once and `registry.json` once; every
   status it returns is derived from that pointer read. `/models/registry/versions` and
   `/models/registry/active` build each response from one such read. Separate calls (or HTTP requests)
   are not one snapshot. The history can lag the pointer by one interrupted promotion until recovery.
7. **Visibility.** A version exists only if `artifacts/<version>/registry_entry.json` exists, parses and
   is valid (an object whose `version` equals the directory name, with `artifacts.model` and
   `artifacts.parquet` objects). An index entry alone never makes a version visible.
8. **The pipeline activates a build only through `register_version` + `promote`.**

## Windows

- `os.replace` fails with `PermissionError` while another process holds the target open. Only the rename
  is retried: up to 6 attempts, waiting 0.02, 0.05, 0.1, 0.2 and 0.4 seconds.
- While a file is being replaced, opening it fails with `PermissionError` for a moment ("delete
  pending"). Measured before this change: 8 to 11 of about 3,000 reads per run failed this way with three
  readers and one writer in tight loops. Only the open is retried: at most 5 attempts, waiting 0.02,
  0.05, 0.1 and 0.2 seconds; then the last `PermissionError` propagates. Reading, parsing and validation
  are never retried, and malformed content fails at once.
- **Remaining limitation:** a read can still fail with `PermissionError` if the refusal outlasts the
  retries, and under heavy concurrent reading a writer can exhaust its rename retries. A refused
  pre-commit write aborts the promotion cleanly; a refused finalisation leaves a live promotion whose
  record recovery completes. Neither produces partial or mixed data.
- Directories cannot be fsynced on Windows: durability after power loss relies on NTFS journaling and is
  best effort there. Process crashes are covered on both systems. Production runs on Linux.

## Alternatives considered

- **Unique temporary files only.** Fixes the corrupted JSON, not the lost updates or the pointer/registry
  split.
- **One merged manifest for pointer and registry.** Breaks the twelve readers of `active_version.txt`
  and the committed deployment flow, or needs two files written again.
- **A standard-library lock** (`fcntl.flock` / `msvcrt.locking`). No dependency, but about 25 lines of
  platform code to get right; `filelock` is small, MIT-licensed and widely used.
- **SQLite as the registry.** Real transactions, but changes the committed-file deployment model.
- **Readers taking the lock.** Serialises every API read behind the CLI and lets a stalled reader block
  promotions.
- **Windows: opening files with `FILE_SHARE_DELETE` through `CreateFileW` (ctypes).** Removes the open
  conflict at its source, but about 40 lines of Windows-specific code; the bounded retry was chosen.

## Costs and consequences

- New dependency: `filelock==4.3.2` (MIT, Python 3.11 or newer).
- `artifacts/registry.lock` stays on disk on Linux (filelock does not delete it); `.gitignore` ignores
  `backend/artifacts/registry.lock`, added in this change (M0).
- `registry.json` gains a `pending` key (normally `null`) and history entries gain `txn_id`.
- Mutations can raise `filelock.Timeout` (default 30 seconds).
- Behaviour changes: a malformed or invalid `registry_entry.json` makes its version invisible (logged)
  instead of raising `JSONDecodeError`; a version known only to the index is no longer visible;
  `register_version` requires `artifacts/<version>/` to exist; an entry file that cannot be opened
  (`PermissionError`) raises instead of hiding the version; the pipeline no longer activates a build
  whose registration or promotion failed.

## Verification

Tests: `backend/tests/test_registry_transactions.py` (failure at every step, crashes in child processes,
recovery, cross-process serialisation, permissions, read guarantees, visibility, the Windows retries) and
the strengthened `test_model_promotion.py::test_concurrent_promotions_always_leave_a_valid_pointer`.
