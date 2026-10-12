# Git: Version Control, Collaboration and Open Source

[Back to the general README](../README.md)

Concise notes on topics 01, 02 and 03, followed by the lab exercise carried out
in [`lab1/`](./lab1).

---

## 01 — Version Control

**What it is.** Version control is a project-management tool that records the
evolution of every file in a software project.

**Why it matters**
- **State tracking:** a historical record of changes in the filesystem.
- **Auditing:** shows *who* changed *what* and *why*.
- **Easy revert:** a previous project state can be restored after a mistake.

**Historical evolution**
- **Local (RCS):** single disk, one user at a time (locking), incremental
  *deltas*, no network.
- **Centralized (SVN):** one master server, checkout → edit → commit cycle,
  numbered revisions, but the server is a single point of failure.
- **Distributed (Git):** every clone holds the full history, so there is a
  redundant backup everywhere and work can continue offline; synchronization is
  asynchronous.

**Git key concepts**
- Created by Linus Torvalds in 2005 after the BitKeeper licence was revoked.
- Stores **snapshots** (pointers to unchanged files), not deltas.
- Fast: local branches (~41 bytes), offline commits.
- Reliable: append-only history; `reflog` keeps a trace of operations (local GC
  horizon of about 30 days).
- Integrity: everything is referenced by a **40-character SHA-1** hash; one
  changed byte breaks the reference, and identical content gives identical
  hashes.

**The three states of a file:** modified (working directory) → staged
(snapshot ready for commit) → committed (saved in history). File lifecycle:
untracked, unmodified, modified, staged.

**Configuration (`git config`):** three scopes — system (all users on the
machine), global (one user, all repositories), local (current repository).
Typical setup: `user.name`, `user.email`, `core.editor`;
`git config --list --show-origin` shows the effective values.

**Everyday commands**
- `git init` / `git clone` — create a repository.
- `git status`, `git add <file>` — inspect and stage changes.
- `git diff` (working tree vs. staging) and `git diff --staged` (staging vs.
  last commit).
- `git commit -m "..."` (with `-a` to skip staging) — create a snapshot.
- `git log --oneline --graph --all` (plus `-p` or `--stat`) — read history.
- `.gitignore` — exclude build outputs, logs, credentials, etc. using
  pattern-like rules, including negations (`!file`).

**Remotes and authentication**
- `git remote -v|add|show` manage remote repositories (e.g. GitHub).
- `git pull` downloads and integrates; `git fetch` downloads without touching
  the working state; `git push` publishes local commits.
- GitHub authentication is separate from `git config`: `gh auth login`, an SSH
  key, or a personal access token.

---

## 02 — Collaboration, Branching and Workflows

**The problem.** A single linear codebase with file locking, incomplete
features on the main line, serial delivery and central coordination slows a
team down and breaks builds.

**Branches**
- A branch is an independent line of development, i.e. a simple, cheap pointer
  (~41 bytes) that enables parallel work and experimentation.
- Characteristics: zero cost, isolation, disposable after merge, cheap enough
  to use one per small feature or fix.
- `HEAD` is the pointer to the branch currently checked out; switching branches
  updates the working directory.
- A branch with staged changes cannot be switched away from directly.

**Branch commands**
- `git branch <name>` / `git switch <name>` — create; `git branch -c` /
  `git switch -c` — create and switch.
- `git branch -a -v` — list branches with their last commit.
- `git branch -d <name>` — delete a merged branch; `-D` forces deletion.
- `git stash` — shelve working-directory changes; `stash list`, `stash show`,
  `stash pop` manage the temporary stack.
- `git merge <name>` — integrate, preferring fast-forward;
  `git merge --no-ff` forces a merge commit; `git merge --abort` cancels.

**Fast-forward vs. three-way merge**
- **Fast-forward:** the target branch has no new commits, so `HEAD` simply
  advances and history stays linear.
- **Three-way merge:** histories diverged, so Git compares both sides against
  their common ancestor and creates a dedicated merge commit.

**Workflows**
- **Gitflow** (Vincent Driessen, 2010): two permanent branches — `main`
  (production, tagged releases) and `develop` (integration) — plus temporary
  `feature/*`, `release/*` and `hotfix/*` branches. Predictable and clean, but
  heavy and prone to complex conflicts when branches live too long.
- **Trunk-Based Development:** everyone integrates into one trunk (`main`) very
  frequently, using very short-lived branches (1–2 days), feature flags, fast
  code reviews and a strong automated test/CI pipeline. Fast and
  conflict-light, but demands discipline and seniority.

