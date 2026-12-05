# ADR 0009: Fail closed when choosing the artifact version

- **Status**: Accepted by the project owner on 2026-12-05; implemented on `main`
- **Date**: 2026-12-05
- **Decider**: the project owner

## Context

`active_version.txt` is the deployment contract (ADR 0008): it names the one version the API serves. Three
places chose a version for themselves instead of trusting it, and each had a fallback that took over silently:

- `services/query_engine.py` (the catalog): `ARTIFACT_VERSION` from the environment, then the pointer, then
  **the newest directory that holds a `planets.parquet`**, then a **legacy** `PROCESSED_DATA_DIR/planets.parquet`
  reported as version `"legacy"`. A pointer that was missing, empty or named a missing version did not stop the app.
- `ml/explainability.py` (the explanation model): the same chain with its own glob. It resolved on its own, and
  lazily, so after a promotion the explainer could load a different version from the engine's.
- `ml/ltr_model.py` (`PriorityRanker.load()` with no path): the pointer, then `ltr_model.joblib` at the root of the
  artifacts directory, then the newest version directory.

Optional JSON files (manifest, PCA, statistics, importances, benchmark) were also read from the root of the
artifacts directory when the version directory lacked them.

The risk is the same in every case: the app serves a version the registry did not name, and nothing says so. A
promotion that failed halfway, a deleted pointer or a half-copied directory would show up as a healthy service
with the wrong model, or with a catalog from one version and explanations from another.

## Decision

1. **One resolver.** `app/artifacts.py`: `resolve_active_artifact(artifacts_dir, require=...)` returns an
   `ActiveArtifact` (the version and its directory) or raises `ArtifactResolutionError`. It reads the pointer
   with the registry's own constants (`POINTER_FILE`, `VERSION_PATTERN` are imported from `model_registry`, not
   copied) and accepts a trailing newline, as every reader of the pointer does.
2. **One error, specific causes.** It raises for: a missing pointer, an empty one, a name that fails the
   registry's format check, a name that is not a plain child of the artifacts directory (a separator, `..`,
   an absolute path, a link out), a missing version directory, and a missing required file. Messages name the
   version or the file and never a path, because they can reach an HTTP response. The log line at startup names
   the artifacts directory.
3. **Resolve once and pass it down.** The lifespan resolves at startup, requiring `planets.parquet` and
   `ltr_model.joblib`, and hands the result to the engine. The engine keeps it: a dropped connection is re-opened
   on the startup version, never on the pointer as it is now. The explainer takes its model file from the
   engine's version. A promotion after startup therefore changes what `/models/registry/active` reports
   (`serving_matches_pointer` becomes false) and nothing else, until the next restart. `reload_instance` is an
   explicit request: it resolves again and fails closed.
4. **No fallbacks.** The glob, the legacy path, the root-level `ltr_model.joblib` and the root-level fallback for
   optional JSON files are removed, with no deprecated branch. `PriorityRanker.load()` with no path goes through
   the resolver; an explicit path still works.
5. **`ARTIFACT_VERSION` is removed, and refused.** A deployment that still sets it would believe it had pinned a
   version while the app ignored it. Startup now fails with "ARTIFACT_VERSION is no longer supported; the registry
   pointer (active_version.txt) chooses the version".
6. **Refuse to start.** If resolution fails, the lifespan logs the error (with the artifacts directory) and
   raises. Any other startup failure behaves as before (`/ready` answers 503).
7. **The build checks the same thing.** The Dockerfile runs the resolver after copying `artifacts/`, so an image
   without a valid pointer is never built.

## Consequences

- Operators must have a valid pointer. The pipeline writes it only through `register_version` and `promote`
  (ADR 0008), after the version is built; a build whose registry step fails leaves the pointer where it was.
  The repository commits the pointer and its version directory, and Docker copies both, so a normal deploy
  always has them. A hand-edited or half-copied artifacts directory now fails at start instead of serving.
- Promotion takes effect on restart, as before; it is now also the only way a version changes inside a process.
- When the app refuses to start under `uvicorn --workers 2`, the supervisor stays alive and restarts the
  workers (observed: a restart every few seconds, each logging the refusal) and nothing listens on the port.
  A health check on `/ready` therefore fails with a refused connection, not a 503. See DEPLOY.md.
- Tooling that reads the pointer itself (`scripts/render_loadtest_report.py` and `scripts/render_readme_results.py`
  also glob for manifests) is unchanged and should use the resolver later.

## Alternatives rejected

- **Keep the fallback and log a warning.** A warning in a log nobody reads is the failure being removed: the
  service is up, healthy and wrong.
- **"Newest version wins".** It makes a directory listing, not the registry, the deployment contract, and a
  failed or partial build would be promoted by existing.
- **Keep `ARTIFACT_VERSION` as a fail-closed override.** A second way to choose a version means two sources of
  truth; one source, refused loudly when the old one is still set, is simpler to operate.
- **Resolve separately in each component.** That is what allowed the engine and the explainer to disagree.
