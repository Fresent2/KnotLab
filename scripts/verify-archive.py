#!/usr/bin/env python3
"""Independently verify a KnotLab ZIP or an untouched extracted release.

    python scripts/verify-archive.py /path/to/KnotLab-Iteration-10.zip
    python scripts/verify-archive.py --root /path/to/extracted/KnotLab-Iteration-10

Verification never extracts or executes archive contents. It refuses unsafe
paths, symlinks, special files, duplicate paths, missing files and extra files,
and checks every payload byte count and SHA-256 against archive-manifest.json.
Directory verification is intended before npm ci creates dependency caches.
Use --expected-sha256 to compare the ZIP to a separately supplied release hash;
the embedded manifest by itself establishes internal integrity, not authorship.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import zipfile
from datetime import datetime, timezone
from pathlib import Path


MANIFEST_NAME = "archive-manifest.json"
MANIFEST_LIMIT = 32 * 1024 * 1024


def safe_parts(name: str, *, directory: bool = False) -> tuple[str, ...]:
    if not isinstance(name, str) or not name or "\\" in name or ":" in name or any(ord(c) < 32 for c in name):
        raise ValueError(f"Unsafe nonportable path: {name!r}")
    path = name[:-1] if directory and name.endswith("/") else name
    parts = tuple(path.split("/"))
    if any(part in {"", ".", ".."} for part in parts):
        raise ValueError(f"Unsafe path component: {name!r}")
    if any(part.endswith(".") or part.endswith(" ") for part in parts):
        raise ValueError(f"Unsafe platform-dependent path: {name!r}")
    if any(re.fullmatch(r"(?i:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?", part) for part in parts):
        raise ValueError(f"Reserved platform path: {name!r}")
    return parts


def read_manifest(body: bytes) -> tuple[dict, dict[str, dict]]:
    if len(body) > MANIFEST_LIMIT:
        raise ValueError("Manifest exceeds 32 MiB verification limit.")
    value = json.loads(body)
    if not isinstance(value, dict) or not isinstance(value.get("files"), list):
        raise ValueError("Manifest must contain a files array.")
    root = safe_parts(value.get("archiveRoot", ""))
    if len(root) != 1:
        raise ValueError("archiveRoot must be a single safe directory name.")
    records: dict[str, dict] = {}
    portable: set[str] = set()
    for record in value["files"]:
        if not isinstance(record, dict):
            raise ValueError("Every manifest record must be an object.")
        name = record.get("path")
        safe_parts(name)
        if name == MANIFEST_NAME or name in records or name.casefold() in portable:
            raise ValueError(f"Duplicate, colliding or self-referential manifest path: {name!r}")
        if type(record.get("bytes")) is not int or record["bytes"] < 0:
            raise ValueError(f"Invalid byte count for {name!r}")
        if not isinstance(record.get("sha256"), str) or not re.fullmatch(r"[0-9a-f]{64}", record["sha256"]):
            raise ValueError(f"Invalid SHA-256 for {name!r}")
        records[name] = record
        portable.add(name.casefold())
    return value, records


def stream_digest(stream) -> tuple[int, str]:
    digest = hashlib.sha256()
    count = 0
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        count += len(block)
        digest.update(block)
    return count, digest.hexdigest()


def check_members(actual: set[str], records: dict[str, dict], failures: list[dict]) -> None:
    expected = set(records) | {MANIFEST_NAME}
    for name in sorted(expected - actual):
        failures.append({"path": name, "reason": "missing payload file"})
    for name in sorted(actual - expected):
        failures.append({"path": name, "reason": "extra payload file absent from manifest"})
    for name in actual:
        parts = name.split("/")
        for length in range(1, len(parts)):
            ancestor = "/".join(parts[:length])
            if ancestor in actual:
                failures.append({"path": name, "reason": f"file is also an ancestor directory: {ancestor}"})


def compare_record(name: str, actual: tuple[int, str], record: dict, failures: list[dict]) -> None:
    count, digest = actual
    if count != record["bytes"] or digest != record["sha256"]:
        failures.append({"path": name, "reason": "payload bytes or SHA-256 differ from manifest",
                         "expectedBytes": record["bytes"], "actualBytes": count,
                         "expectedSha256": record["sha256"], "actualSha256": digest})


def verify_zip(path: Path, expected_hash: str | None) -> dict:
    failures: list[dict] = []
    with path.open("rb") as source:
        size, archive_hash = stream_digest(source)
    if expected_hash and archive_hash != expected_hash.lower():
        failures.append({"path": path.name, "reason": "ZIP SHA-256 differs from separately supplied release hash"})
    checked = 0
    checked_bytes = 0
    with zipfile.ZipFile(path) as archive:
        files: dict[str, zipfile.ZipInfo] = {}
        all_paths: set[str] = set()
        portable: set[str] = set()
        roots: set[str] = set()
        for info in archive.infolist():
            if info.orig_filename != info.filename:
                raise ValueError(f"ZIP path contains a truncated NUL: {info.orig_filename!r}")
            parts = safe_parts(info.filename, directory=info.is_dir())
            normalized = "/".join(parts)
            if normalized in all_paths or normalized.casefold() in portable:
                raise ValueError(f"Duplicate or platform-colliding ZIP path: {info.filename!r}")
            all_paths.add(normalized)
            portable.add(normalized.casefold())
            roots.add(parts[0])
            mode = info.external_attr >> 16
            kind = stat.S_IFMT(mode)
            if kind == stat.S_IFLNK:
                raise ValueError(f"Refusing ZIP symlink: {info.filename}")
            if kind not in {0, stat.S_IFREG, stat.S_IFDIR}:
                raise ValueError(f"Refusing ZIP special file: {info.filename}")
            if (kind == stat.S_IFDIR) != info.is_dir() and kind != 0:
                raise ValueError(f"Inconsistent ZIP directory metadata: {info.filename}")
            if info.flag_bits & 1:
                raise ValueError(f"Encrypted ZIP member is unsupported: {info.filename}")
            if not info.is_dir():
                if len(parts) < 2:
                    raise ValueError(f"Payload lies outside a release root: {info.filename}")
                files[normalized] = info
        if len(roots) != 1:
            raise ValueError("ZIP must contain exactly one top-level release directory.")
        archive_root = next(iter(roots))
        manifest_path = f"{archive_root}/{MANIFEST_NAME}"
        if manifest_path not in files:
            raise ValueError("ZIP has no root archive-manifest.json.")
        if files[manifest_path].file_size > MANIFEST_LIMIT:
            raise ValueError("Manifest exceeds 32 MiB verification limit.")
        manifest, records = read_manifest(archive.read(files[manifest_path]))
        if manifest["archiveRoot"] != archive_root:
            raise ValueError("ZIP root differs from manifest archiveRoot.")
        relative = {name[len(archive_root) + 1:]: info for name, info in files.items()}
        check_members(set(relative), records, failures)
        for name in sorted(set(relative) & set(records)):
            with archive.open(relative[name]) as source:
                actual = stream_digest(source)
            compare_record(name, actual, records[name], failures)
            checked += 1
            checked_bytes += actual[0]
    return {"mode": "zip", "archive": path.name, "archiveBytes": size, "archiveSha256": archive_hash,
            "externalHashChecked": expected_hash is not None, "archiveRoot": archive_root,
            "manifestRecords": len(records), "checkedFiles": checked, "checkedBytes": checked_bytes,
            "failures": failures}


def verify_directory(root: Path) -> dict:
    if root.is_symlink() or not root.is_dir():
        raise ValueError("Extracted release root must be a real directory, not a symlink.")
    root = root.resolve()
    paths: dict[str, Path] = {}
    portable: set[str] = set()
    for current, directories, names in os.walk(root, followlinks=False):
        for name in sorted(directories + names):
            path = Path(current) / name
            relative = path.relative_to(root).as_posix()
            safe_parts(relative)
            if path.is_symlink():
                raise ValueError(f"Refusing extracted symlink: {relative}")
            if relative.casefold() in portable:
                raise ValueError(f"Platform-colliding extracted path: {relative}")
            portable.add(relative.casefold())
            if path.is_dir():
                continue
            if not path.is_file():
                raise ValueError(f"Refusing extracted special file: {relative}")
            paths[relative] = path
    if MANIFEST_NAME not in paths:
        raise ValueError("Extracted root has no archive-manifest.json.")
    if paths[MANIFEST_NAME].stat().st_size > MANIFEST_LIMIT:
        raise ValueError("Manifest exceeds 32 MiB verification limit.")
    manifest, records = read_manifest(paths[MANIFEST_NAME].read_bytes())
    failures: list[dict] = []
    check_members(set(paths), records, failures)
    checked = 0
    checked_bytes = 0
    for name in sorted(set(paths) & set(records)):
        with paths[name].open("rb") as source:
            actual = stream_digest(source)
        compare_record(name, actual, records[name], failures)
        checked += 1
        checked_bytes += actual[0]
    return {"mode": "directory", "directory": root.name, "archiveRoot": manifest["archiveRoot"],
            "manifestRecords": len(records), "checkedFiles": checked, "checkedBytes": checked_bytes,
            "failures": failures}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, nargs="?", help="ZIP to verify without extraction.")
    parser.add_argument("--root", type=Path, help="Untouched extracted release to verify instead of a ZIP.")
    parser.add_argument("--expected-sha256", help="Separately supplied trusted ZIP hash.")
    args = parser.parse_args()
    if args.archive and args.root:
        parser.error("Choose a ZIP or --root, not both.")
    if args.expected_sha256 and (not args.archive or not re.fullmatch(r"[0-9a-fA-F]{64}", args.expected_sha256)):
        parser.error("--expected-sha256 requires a ZIP and 64 hexadecimal digits.")
    try:
        result = verify_zip(args.archive, args.expected_sha256) if args.archive else verify_directory(
            args.root or Path(__file__).resolve().parent.parent)
    except (OSError, ValueError, KeyError, TypeError, zipfile.BadZipFile, RuntimeError) as error:
        result = {"failures": [{"reason": str(error)}]}
    result["checkedAt"] = datetime.now(timezone.utc).isoformat()
    result["passed"] = not result["failures"]
    print(json.dumps(result, ensure_ascii=False, indent=2))
    raise SystemExit(0 if result["passed"] else 1)


if __name__ == "__main__":
    main()
