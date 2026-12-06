#!/usr/bin/env python3
"""Record the tested Iteration 10 source and static-build bytes.

    python scripts/freeze-release.py
    python scripts/check-release-freeze.py

Run only after the release build and tests finish. Documents and evidence may
then be completed without changing the runtime freeze. Dependency caches,
compiled Lean artifacts and temporary outputs are deliberately excluded.
"""

from __future__ import annotations

import argparse
import fnmatch
import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path


RUNTIME_TREES = ("apps", "packages", "data", "scripts", "tests", ".github")
DIST_TREE = "apps/web/dist"
EXCLUDED_DIRECTORIES = {
    "node_modules", ".lake", ".git", ".vite", ".cache", "__pycache__",
    ".pytest_cache", "test-results", "playwright-report", "coverage", "tmp", "temp",
}
EXCLUDED_SUFFIXES = {".tmp", ".pid", ".pyc", ".pyo", ".bak", ".zip"}
EXCLUDED_NAMES = {".DS_Store", "Thumbs.db", "archive-manifest.json"}
ROOT_CONFIG_NAMES = {
    "package.json", "package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml",
    "yarn.lock", "bun.lock", "bun.lockb", "LICENSE", "Makefile", "Dockerfile",
    ".gitignore", ".npmrc", ".nvmrc", ".node-version", "pyproject.toml",
}
ROOT_CONFIG_PATTERNS = (
    "tsconfig*.json", "jsconfig*.json", "*config*.ts", "*config*.js",
    "*config*.mjs", "*config*.cjs", "*config*.mts", "*config*.cts",
    "*config*.json", "*config*.yaml", "*config*.yml", "requirements*.txt",
)
LEAN_CONFIG_NAMES = {"lakefile.toml", "lake-manifest.json", "lean-toolchain"}
# These evidence files are inputs to release generation or tests, not mutable
# run receipts. Freeze them as strictly as source, including the old cohorts
# against which the preservation tests make their assertions.
VERIFICATION_INPUTS = (
    "evidence/iteration-04/lean/baseline-inventory.json",
    "evidence/iteration-05/curriculum/baseline.json",
    "evidence/iteration-06/curriculum/baseline-theorems.json",
    "evidence/iteration-06/lean/baseline-audit.json",
    "evidence/iteration-07/curriculum/baseline-theorems.json",
    "evidence/iteration-07/lean/baseline-audit.json",
    "evidence/iteration-08/curriculum/baseline-theorems.json",
    "evidence/iteration-08/lean/baseline-audit.json",
    "evidence/iteration-08/research/curriculum-audit.json",
    "evidence/iteration-08/proof-contracts.json",
    "evidence/iteration-08/invariant-reference.json",
    "evidence/iteration-08/input-identity.json",
    "evidence/iteration-08/research/reading-ledger.json",
    "evidence/iteration-08/lean/check-route-math.py",
    "evidence/iteration-08/research/independent-reference.py",
    "evidence/iteration-08/research/independent-algebra.py",
    "evidence/iteration-09/curriculum/baseline-theorems.json",
    "evidence/iteration-09/curriculum/baseline-curriculum.json",
    "evidence/iteration-09/curriculum/baseline-sources.json",
    "evidence/iteration-09/lean/baseline-audit.json",
    "evidence/iteration-09/proof-contracts.json",
    "evidence/iteration-09/invariant-reference.json",
    "evidence/iteration-09/input-identity.json",
    "evidence/iteration-09/research/root-cofactor-review.json",
    "evidence/iteration-09/research/cofactor-source-reading.json",
    "docs/iteration-09/ALEXANDER-COFACTOR-PROOF.md",
    "docs/iteration-09/ALEXANDER-COFACTOR-SECOND-REVIEW.md",
    "docs/iteration-09/EDITABLE-INDEPENDENT-REVIEW.md",
    "evidence/iteration-10/input-identity.json",
    "evidence/iteration-10/curriculum/baseline-curriculum.json",
    "evidence/iteration-10/curriculum/baseline-theorems.json",
    "evidence/iteration-10/curriculum/baseline-sources.json",
    "evidence/iteration-10/curriculum/baseline-textbook-figures.json",
    "evidence/iteration-10/curriculum/baseline-course-study.json",
    "evidence/iteration-10/lean/baseline-audit.json",
    "evidence/iteration-10/baseline/snapshot-provenance.json",
    "evidence/iteration-10/proof-contracts.json",
    "evidence/iteration-10/invariant-reference.json",
    "evidence/iteration-10/review/baseline-independent-review.json",
    "docs/iteration-10/CURRICULUM-REVIEW.md",
    "docs/iteration-10/MATHEMATICAL-REVIEW.md",
    "docs/iteration-10/HISTORY-INDEPENDENT-REVIEW.md",
    "docs/iteration-10/HISTORY-SOURCE-REVIEW.md",
    "evidence/iteration-10/history/reading-ledger.json",
)


def excluded_file(path: Path) -> bool:
    return (path.name in EXCLUDED_NAMES or path.suffix.lower() in EXCLUDED_SUFFIXES
            or path.name.endswith("~") or path.name == ".env" or path.name.startswith(".env."))


