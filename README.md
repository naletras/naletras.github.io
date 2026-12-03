# nikosaletras.com

Personal academic website of Nikos Aletras, built with Jekyll and served by GitHub Pages from the `master` branch.
Pushing to `master` publishes the site within a minute or two.

## Where things live

| What | File |
|---|---|
| About (homepage) bio | `_pages/about.md` |
| Homepage research themes | `_data/research.yml` |
| Homepage news (optional) | `_data/news.yml` |
| Publications | `_data/publications.yml` |
| Team (members, alumni, photos) | `_data/team.yml` |
| Talks | `_data/talks.yml` |
| Press | `_data/press.yml` |
| Teaching | `_pages/teaching.md` |
| Join the group | `_pages/join.md` |
| Top navigation | `_data/navigation.yml` |
| Name, title, sidebar links, CV link | `author:` section of `_config.yml` |
| PDFs and other downloads | `files/` |
| Images (photos, favicons, link-preview card) | `images/` |

## Adding a publication

Open `_data/publications.yml` (on GitHub: open the file, press the pencil icon) and paste a new block at the top, below the comment header:

```yaml
- title: "Paper title"
  authors: "A. Author, B. Author and N. Aletras"
  year: 2027
  venue: "ACL"
  type: conference
  pdf: "https://aclanthology.org/2027.acl-long.1.pdf"
```

* `type` is one of `journal`, `conference`, `workshop`, `preprint`, `thesis`. It controls where the paper appears when the list is sorted by type.
* `N. Aletras` is shown in bold automatically.
* Optional extras:

```yaml
  award: "Best Paper Award"
  links:
    - label: "code"
      url: "https://github.com/..."
    - label: "data"
      url: "https://..."
```

Keep the two-space indentation, and put quotes around text that contains a colon (`:`).

## Adding a talk, press item, team member or news item

Each data file starts with a short comment showing a ready-to-copy block. Paste a new block at the top (newest first) and keep the indentation.

* **Talks** (`_data/talks.yml`): `title`, `event`, `month`, `year`; optional `slides` and `video` links.
* **Press** (`_data/press.yml`): `title`, `url`, `source`, `year`; `featured: true` plus `outlet: "BBC"` also shows it at the top.
* **Team** (`_data/team.yml`): add current members under `research_staff` or `phd_students`. When someone leaves, move them to `alumni` with their `role` and where they went `next`.
* **News** (`_data/news.yml`): replace the `[]` with items. The News section appears on the homepage only when there is at least one item.

## Adding the CV

Upload the PDF to `files/` (e.g. `files/nikos_cv.pdf`) and set `cv: "/files/nikos_cv.pdf"` under `author:` in `_config.yml`.
A "CV (PDF)" link then appears in the sidebar.

## Previewing locally (optional)

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## Credits

The layout is based on [AcademicPages](https://github.com/academicpages/academicpages.github.io), a fork of the
[Minimal Mistakes](https://mademistakes.com/work/minimal-mistakes-jekyll-theme/) theme by Michael Rose (MIT licence, see `LICENSE`).