**Best practices (workflow-independent)**
- Clear branch names (`feature/JIRA-123-login-page`).
- Small, frequent, single-purpose commits.
- Descriptive messages that explain *why*.
- Pull/merge requests for code review before integrating.

### Lab 1 — Full Exercise Statement

> Create a public repository on GitHub called **"SSS2026"**. Use the following
> features:
> - Commit
> - Branch
> - Push/pull
> - Merge
> - Invite a colleague to your repository
> - Generate and resolve a conflict on the `main` branch
>
> Reference — Collaboration:
> https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository

### What Was Done in This Folder

The lab was implemented in the public repository
**https://github.com/Aleixsegu/SSS2026**, and the resulting file is
[`lab1/file1.txt`](./lab1/file1.txt).

1. **Repository setup (commit).** The public `SSS2026` repository was created
   on GitHub with an initial commit containing `README.md` and `.gitignore`
   (`efbc0d6`). The first local commit added `file1.txt` with the line
   `This is an example.` (`8f6003e`).
2. **Branch.** A `feature/example` branch was created, a second line
   (`This is commited from the branch.`) was added to `file1.txt`, and the
   change was committed as `feat: created a branch and modified the file1`
   (`44367ba`).
3. **Push/pull and merge.** The branch was pushed to `origin` and a pull
   request (**PR #1**) was opened against `main` and merged on GitHub
   (`7bc9a1b`).
4. **Inviting a collaborator.** The repository was kept public and a colleague
   was invited as a collaborator from the GitHub repository settings, so the
   repository could be shared and pushed to by more than one account.
5. **Generating the conflict.** To force a divergence on the same line, `main`
   received the commit `modified the conflictive line` (`d075811`), which wrote
   `This line is conflictive`, while `feature/example` received
   `modified the file1 for do a conflict` (`a33703c`), which wrote
   `In this line will be a conflict` in the same position.
6. **Resolving the conflict.** Merging `feature/example` into `main` produced a
   content conflict in `file1.txt`. It was resolved manually by keeping both
   contributions in a single line:
   `This line is conflictive, because in In this line will be a conflict`.
   The resolution was recorded in merge commit `845c22d` and pushed to
   `origin/main`.

Final state: `main` contains the merged history, `file1.txt` holds the resolved
content, and the remote `origin/main` is up to date with the local branch.

---

## 03 — Open Source Software and Collaboration

**Evolution.** Collaboration moved from patch files sent through mailing lists
(high friction, hard project discovery) to centralized web platforms such as
GitHub and GitLab that host distributed Git repositories. Standardized
contribution paths and visual diffing lowered the barrier to entry worldwide.

**Discovery and accessibility**
- Repositories indexed and searchable by topic, language and popularity.
- Code browsing, syntax highlighting and `blame` directly in the browser.
- One-click **fork** and **clone** to start experimenting.
- A single URL acts as the project home for code, docs and discussion.

**Social coding.** Developer profiles with contribution graphs work as a live
technical portfolio; stars, watchers and forks signal project health; feeds let
people follow maintainers and trends.

**Issue tracking.** Structured bug reports and feature requests, labels,
milestones and `good first issue` tags, cross-references between issues,
commits and PRs (`#123`), and threaded discussions that preserve decisions.

**The pull-request model.** A PR is a formal request to merge changes from a
contributor's branch/fork into the main repository. Anyone can propose changes
without direct commit rights, and reviewers get one unified space for diffs,
line comments, automated test results and discussion.

**Standard contributor workflow**
1. **Fork** the upstream repository (a server-side copy under your account,
   with an `upstream` remote to stay in sync).
2. **Clone** your fork locally and create a dedicated branch
   (`git switch -c fix/...`).
3. Make **atomic commits** with descriptive messages, run tests locally, and
   **push** the branch to your fork.
4. Open a **pull request** and go through **code review**: inline feedback,
   suggested changes, and new pushes that update the PR automatically.
5. **CI/CD checks** run automatically (unit/integration/e2e tests, linting,
   security and dependency scans) and block merges that fail.
6. **Merge** using squash, rebase or a merge commit; the feature branch is
   cleaned up and linked issues close automatically.

**Governance, licences and documentation.** Licences (MIT, Apache 2.0, GPL),
a `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md` guidelines and clear maintainer
roles provide legal and structural clarity. Documentation lives with the code:
`README`, project wikis, generated sites (GitHub Pages) and inline Markdown
comments.

**Overall value.** Public PR history is verifiable proof of skills, open
collaboration accelerates innovation (Linux, React, Kubernetes), enterprises
build on open-source tools, and students get free access to professional-grade
code.
