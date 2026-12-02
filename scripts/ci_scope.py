"""Conservative PR-only CI selection; unknown paths or diff errors run everything."""
import os
import re
import subprocess


def select(paths):
    paths = list(paths)
    if not paths:
        return {"app": True, "social": True, "marketing": True}
    result = {"app": False, "social": False, "marketing": False}
    for path in paths:
        if path.startswith(("backend/", "frontend/")):
            # Keep both API and frontend checks for changes to either app.
            result["app"] = True
            if path.startswith("backend/"):
                result["marketing"] = True
        elif path.startswith("social-autopilot/"):
            result["social"] = True
            result["marketing"] = True
        elif path.startswith("integrations/marketing-preview/"):
            result["marketing"] = True
        else:
            # Includes workflows, shared scripts, deployment guards and docs.
            return {"app": True, "social": True, "marketing": True}
    return result


def scope(base, head="HEAD"):
    if not re.fullmatch(r"[0-9a-fA-F]{40}", base):
        return select([])
    try:
        diff = subprocess.run(
            ["git", "diff", "--name-only", "--no-renames", "-z", base, head, "--"],
            check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        ).stdout
        return select(p.decode("utf-8", "surrogateescape") for p in diff.split(b"\0") if p)
    except (OSError, subprocess.CalledProcessError):
        return select([])


if __name__ == "__main__":
    selected = scope(os.environ.get("BASE_SHA", ""))
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        for key, enabled in selected.items():
            output.write(f"{key}={str(enabled).lower()}\n")
    print("CI selection:", selected)
