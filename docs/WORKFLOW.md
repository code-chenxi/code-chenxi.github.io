# Collaboration Workflow

Adapted from `code-chenxi/agent-starter`'s workflow, scaled for this
blog repository. Updated 2026-12-24: `main` is protected and a
long-lived `dev` branch carries daily work.

## Branch Model

- `main` is the release branch. GitHub Pages deploys from `main` only,
  via GitHub Actions. **`main` is protected on GitHub**: changes must
  land through a PR, force-pushes are blocked, and the branch cannot
  be deleted. Never push directly to `main`.
- `dev` is the long-lived integration branch. **Daily task PRs target
  `dev`**, not `main`.
- At the end of a larger stage, merge `dev` into `main` through a
  release PR; that merge is what deploys to the live site. After a
  release, sync `dev` back up with `main` if they diverged.
- **Every task goes through an Issue and a PR** — features, fixes,
  documentation, and article batches alike.
- Task branches are short-lived: branch from `dev`, merge back into
  `dev` through a PR, then delete the task branch. The remote keeps
  `main` and `dev` as the only long-lived branches.

## Five Steps per Task

1. **Create an Issue**: English title. The body must be complete:
   background/goal, a checklist of what to do, and acceptance criteria.
   Fill in labels, assignee, and milestone — no empty fields.
2. **Create a branch**: Create a task branch from `dev` named
   `feat/<short-english>`, `fix/<short-english>`, `docs/<short-english>`,
   or `post/<short-english>` for article batches, for example
   `feat/static-blog`.
3. **Commit**: Use the fixed commit style below. Include the Issue
   number in the title so GitHub automatically links it.
4. **Open a PR**: Target `dev` for daily work. Only stage-release PRs
   target `main` (merging `dev` into `main`). Use the same title convention as the
   commit. The body must be complete: related Issue (`Closes #N`
   automatically closes the Issue), a summary list of changes,
   verification method and result, and a screenshot or preview link
   when there is one. No empty or one-line PR bodies.
5. **Merge and wrap up**: Merge into `dev` and delete the task branch,
   then confirm the Issue is closed and pull locally to synchronize.
   For a stage release, merge `dev` into `main` through a PR and then
   confirm the Pages deployment succeeded and the live site shows the
   change.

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

## Annotated-Image Specification (fixed 2026-12-25, synced from agent-starter)

Blog articles that mirror agent-starter learning documents follow the
same specification as `code-chenxi/agent-starter`'s `docs/WORKFLOW.md`:

### Screenshots and UI images: VS Code callout style

- Convert screenshots and UI images to the VS Code official
  annotation style instead of dropping in a raw screenshot: white
  margin around the image, blue letter circles (A / B / C …), a blue
  box around each key element, and a leader line from the circle to a
  short Chinese explanation.
- Every annotated image carries a **caption below the image**
  (Markdown alt text renders as the caption), e.g.
  `选择技能：空格选中 fastapi，回车确认`.
- Do **not** put numbered step text above the image
  (`1. 空格选中…`, `2. 安装目标选…`): the callouts plus the caption
  already say it, and repeated `1.` numbering renders wrong.
- Replace long explanatory paragraphs with an annotated image where
  the content is a screen, a flow, or a terminal state. If there is
  no source screenshot, generate the annotated image instead of
  writing a wall of text. Annotated images replace screenshots
  one-for-one; do not pile up extra images.

### Code annotation diagrams

- Box the exact code fragment with a dashed border (2.5px), a
  translucent fill of the same color, and bold text in that color.
  Box only the fragment itself — e.g. only `uv add`, not the
  following `"fastapi[standard]"`.
- The legend uses the same colors as the boxes, one same-color pill
  per fragment, with the full explanation next to it.
- The diagram card stands alone; the legend sits **outside and below**
  the card inside a collapsible fold-quote (e.g. titled
  「这些命令的作用」 or 「这段代码的作用」), never nested inside the
  card.
- Window-card style: three-color dots top-left, diagram name
  top-right, code left-aligned inside a centered box, JetBrains Mono,
  obvious high-contrast colors.

### Tables

- No redundant title line above a table: the header row already names
  the columns, so do not repeat them as a caption line
  (e.g. `终端信息 · 含义 · 下一步` above the same header row).

### Order of work

- The workbench (agent-starter) changes first and pushes `dev` for
  local preview; the blog syncs the same content afterwards.
