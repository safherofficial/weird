"""Reject known private editorial paths in a checked-out public release."""
import re
import subprocess

PRIVATE = re.compile(
    r"(?i)(?:^|/)(?:\.ct-cache|\.ct-research-log|_review-artwork|drafts?|private-drafts)(?:/|$)"
)

def public_path(path):
    if path == "ct/review/evidence-packs.json":
        return True  # Explicitly public source records for Source Watch, not drafts.
    return not PRIVATE.search(path) and not path.startswith("ct/review/")

if __name__ == "__main__":
    tracked = subprocess.check_output(["git", "ls-files", "-z"]).decode("utf-8").split("\0")
    if any(not public_path(path) for path in tracked if path):
        raise SystemExit("Private editorial path present; public release refused.")
    print("Public editorial boundary passed.")
