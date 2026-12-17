# Development, release and recovery

Use Node 24, Python 3.12, the committed npm lockfile and pinned Pillow. See
the [setup commands](../README.md). Keep work on develop or a topic branch.
Run npm run check locally. GitHub Actions repeats it on develop, release/v*
and main pushes, and on pull requests into develop or main. Failed jobs
block their dependent jobs. PR jobs have read-only repository access.

## Branch-based Pages

The existing GitHub Pages site publishes from main at the repository root.
The editable Vite entry is web/index.html. Root index.html and published/
are release snapshots. The Jekyll configuration excludes project sources.
Do not switch to Actions artifact publishing without updating this workflow.

1. Fetch tags and branches. Confirm the last stable tag resolves to the
   current main release. Preserve that tag and record any exceptional base.
   The initial pre-release base was 4fc66b3.
2. Update package.json, its lockfile, visible version, change log and state
   on develop. Resolve validation failures. Push the tested commit to
   release/vX.Y.Z matching the package version. Never reuse a stable tag.
3. On a release push, the validate job uploads dist/ only after all checks
   pass. A separate contents-write job stages the artifact on that same
   release branch. It checks ancestry, version and tag availability, then
   commits only index.html and published/. It never pushes to main.
4. Fetch the bot commit and verify its diff and staged output. Promote only
   that staged head after successful validation. For a PR into main, CI also
   compares staged bytes with its build. Use a fast-forward for a clean
   release where permitted. Sync develop with the resulting stable commit.
5. GitHub's built-in Pages workflow publishes the main snapshot. The custom
   workflow independently repeats checks on main, verifies the snapshot,
   creates an immutable version tag and checks live HTML and bundle bytes.
   Tagging and staging are the only jobs with contents write access.
   Inspect both workflows and open the live preview, including mobile layout.

Pages starts independently on every main push. The release branch is the
pre-publication gate. Do not push source edits directly to main. No repository
ruleset is assumed. A direct manual push could bypass the staging process.
If a main check fails, stop further promotions and inspect the exact run.
Retry a transient verification failure on the same commit after diagnosing it.
Never change a released tag to hide a failed run.

## Rollback without rewriting history

1. Identify the last verified tag using the change log and deployment history.
   Fetch tags and compare the target tree against main. Preserve any unrelated
   fixes and the current release tag.
2. Branch from the latest stable branch. Revert the offending changes with
   git revert or restore only the affected files from the known-good tag.
   For a merge revert, verify the mainline parent first. Review the diff.
3. Assign a fresh patch version, update the lockfile, visible version, state
   and change log, and repeat local and release-branch validation. Stage the
   corrected snapshot and promote it through the same gate. Verify the live
   files, then sync develop. Never force-reset main or recycle a tag.
