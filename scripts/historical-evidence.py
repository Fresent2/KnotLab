"""Preserve inherited evidence while retaining real outputs from legacy tests.

Some historical tests deliberately write into their original iteration folder.
The release runner captures those new bytes under the current run, then restores
the exact inherited bytes. No original failure log or screenshot is discarded.
"""
from pathlib import Path
import hashlib
import shutil
import tempfile


class HistoricalEvidence:
    def __init__(self, root: Path, destination: Path):
        self.root, self.destination = root, destination
        self.temporary = tempfile.TemporaryDirectory(prefix='knotlab10-inherited-evidence-')
        self.backup = Path(self.temporary.name)
        self.paths = {}
        for iteration in range(1, 10):
            base = root / 'evidence' / f'iteration-{iteration:02d}'
            if not base.exists():
                continue
            for path in base.rglob('*'):
                if path.is_file() and not path.is_symlink():
                    relative = path.relative_to(root)
                    copy = self.backup / relative
                    copy.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(path, copy)
                    self.paths[relative] = hashlib.sha256(copy.read_bytes()).hexdigest()

    def restore(self):
        candidates = set(self.paths)
        for iteration in range(1, 10):
            base = self.root / 'evidence' / f'iteration-{iteration:02d}'
            if base.exists():
                candidates.update(p.relative_to(self.root) for p in base.rglob('*') if p.is_file())
        changed = []
        for relative in sorted(candidates):
            path = self.root / relative
            actual = hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None
            before = self.paths.get(relative)
            if actual == before:
                continue
            if path.is_file():
                target = self.destination / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(path, target)
                if hashlib.sha256(target.read_bytes()).hexdigest() != actual:
                    raise RuntimeError(f'Current-run evidence copy differs: {relative}')
            changed.append({'path': relative.as_posix(), 'inheritedSha256': before,
                            'currentRunSha256': actual, 'currentOutputSaved': actual is not None})
            if before is None:
                path.unlink(missing_ok=True)
            else:
                path.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(self.backup / relative, path)
        failures = []
        for relative, expected in self.paths.items():
            path = self.root / relative
            actual = hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None
            if actual != expected:
                failures.append({'path': relative.as_posix(), 'reason': 'inherited bytes not restored'})
        for iteration in range(1, 10):
            base = self.root / 'evidence' / f'iteration-{iteration:02d}'
            if base.exists():
                failures.extend({'path': path.relative_to(self.root).as_posix(), 'reason': 'new output remains in inherited evidence'}
                                for path in base.rglob('*') if path.is_file() and path.relative_to(self.root) not in self.paths)
        self.temporary.cleanup()
        return {'inheritedFiles': len(self.paths), 'changedOutputs': changed,
                'protectedIterations': [f'{iteration:02d}' for iteration in range(1, 10)],
                'currentOutputDirectory': str(self.destination),
                'restorationFailures': failures, 'originalBytesRestored': not failures}
