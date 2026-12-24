# Collaboration Workflow

Adapted from `code-chenxi/agent-starter`'s workflow, scaled down for this
small blog repository (no `dev` branch).

## Branch Model

- `main` is the only long-lived branch and the release branch. GitHub
  Pages deploys from `main` only, via GitHub Actions.
- **Every task goes through an Issue and a PR** — features, fixes,
  documentation, and article batches alike. Never push directly to
  `main` (the one-time repository bootstrap commit is the only
  exception); never force-push `main`.
- Task branches are short-lived: branch from `main`, merge back through
  a PR, then delete the task branch. The remote keeps `main` only.

## Five Steps per Task

1. **Create an Issue**: English title. The body must be complete:
   background/goal, a checklist of what to do, and acceptance criteria.
   Fill in labels, assignee, and milestone — no empty fields.
2. **Create a branch**: Create a task branch from `main` named
   `feat/<short-english>`, `fix/<short-english>`, `docs/<short-english>`,
   or `post/<short-english>` for article batches, for example
   `feat/static-blog`.
3. **Commit**: Use the fixed commit style below. Include the Issue
   number in the title so GitHub automatically links it.
4. **Open a PR**: Target `main`. Use the same title convention as the
   commit. The body must be complete: related Issue (`Closes #N`
   automatically closes the Issue), a summary list of changes,
   verification method and result, and a screenshot or preview link
   when there is one. No empty or one-line PR bodies.
5. **Merge and wrap up**: Merge into `main` and delete the task branch.
   After merging, confirm the Issue is closed, the Pages deployment
   succeeded, and the live site shows the change, then pull locally to
   synchronize.

## Commit Message Style (fixed 2026-12-23)

Every commit message is exactly three parts: a title line, a `-` change
list, and one `验证：` (verification) line with the real test result.
**Single-line commits are not allowed**, and the change list must
describe the real changes of that commit, not boilerplate.

```text
type(scope): English title (#Issue)

- First change, one line each
- Second change

验证：npm run build succeeded; homepage screenshot checked
```

- Title: conventional English, `type(scope): title (#Issue)`.
- Change list: one `-` line per change; say what changed, not how.
- `验证：` line: the actual verification run and its result (build,
  screenshot check, Pages deployment, curl check). **Never invent a
  result** — if no verification was run or the record was not kept,
  write `验证：未保留` instead of guessing.

## Roles

- The author writes articles as Markdown files under `posts/` and
  decides what ships.
- Muse writes code and files, runs the build, creates commits, pushes
  branches, and opens PRs.
- Keep keys and tokens out of the repository and out of chat; this
  static site needs no secrets at all.

## Category / Tag Convention

- **Categories are a fixed set** (7): Python基础、FastAPI开发、Agent进阶、RAG与评估、部署工程化、参考资料、学习路线. New posts pick one of these; adding a category needs a deliberate decision, not per-post invention.
- **Tags are free-form**: specific tech/topic words (e.g. Python, FastAPI, Agent, RAG). A tag must not duplicate a category name.
