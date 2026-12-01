"""Run inside the backend image as the non-root user (docs/adr/0008-registry-transactions.md).

    docker run --rm --user exosignal --entrypoint python \
        -v "$PWD/scripts/check_registry_in_image.py:/tmp/check_registry_in_image.py:ro" \
        exosignal-backend:0.3.0 /tmp/check_registry_in_image.py

Checks that the shipped pointer is readable by the application user, and that a promotion inside the image
(on a copy of the artifacts) leaves active_version.txt owned by that user, with its permissions kept, and
readable by the query engine. Exits non-zero on any failure.
"""

import json
import os
import pwd
import shutil
import stat
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, "/app")

from app.ml.model_registry import ModelRegistry  # noqa: E402
from app.services.query_engine import CatalogQueryEngine  # noqa: E402

USER = pwd.getpwuid(os.getuid()).pw_name


def describe(path: Path) -> str:
    st = path.stat()
    return f"{path} owner={pwd.getpwuid(st.st_uid).pw_name} mode={oct(stat.S_IMODE(st.st_mode))}"


def main() -> None:
    shipped = Path("/app/artifacts/active_version.txt")
    print("running as", USER)
    print("shipped:", describe(shipped))
    assert os.access(shipped, os.R_OK), "the shipped pointer is not readable by the application user"
    active = shipped.read_text(encoding="utf-8").strip()

    artifacts = Path(tempfile.mkdtemp()) / "artifacts"
    shutil.copytree("/app/artifacts", artifacts)
    pointer = artifacts / "active_version.txt"
    mode_before = stat.S_IMODE(pointer.stat().st_mode)

    # A second version: a copy of the active one under another name.
    candidate = f"{active}_imgcheck"
    shutil.copytree(artifacts / active, artifacts / candidate)
    entry_path = artifacts / candidate / "registry_entry.json"
    entry = json.loads(entry_path.read_text(encoding="utf-8"))
    entry["version"] = candidate
    entry_path.write_text(json.dumps(entry), encoding="utf-8")

    registry = ModelRegistry(artifacts_dir=str(artifacts))
    registry.promote(candidate, reason="image check")
    print("after promote:", describe(pointer))
    st = pointer.stat()
    assert pwd.getpwuid(st.st_uid).pw_name == USER, "the pointer is not owned by the application user"
    assert stat.S_IMODE(st.st_mode) == mode_before, "the pointer's permissions changed"
    assert os.access(pointer, os.R_OK)
    assert registry.get_active_version() == candidate
    engine = CatalogQueryEngine(artifacts_dir=str(artifacts))
    assert engine.active_version == candidate, f"the query engine loaded {engine.active_version}"
    print("query engine loads:", engine.active_version)

    pointer.unlink()  # a pointer created anew must be readable too
    registry.promote(active, reason="image check: new pointer file")
    print("new pointer:", describe(pointer))
    assert stat.S_IMODE(pointer.stat().st_mode) == 0o644
    assert not list(artifacts.rglob("*.tmp"))
    print("OK")


if __name__ == "__main__":
    main()
