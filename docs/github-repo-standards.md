# GitHub Repository Standards & Metadata Audit — `words-coach-app`

> **Scope:** Primary-source research on GitHub repository metadata, settings, and presentation standards, paired with a live audit of [`newdisease/words-coach-app`](https://github.com/newdisease/words-coach-app) and a concrete improvement proposal.
>
> **Sources:** Official GitHub Docs (`docs.github.com`), GitHub REST API Reference, GitHub Linguist docs, and GitHub Open Source Guides (`opensource.guide`).

---

## 1. Primary-Source GitHub Standards & Limits

### 1.1 Repository Description
- **Character limit:** Maximum **350 characters** ([GitHub REST API — Update a repository](https://docs.github.com/en/rest/repos/repos#update-a-repository); [Managing repository settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings)).
- **Formatting:** Plain text only (Markdown is not rendered). GitHub emoji shortcodes (e.g., `:book:`) are parsed; raw Unicode emoji above `U+FFFF` can be stripped in some inputs, so plain text or shortcodes are safer.
- **Visibility:** Shown in the repository **About** sidebar, GitHub search results, profile/pinned repository cards, and Open Graph `og:description` social previews. Also checked by `Insights → Community standards` ([About community profiles for public repositories](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/about-community-profiles-for-public-repositories)).

### 1.2 Repository Topics (Tags)
- **Format rules:** Lowercase letters (`a–z`), numbers (`0–9`), and hyphens (`-`) only; **≤ 50 characters** per topic; **maximum 20 topics** per repository ([Classifying your repository with topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics)).
- **API management:** `PUT /repos/{owner}/{repo}/topics` with `{"names": [...]}` replaces all topics ([Replace all repository topics](https://docs.github.com/en/rest/repos/repos#replace-all-repository-topics)).
- **Discovery:** Powers `topic:<name>` search, `/topics/<name>` pages, and GitHub Explore. Focused sets of 5–10 canonical topics avoid tag clutter.

### 1.3 Website / Homepage URL
- Configured via **About (`⚙️`) → Website** or `PATCH /repos/{owner}/{repo}` (`homepage` field) ([Update a repository](https://docs.github.com/en/rest/repos/repos#update-a-repository)).
- Should point to a live deployment when available, or remain empty if there is no active site (avoid linking back to the GitHub repo URL or dead links).

### 1.4 Repository Settings & Features
- **Feature toggles (`Settings → General → Features` & `PATCH /repos/{owner}/{repo}`):**
  - `has_wiki` (default `true`): [Disabling wikis](https://docs.github.com/en/communities/documenting-your-project-with-wikis/disabling-wikis). Disable when unused to remove empty tab clutter.
  - `has_projects` (default `true`): [Disabling project boards](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/disabling-project-boards-in-a-repository). Disable when unused.
  - `has_issues` (default `true`): [Disabling issues](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/disabling-issues). Keep enabled if accepting bug reports/feedback.
  - `has_discussions` (default `false`): [Enabling or disabling Discussions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/enabling-or-disabling-github-discussions-for-a-repository). Keep off for small personal repos.
  - **Preserve this repository** (UI only, default `true` for public repos): Opts into the GitHub Archive Program ([About archiving content and data on GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/archiving-a-github-repository/about-archiving-content-and-data-on-github)).
- **About sidebar visibility ("Include in the home page", UI-only):**
  - Independent checkboxes for **Releases**, **Packages**, and **Deployments**. Uncheck unused sections to avoid empty `"No packages published"` placeholders.
- **Pull request / merge hygiene (`PATCH /repos/{owner}/{repo}`):**
  - `delete_branch_on_merge` (default `false`): Automatically deletes head branches after merging PRs ([Managing the automatic deletion of branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches)).
  - Merge methods (`allow_merge_commit`, `allow_squash_merge`, `allow_rebase_merge`): [About merge methods on GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github).
- **Social Preview Image (UI-only):**
  - Minimum `640 × 320 px`; recommended **`1280 × 640 px`** (2:1 aspect ratio), PNG/JPG/GIF, **< 1 MB** ([Customizing your repository's social media preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview)).
- **Default branch (`master` vs `main`):**
  - GitHub defaults new repos to `main` since Oct 2020 and supports renaming with automatic web URL redirects ([Managing the default branch name](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/managing-the-default-branch-name-for-your-repositories); [Renaming a branch](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-branches-in-your-repository/renaming-a-branch)).
- **Template & Archiving:**
  - `is_template` (default `false`): Only for reusable starter kits ([Creating a template repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository)).
  - `archived` (default `false`): Makes the repo read-only, locks settings, pauses Dependabot, while still allowing stars/forks/clones ([Archiving repositories](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/archiving-a-github-repository/archiving-repositories)). Only archive after all polish is complete and only if no further updates are planned.

### 1.5 Community Health & Licensing
- Public repos without a `LICENSE` file default to **exclusive copyright** — others legally cannot copy, modify, or reuse the code ([Licensing a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository); [Open Source Guides — Starting a Project](https://opensource.guide/starting-a-project/)).
- For a personal showcase repo, **Description**, **README.md**, and **LICENSE** (e.g., MIT) are high-value; heavy contributor boilerplate (`CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, issue/PR templates) is optional overhead unless actively soliciting external PRs.

### 1.6 Languages & `.gitattributes` (Linguist)
- GitHub Linguist computes the language bar from the default branch and excludes data/prose and standard vendored paths by default ([About repository languages](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-repository-languages); [Linguist overrides](https://github.com/github-linguist/linguist/blob/main/docs/overrides.md)). `.gitattributes` is only needed if vendored/generated assets distort the bar.

---

## 2. Current State Audit (`newdisease/words-coach-app`)

Observed via `gh api repos/newdisease/words-coach-app`, `/community/profile`, `/languages`, `/releases`, and local git history:

| Field / Setting | Current Value | Notes |
| :--- | :--- | :--- |
| **Description** | `"Add and learn English words easily"` (34 chars) | Generic; omits Ukrainian, tech stack, and handcrafted origin story |
| **Homepage** | `https://words-coach-app.fly.dev/` | Active Fly.io deployment; matches `README.md` |
| **Topics** | `["django-rest-framework", "react"]` (2) | Under-tagged; missing domain & core stack topics |
| **Issues** | `has_issues: true` | Matches `README.md` ("Reporting Issues" section) |
| **Wikis** | `has_wiki: true` | Unused tab clutter |
| **Projects** | `has_projects: true` | Unused tab clutter |
| **Discussions** | `has_discussions: false` | Clean |
| **Releases** | 5 published (`v1.0.0`–`v1.1.3`) | Active; keep visible in About sidebar |
| **Default branch** | `master` | `.github/workflows/deploy.yml` triggers on tags (`*`) and `workflow_dispatch`, not branch name |
| **Auto-delete head branches** | `delete_branch_on_merge: false` | Safe hygiene improvement to enable |
| **Archived / Template** | `archived: false`, `is_template: false` | Recently updated Sep 2026 (`v1.1.0`–`v1.1.3` Fly.io migration + fixes) |
| **License** | `null` (no `LICENSE` file) | Community health score is 28% |
| **Security & Analysis** | `secret_scanning`, `secret_scanning_push_protection`, `dependabot_security_updates` all `disabled` | Secret scanning + push protection are free for public repos; Dependabot on 2022 stack (Django 4.1 / CRA 5) has noise tradeoffs |
| **Languages bar** | JS 57.2%, Python 25.9%, SCSS 13.4%, Shell 1.7%, Dockerfile 1.1%, HTML 0.7% | Clean and accurate; no `.gitattributes` needed |
| **Git timeline nuance** | Core app built **Jul–Oct 2022** (`v1.0.0`–`v1.0.1`); Fly.io migration, Google login fix, and animated background added **Sep 2026** (`v1.1.0`–`v1.1.3`) | Important when wording the "100% handcrafted / pre-AI" claim accurately |

---

## 3. Proposed Updates (Draft for `/panel` Review)

1. **Description (choose one, well under 350 chars):**
   - **Option A (concise & authentic):** `English–Ukrainian vocabulary trainer built with React & Django. My first web app — handcrafted in 2022 before AI coding agents.` (127 chars)
   - **Option B (explicitly 100% handcrafted):** `English–Ukrainian vocabulary app (React + Django). My first web app — 100% handcrafted before the AI agent era.` (111 chars)
2. **Homepage:** Keep `https://words-coach-app.fly.dev/`.
3. **Topics (8 canonical tags):**
   `react`, `django`, `django-rest-framework`, `postgresql`, `language-learning`, `vocabulary`, `english`, `ukrainian`
4. **Repository Settings (`PATCH /repos/newdisease/words-coach-app`):**
   - `has_wiki: false`
   - `has_projects: false`
   - `has_issues: true` (keep)
   - `delete_branch_on_merge: true`
   - Keep `archived: false`, `is_template: false`, `has_discussions: false`
5. **UI-Only Settings:**
   - **About sidebar → Include in the home page:** Keep **Releases** checked; uncheck **Packages** and **Deployments** (if unused).
   - **Social Preview:** Upload a clean `1280 × 640 px` PNG/JPG card showcasing the app UI.
   - **Security (`Settings → Code security`):** Enable **Secret scanning** and **Push protection**; leave **Dependabot security updates** off (or evaluate) unless actively upgrading the 2022 dependencies.
   - **Default branch:** Optional rename `master` → `main` (low risk since deploy workflow triggers on tags).
6. **Lightweight Repo Files (optional follow-up):**
   - Add an `MIT` `LICENSE` file so the public code has explicit reuse terms.
   - Add a brief 1–2 sentence origin note at the top of `README.md` echoing the "first app, handcrafted in 2022 before AI coding agents" story (and optionally note the 2026 Fly.io migration).
