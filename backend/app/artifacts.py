"""The one place that decides which artifact version the app serves.

The version is the one named by the registry's pointer file (active_version.txt, written by model_registry), or the
app refuses to start. There is no search for "any version directory", no legacy catalog and no environment
override: serving a different version from the one the registry names, silently, is the bug this module prevents.
"""

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from app.config import settings
from app.ml.model_registry import POINTER_FILE, VERSION_PATTERN

# Everything the served app needs from a version directory. The engine alone needs only the catalog.
REQUIRED_FILES = ("planets.parquet", "ltr_model.joblib")

REMOVED_VARIABLE = "ARTIFACT_VERSION"


class ArtifactResolutionError(Exception):
    """The active artifact version cannot be determined or is incomplete.

    Messages name the version or the file only, never a filesystem path: they can reach an HTTP response.
    """


@dataclass(frozen=True)
class ActiveArtifact:
    """The version chosen once, and its directory. Later asks are answered from this directory, never from the pointer."""

    version: str
    version_dir: Path

    def file(self, name: str) -> Path:
        """A file of this version; ArtifactResolutionError when it is missing."""
        path = self.version_dir / name
        if not path.is_file():
            raise ArtifactResolutionError(f"version {self.version!r} lacks the required file {name!r}")
        return path


def _refuse_removed_variable() -> None:
    # An operator who still sets it believes the version is pinned; ignoring it silently would be the same bug.
    if os.environ.get(REMOVED_VARIABLE, "").strip() or str(getattr(settings, REMOVED_VARIABLE, None) or "").strip():
        raise ArtifactResolutionError(
            f"{REMOVED_VARIABLE} is no longer supported; the registry pointer ({POINTER_FILE}) chooses the version"
        )


def _read_pointer(artifacts_dir: Path) -> str:
    pointer = artifacts_dir / POINTER_FILE
    try:
        text = pointer.read_text(encoding="utf-8")
    except FileNotFoundError:
        raise ArtifactResolutionError(f"the pointer file {POINTER_FILE} is missing") from None
    except (OSError, UnicodeDecodeError):
        raise ArtifactResolutionError(f"the pointer file {POINTER_FILE} cannot be read as text") from None
    version = text.strip()  # the registry writes no newline; every reader strips, so a trailing one is accepted
    if not version:
        raise ArtifactResolutionError(f"the pointer file {POINTER_FILE} is empty")
    return version


def _version_directory(artifacts_dir: Path, version: str) -> Path:
    if not VERSION_PATTERN.fullmatch(version):
        raise ArtifactResolutionError(f"the pointer names {version!r}, which is not a valid version name")
    root = artifacts_dir.resolve()
    version_dir = (artifacts_dir / version).resolve()
    if version_dir.parent != root:  # a link out of the directory, or a name that is not a plain child
        raise ArtifactResolutionError(f"version {version!r} resolves outside the artifacts directory")
    if not version_dir.is_dir():
        raise ArtifactResolutionError(f"the pointer names version {version!r}, whose directory does not exist")
    return version_dir


def resolve_active_artifact(artifacts_dir: Path, require: Iterable[str] = REQUIRED_FILES) -> ActiveArtifact:
    """The version named by the pointer in `artifacts_dir`, checked to hold every file in `require`."""
    _refuse_removed_variable()
    artifacts_dir = Path(artifacts_dir)
    version = _read_pointer(artifacts_dir)
    artifact = ActiveArtifact(version=version, version_dir=_version_directory(artifacts_dir, version))
    for name in require:
        artifact.file(name)
    return artifact
