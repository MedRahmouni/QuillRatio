"""Narrow approval boundary for the reviewed 1.0.0 website maintenance commit.

Re-evaluate the explicit parent and file pins before any later deployment.
The immutable original release verifier is run against its original commit.
"""
from pathlib import Path
import os
import subprocess
import sys
import tempfile

TAG = 'dc3ec7c3893c3f4fb97f4e0bbbcd58e3c2651fd7'
PUBLICATION = 'e7f1528127c11b77cf7e426d33d6b4dc633245ab'
README = '93bc5e6713b9f56b24164a7e42592f50612137d1'
ARCHIVE = '7d9755165f605b7be5aea96dc96fe6ad309472263604f07a0ef61a4356383f37'
RECORD = '9e9d12d5a192d5760053aa59963891192939e36889fbdd78334647a275cd0340'
REVIEWED = {
    'ar.html': 'fb14b2348bdbbf7c769eb963e68f0a0304e89dd304e5a77a8430baa4099813c1',
    'fr.html': '81b32ca9eddf0a9b13f0ff6d157f4f8be620542753c494427d2e0a2de46c4d86',
    'home.html': 'd1ac41f0c42f88537827c4a8bcca13c791ff7ad6b7c251fc282e19222bf6f5ee',
    'index.html': 'd1ac41f0c42f88537827c4a8bcca13c791ff7ad6b7c251fc282e19222bf6f5ee',
    'landing/build.js': '891e672f5960a2a1271176c0cc3bb23bf6ef5f88bae4a944e2f9150faf9eb8f3',
    'landing/copy.txt': '9a26441c132056adc6734d03941c635c428d8894693929627821a74fc547bbc5',
    '.github/workflows/pages.yml': '51eddd0f66e18ce2116d554e7578385b1d27e2c474debf4e8c34cdd98bb4af49',
}


def git(*args):
    return subprocess.check_output(['git', *args]).decode().strip()


def require(test, message):
    if not test:
        raise SystemExit(message)


def main():
    head = git('rev-parse', 'HEAD')
    require(os.environ['APPROVED_LIVE_COMMIT'] == head == os.environ['GITHUB_SHA'], 'Unapproved HEAD')
    require(os.environ['GITHUB_REF'] == 'refs/heads/main' and
            os.environ['GITHUB_REPOSITORY'] == 'MedRahmouni/QuillRatio' and
            os.environ['GITHUB_EVENT_NAME'] == 'workflow_dispatch', 'Manual main deployment only')
    require(git('rev-parse', 'refs/tags/v1.0.0^{commit}') == TAG, 'Release tag changed')
    require(os.environ['APPROVED_ARCHIVE'] == ARCHIVE and
            os.environ['APPROVED_RECORD'] == RECORD, 'Release approvals changed')
    for child, parent in [(PUBLICATION, TAG), (README, PUBLICATION), (head, README)]:
        require(git('show', '-s', '--format=%P', child) == parent, 'Unexpected history')
    require(not git('status', '--porcelain', '--untracked-files=all'), 'Unclean checkout')
    changed = git('diff', '--no-renames', '--name-only', README, head).splitlines()
    require(set(changed) == set(REVIEWED) | {'.github/check_pages.py'}, 'Unexpected paths')
    for file in changed:
        require(git('ls-tree', head, '--', file).startswith('100644 blob '), 'Unexpected type or mode')
    sys.path.insert(0, str(Path.cwd()))
    from live import check, digest
    for name, expected in REVIEWED.items():
        require(digest(Path(name)) == expected, 'Unreviewed bytes in ' + name)
    require(digest(Path('publication.json')) == RECORD, 'Publication changed')
    with tempfile.TemporaryDirectory() as tmp:
        original = Path(tmp) / 'original'
        git('worktree', 'add', '--quiet', '--detach', str(original), PUBLICATION)
        try:
            subprocess.run([sys.executable, '-B', 'live.py', '--check'], cwd=original, check=True)
        finally:
            git('worktree', 'remove', str(original))
    check(Path.cwd(), ARCHIVE, TAG)
    print('Original release and reviewed maintenance commit verified')


if __name__ == '__main__':
    main()
