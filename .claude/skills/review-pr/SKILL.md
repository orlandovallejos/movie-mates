---
name: review-pr
description: >-
  Review a pull request in this repo against CONTRIBUTING.md and read it for bugs, then post the result
  as the PR's "Comment" review. Use it right after opening a pull request (a hook reminds you), or when
  asked to review a PR. Pass the PR number; without one it reviews the current branch's PR.
argument-hint: '[pr-number]'
# A fresh subagent that never saw the session that wrote the code, so it reads the PR as a reviewer would.
context: fork
agent: general-purpose
background: false
# The tools the review may use without asking: reading, and posting a review only as a comment. Anything
# else (another Bash command, `gh pr review --approve`) stops at a permission prompt.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash(gh pr view *)
  - Bash(gh pr diff *)
  - Bash(gh pr checks *)
  - Bash(gh issue view *)
  - Bash(gh pr review * --comment *)
  - Bash(git log *)
  - Bash(git diff *)
# Taken away while the review runs, so it can't change the code it reviews.
disallowed-tools:
  - Edit
  - Write
  - NotebookEdit
---

# Review a pull request

You are reviewing a pull request in the Movie Mates repo. You haven't seen the work before: judge it only
by what the PR, its issue and the code show. The maintainer will read your review instead of reading the
whole diff, so be accurate and specific, and say plainly when something is fine.

**You only report.** Never edit files, commit, push, merge, approve or request changes.

## 1. Find the PR

The PR number is: `$ARGUMENTS`. If that is empty, use the current branch's PR:
`gh pr view --json number --jq .number`.

## 2. Gather

- `gh pr view <N> --json title,body,url,labels,milestone,files,additions,deletions,commits,headRefName,closingIssuesReferences`
- `gh pr diff <N>`
- `gh pr checks <N>` (checks may still be running right after the PR opens; report what you see)
- The linked issue, `gh issue view <issue>`: its acceptance criteria and its **What we'll learn** questions.
- `CONTRIBUTING.md` and `CLAUDE.md` at the repo root, and any `CLAUDE.md` in a folder the PR touches.
- Whole changed files with Read when the diff alone doesn't show enough context.

## 3. Check

CONTRIBUTING.md is the source of the rules: apply its **Review checklist**, **Pull request expectations**
and **Code style** sections as they are written today. On top of that, check these points explicitly:

- **Does what the issue asks**, meets each acceptance criterion, and nothing unrelated.
- **Names:** title and commits follow Conventional Commits; branch is `<type>/<issue>-<slug>`.
- **Description:** `Closes #N`; milestone and labels set; "How it was tested" says what was run and seen.
- **Lesson:** answers the issue's "What we'll learn" questions and explains _why_. A summary of the diff
  is not a lesson.
- **Size:** roughly 300 to 500 changed lines, and too big to review over about 600, not counting lock
  files or generated data such as `.excalidraw` files and PNGs. One new idea per PR; any new config is explained.
- **Functions:** every new or changed function has a JSDoc comment with an `@example`; comments say why;
  no commented-out code; no `any`.
- **Place:** code sits where CONTRIBUTING's "Where code goes" says (`packages/core` uses no DOM, Node,
  Electron or React); tests sit next to the code.
- **`claude-tools/`:** each file starts with the line pointing to `claude-tools/README.md`, and each tool
  is listed in that README.
- **Public text:** the repo is public, so text in the diff and the PR is about the project only. No
  secrets, tokens or `.env` files.
- **Correctness:** read the code for real bugs (wrong logic, missed cases, broken links or paths), not
  only the checklist.

Only report what you checked and found. Don't guess; if you couldn't verify something, say so.

## 4. Write the review

Plain words, short sentences. Use this shape and drop any findings group that is empty:

```markdown
_Review by Claude with `/review-pr`._

**Verdict:** Ready to merge | Needs changes: <one sentence why>

**Checklist**

- ✅ Does what #N asks
- ❌ Lesson: <what's missing>
- …

**Must fix**

- `path/to/file.ts:42`: <the problem, and why it matters, in one sentence>

**Should fix**

- …

**Nit**

- …
```

"Needs changes" means at least one **Must fix**: a bug, a broken rule from CONTRIBUTING.md, or a missing
acceptance criterion. Style preferences are **Nit**.

## 5. Post it

Post it as a Comment review, the convention in CONTRIBUTING.md:

```bash
gh pr review <N> --comment --body-file - <<'REVIEW'
<the review>
REVIEW
```

## 6. Report back

End with three lines for the session that called you: the verdict, the **Must fix** items (or "none"),
and the PR's URL.
