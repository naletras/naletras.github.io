# nikosaletras.com

Personal academic website of Nikos Aletras, built with Jekyll and served by GitHub Pages from the `master` branch.
Pushing to `master` publishes the site within a minute or two.

## Where things live

| What | File |
|---|---|
| About (homepage) | `_pages/about.md` |
| Publications | `_data/publications.yml` (the page itself is `_pages/publications.html`) |
| Team | `_pages/team.md` |
| Teaching | `_pages/teaching.md` |
| Talks | `_pages/talks.md` |
| Press | `_pages/press.md` |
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