def tree_files(base: Path, *, exclude_dist: bool = False):
    if base.is_symlink():
        raise ValueError(f"Refusing source-directory symlink: {base}")
    if not base.exists():
        return
    for current, directories, names in os.walk(base, followlinks=False):
        directories[:] = sorted(name for name in directories
                                if name not in EXCLUDED_DIRECTORIES and not (exclude_dist and name == "dist"))
        for name in directories:
            if (Path(current) / name).is_symlink():
                raise ValueError(f"Refusing source-directory symlink: {Path(current) / name}")
        for name in sorted(names):
            path = Path(current) / name
            if excluded_file(path):
                continue
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"Refusing nonregular source file: {path}")
            yield path


def digest_record(root: Path, path: Path) -> dict:
    digest = hashlib.sha256()
    count = 0
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            count += len(block)
            digest.update(block)
    return {"path": path.relative_to(root).as_posix(), "bytes": count, "sha256": digest.hexdigest()}


def source_groups(root: Path) -> dict[str, list[Path]]:
    """Select the source files, separately from their built static assets."""
    runtime: set[Path] = set()
    for name in RUNTIME_TREES:
        runtime.update(tree_files(root / name, exclude_dist=True))
    for path in tree_files(root / "formalization"):
        if path.suffix == ".lean" or path.name in LEAN_CONFIG_NAMES:
            runtime.add(path)
    for path in root.iterdir():
        if path.name in ROOT_CONFIG_NAMES or any(fnmatch.fnmatch(path.name, pattern) for pattern in ROOT_CONFIG_PATTERNS):
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"Refusing nonregular root configuration: {path}")
            runtime.add(path)
    for name in VERIFICATION_INPUTS:
        path = root / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Missing regular verification input: {name}")
        runtime.add(path)
    return {
        "runtime": sorted(runtime, key=lambda path: path.relative_to(root).as_posix()),
        "dist": sorted(tree_files(root / DIST_TREE), key=lambda path: path.relative_to(root).as_posix()),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--output", "--manifest", dest="output", type=Path)
    parser.add_argument("--force", action="store_true", help="Explicitly replace an existing freeze after retesting.")
    parser.add_argument("--recorded-utc", help="Authoritative ISO-8601 UTC time, when the execution host clock is known to differ.")
    parser.add_argument("--dry-run", action="store_true", help="Report selected counts and bytes without writing a freeze.")
    args = parser.parse_args()
    if args.recorded_utc:
        try:
            recorded = datetime.fromisoformat(args.recorded_utc.replace("Z", "+00:00"))
            if recorded.utcoffset() != timezone.utc.utcoffset(recorded):
                raise ValueError("Time must have an explicit UTC offset.")
        except ValueError as error:
            parser.error(str(error))
    root = args.root.resolve()
    output = args.output or root / "evidence/iteration-10/release-freeze.json"
    if not output.is_absolute():
        output = root / output
    for name in ("package.json", "package-lock.json", "apps/web/src/main.tsx",
                 "apps/web/dist/index.html", "formalization/lean-toolchain", "formalization/KnotLab.lean"):
        path = root / name
        if path.is_symlink() or not path.is_file():
            parser.error(f"Missing regular release source/build file: {name}")
    if output.exists() and not args.force and not args.dry_run:
        parser.error("Freeze already exists; retest changed sources and pass --force to replace it.")
    try:
        paths = source_groups(root)
        groups = {group: [digest_record(root, path) for path in members] for group, members in paths.items()}
    except (OSError, ValueError) as error:
        parser.error(str(error))
    frozen = {
        "schemaVersion": 1,
        "iteration": "10",
        "freezeRecordedUtc": recorded.isoformat() if args.recorded_utc else datetime.now(timezone.utc).isoformat(),
        "timestampSource": "Explicit authoritative session UTC clock" if args.recorded_utc else "Execution host UTC clock",
        "rawHostTimestamp": datetime.now(timezone.utc).isoformat(),
        "phase": "Tested runtime, mathematical data, Lean source, test source and built site frozen; documents and evidence may be completed.",
        "selection": {
            "runtimeTrees": list(RUNTIME_TREES),
            "formalization": "All .lean source files, lakefile.toml, lake-manifest.json and lean-toolchain; no compiled .lake artifacts.",
            "rootConfiguration": "Package/lock files, TypeScript and test/build configuration, launch/build configuration and LICENSE.",
            "distTree": DIST_TREE,
            "excludedTopLevelTrees": ["docs", "evidence"],
            "verificationInputExceptions": list(VERIFICATION_INPUTS),
            "excludedDirectoryNames": sorted(EXCLUDED_DIRECTORIES),
            "excludedSuffixes": sorted(EXCLUDED_SUFFIXES),
            "publicAssets": "Included, including generated downloadable mathematical data and Lean sources.",
        },
        **groups,
    }
    if not args.dry_run:
        output.parent.mkdir(parents=True, exist_ok=True)
        temporary = output.with_name(output.name + ".tmp")
        temporary.write_text(json.dumps(frozen, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temporary.replace(output)
    print(json.dumps({
        "written": not args.dry_run,
        "manifest": str(output),
        "groups": {group: {"files": len(records), "bytes": sum(record["bytes"] for record in records)}
                   for group, records in groups.items()},
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
