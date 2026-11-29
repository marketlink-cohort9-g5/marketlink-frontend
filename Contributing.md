# Contributing to MarketLink Frontend

Seven of us are working in one repository. These rules keep the work organised and stop us from overwriting each other.

## The golden rules

1. **Never push directly to `main`.** All changes go through a pull request (PR).
2. **Work on your own branch**, in your own area (see the ownership table in the README).
3. **Pull from `main` every morning** before you start.
4. **Keep changes small.** Small PRs are reviewed quickly and rarely cause conflicts.
5. **Tell the owner before you edit their files.**

## Daily routine

```bash
git checkout main
git pull origin main
git checkout your-branch
git merge main
```

Then work, commit, and push at the end of the day:

```bash
git add .
git commit -m "feat: add price comparison row"
git push origin your-branch
```

## Branch names

Use this format: `type/area-short-description`

| Type | Use for | Example |
| --- | --- | --- |
| `feature/` | New screens or components | `feature/discovery-comparison-view` |
| `fix/` | Bug fixes | `fix/cart-total-rounding` |
| `style/` | Visual or layout changes only | `style/navbar-mobile-spacing` |
| `docs/` | README or documentation | `docs/update-component-list` |

## Commit messages

Start with a short type, then say what changed in plain words.

- `feat: add product search page`
- `fix: correct stock label on comparison row`
- `style: make product card responsive`
- `docs: add order states to README`

## Starting a new task

1. Pick your story in Jira and move it to "In Progress".
2. Create your branch from the latest `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/your-area-short-description
   ```
3. Build it. Use mock data from `data/` until the backend endpoint is ready.
4. Test on desktop and on a phone-sized screen.

## Opening a pull request

1. Push your branch and open a PR into `main` on GitHub.
2. Use a clear title, for example: `Add comparison view for product search`.
3. In the description, say what you built, which Jira story it covers, and attach a screenshot.
4. Ask your assigned reviewer to review it (see the review rotation in the README).
5. After approval, the team lead merges it. Delete the branch once it is merged.

### PR checklist

Before you ask for a review, check that:

- [ ] It works on a phone-sized screen and on desktop
- [ ] It has loading, empty, and error states
- [ ] It matches the Figma design
- [ ] It uses the shared components instead of re-creating them
- [ ] There are no leftover `console.log` lines or commented-out code
- [ ] It does not change files that belong to another area (or you have told the owner)

## Reviewing someone's PR

- Check the code runs and matches the Figma design.
- Be kind and specific. Say what to change and why.
- Reply within a few hours so nobody is blocked.

## Naming conventions

| Thing | Style | Example |
| --- | --- | --- |
| Files and folders | lowercase with hyphens | `product-card.js`, `order-history.html` |
| JavaScript variables and functions | camelCase | `getWholesalerPrices()` |
| Constants | UPPER_SNAKE_CASE | `API_BASE_URL` |
| CSS / Tailwind | Tailwind utility classes; avoid custom CSS unless needed | |

## Shared code

- All backend calls go in `js/api.js`. Do not write `fetch` calls scattered across pages.
- Shared UI goes in `components/`. If you build something others will reuse, add it to the Shared components table in the README.
- Never hard-code secrets, tokens, or passwords in the repo.

## Adding changes when `main` already has files

Most of the time `main` already contains code, so never start by pushing to it. Follow these steps:

1. Get the latest `main`: `git checkout main` then `git pull origin main`.
2. Create your branch: `git checkout -b feature/your-area-short-description`.
3. Make your changes, then `git add`, `git commit`, and `git push origin your-branch`.
4. Open a pull request into `main` on GitHub. The team lead merges it after review.

You do **not** need to merge anything into `main` yourself before pushing your branch. Pushing a branch is always safe. Merging into `main` happens through the pull request.

### If your push is rejected

If Git says the remote has changes you don't have (for example "fetch first" or "non-fast-forward"), update your branch and push again:

```bash
git pull origin main
# fix any conflicts, then:
git add .
git commit -m "chore: merge latest main"
git push origin your-branch
```

If Git says `main` is protected, that is expected. Push your branch and use a pull request instead. Never use `git push --force` on a shared branch.

### If a README or other file already exists

Do not overwrite a file that your teammates have already edited. Open the existing file, combine the content by hand, and keep everyone's changes. Only one person should update shared files such as the README, and they should tell the team first.

## Merge conflicts

Conflicts happen. Do not panic and do not delete other people's work.

1. Pull the latest `main` into your branch: `git merge main`.
2. Open the conflicted files and look for `<<<<<<<`, `=======`, and `>>>>>>>`.
3. Keep both sets of changes where possible. If you are unsure, ask the other person.
4. Test again, then commit the result.

If you get stuck, ask the team lead before forcing anything.

## Stand-ups and communication

- Daily stand-up: what you finished, what you are working on today, and what is blocking you.
- After stand-up, each person says which files they will touch today.
- Update Jira daily so the board matches reality.
- Ask for help early. Being blocked for a day costs the whole team.

## Definition of done

A story is done when:

1. The feature works against the real API (or mock data if the endpoint is not ready).
2. It is responsive and tested on a phone.
3. The PR is reviewed and merged into `main`.
4. The Jira story is moved to Done with a screenshot or live preview link.