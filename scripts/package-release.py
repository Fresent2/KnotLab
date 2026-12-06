#!/usr/bin/env python3
"""Package the complete source and built site without dependency caches.

Run from any directory with Python 3.10+:
    python scripts/package-release.py --output /path/to/KnotLab-Iteration-10.zip

The archive includes an independent SHA-256 manifest. All payloads retain their original bytes, including raw logs and mathematical evidence.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import zipfile
from datetime import datetime, timezone
from pathlib import Path


EXCLUDED_DIRS = {"node_modules", ".lake", ".git", "test-results", "playwright-report", "__pycache__"}
EXCLUDED_NAMES = {".DS_Store", "Thumbs.db", "archive-manifest.json"}
TEXT_SUFFIXES = {".md", ".txt", ".json", ".jsonl", ".log"}


def payload_paths(root: Path):
    for current, directories, filenames in os.walk(root, followlinks=False):
        directories[:] = sorted(name for name in directories if name not in EXCLUDED_DIRS)
        for name in directories:
            if (Path(current) / name).is_symlink():
                raise RuntimeError(f"Unexpected directory symlink: {(Path(current) / name).relative_to(root)}")
        for name in sorted(filenames):
            yield Path(current) / name


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--name", default="KnotLab-Iteration-10")
    parser.add_argument("--created-utc", help="Authoritative ISO-8601 UTC timestamp, if the execution host clock is known to differ.")
    args = parser.parse_args()
    if args.created_utc:
        try:
            recorded = datetime.fromisoformat(args.created_utc.replace("Z", "+00:00"))
            if recorded.utcoffset() != timezone.utc.utcoffset(recorded):
                raise ValueError("Time must have an explicit UTC offset.")
        except ValueError as error:
            parser.error(str(error))
    root = args.source.resolve()
    output = args.output.resolve()
    if output.exists():
        parser.error("Output already exists; choose a new path or explicitly remove the old archive first.")
    if (not re.fullmatch(r"[A-Za-z0-9._-]+", args.name)
            or args.name in {".", ".."} or args.name.endswith(".")
            or re.fullmatch(r"(?i:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?", args.name)):
        parser.error("Archive root name must be one portable directory name.")
    for required in ["README.md", "HANDOFF.md", "package-lock.json", "formalization/lean-toolchain", "apps/web/dist/index.html"]:
        if not (root / required).is_file():
            parser.error(f"Missing release file: {required}")
    output.parent.mkdir(parents=True, exist_ok=True)
    manifest = {
        "createdAt": recorded.isoformat() if args.created_utc else datetime.now(timezone.utc).isoformat(),
        "timestampSource": "Explicit authoritative session UTC clock" if args.created_utc else "Execution host UTC clock",
        "rawHostTimestamp": datetime.now(timezone.utc).isoformat(),
        "archiveRoot": args.name,
        "manifestScope": "Every archived payload file except this manifest; hashes apply to the exact extracted bytes.",
        "excludedDirectories": sorted(EXCLUDED_DIRS),
        "evidencePathPolicy": "All archived payload bytes are preserved exactly, including raw logs and their observed temporary paths. Older inherited evidence retains its historical normalization.",
        "normalizedTextFiles": [],
        "files": [],
    }
    with zipfile.ZipFile(output, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in payload_paths(root):
            relative = path.relative_to(root)
            if any(part in EXCLUDED_DIRS for part in relative.parts):
                continue
            if path.is_symlink():
                raise RuntimeError(f"Unexpected symlink outside excluded caches: {relative}")
            if not path.is_file() or path == output or path.name in EXCLUDED_NAMES:
                continue
            # Preserve inherited09 and current10 raw Playwright failure traces. Nested release
            # archives and downloaded dependency archives remain excluded.
            retained_trace = (len(relative.parts) > 2 and relative.parts[0] == "evidence"
                              and relative.parts[1] in {"iteration-09", "iteration-10"}
                              and path.name == "trace.zip")
            if path.name == ".env" or path.name.startswith(".env.") or path.suffix.lower() in {".lnk", ".pyc", ".tmp", ".pid"} or (path.suffix.lower() == ".zip" and not retained_trace):
                continue
            body = path.read_bytes()
            if re.search(rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-proj-[A-Za-z0-9_-]{24,}|ghp_[A-Za-z0-9]{30,}", body):
                raise RuntimeError(f"Credential-like material needs inspection before packaging: {relative}")
            entry = relative.as_posix()
            archive.writestr(f"{args.name}/{entry}", body)
            manifest["files"].append({"path": entry, "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest()})
        archive.writestr(f"{args.name}/archive-manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({
        "archive": output.name,
        "bytes": output.stat().st_size,
        "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
        "payloadFiles": len(manifest["files"]),
        "normalizedTextFiles": manifest["normalizedTextFiles"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
