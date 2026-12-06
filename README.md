# nikosaletras.com

Personal academic website of Nikos Aletras, built with Jekyll and served by GitHub Pages from the `master` branch.
Pushing to `master` publishes the site within a minute or two.

## Where things live

| What | File |
|---|---|
| About (homepage) bio | `_pages/about.md` |
| Homepage research themes, subthemes and their papers | `_data/research.yml` |
| Publications | `_data/publications.yml` |
| Team (members, alumni, photos) | `_data/team.yml` |
| Talks | `_data/talks.yml` |
| Press | `_data/press.yml` |
| Teaching | `_pages/teaching.md` |
| Join the lab | `_pages/join.md` |
| Paper writing guide (copy of the `Niko-Group/paper_writing_info` README) | `_pages/writing.md` |
| Top menu (order, icons, pastel colours) | `_data/navigation.yml` |
| Greek pages (bio, Teaching, Join, Writing) | `_pages/el/` |
| Greek menu, headings, buttons and labels | `_data/i18n.yml` |
| Name, title, contact and profile links | `author:` section of `_config.yml` |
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

## Adding a talk, press item or team member

Each data file starts with a short comment showing a ready-to-copy block. Paste a new block at the top (newest first) and keep the indentation.

* **Talks** (`_data/talks.yml`): `title`, `event`, `month`, `year`; optional `slides` and `video` links.
* **Press** (`_data/press.yml`): `title`, `url`, `source`, `year`; `featured: true` plus `outlet: "BBC"` also shows it at the top.
* **Team** (`_data/team.yml`): add current members under `research_staff` or `phd_students`. When someone leaves, move them to `alumni` with their `role` and where they went `next`.


## Sort by theme

On the Publications page, "theme" groups papers by the research themes in `_data/research.yml`, with a button for each subtheme. A paper appears under a theme when its exact title is listed under one of that theme's subthemes; papers listed nowhere appear under "Other". The "All papers" links on the front page open this view on one subtheme.

## Greek version

The site is in English at `/` and in Greek at `/el/`. The link beside the name (ΕΛ / EN) opens the same page in the other language.

* **Lists are shared.** Publications, talks, press and team come from the same data files, so a new paper or talk appears in both languages. Paper and talk titles stay in English.
* **Text pages exist twice.** When you change `_pages/about.md`, `_pages/teaching.md`, `_pages/join.md` or `_pages/writing.md`, make the same change in the file of the same name in `_pages/el/`.
* **Labels** (menu, headings, buttons, month names, "code"/"data" link names) are in `_data/i18n.yml`, English under `en:` and Greek under `el:`. Greek menu names are `title_el` in `_data/navigation.yml`.
* **Greek wording inside data files** is optional and sits next to the English: `title_el`, `summary_el`, `note_el` in `_data/research.yml`; `title_el`, `note_el`, `role_el`, `label_el` in `_data/team.yml`. Where it is missing, the English text is shown.
* A new page needs `lang: el` and a permalink starting with `/el/` in its Greek file.

## Design

* Layouts: `_layouts/` (`default`, `home` for the front page, `page` for text pages such as Teaching and Join).
* Header and menu: `_includes/header.html`. Each menu item's icon and pastel colour are set in `_data/navigation.yml`.
* Icons: `_includes/icon.html` (inline SVG line icons, e.g. `{% include icon.html name="pdf" %}`).
* Styles: `assets/css/main.css` (plain CSS, no build step). Colours are at the top under "Tokens".
* Font: Karla, self-hosted in `assets/fonts/` (SIL Open Font License). Karla has no Greek letters, so Greek text uses Sofia Sans from the same folder.
* Publications sort and search: `assets/js/publications.js`. Without JavaScript the list shows by year.
* Talks and Press year links that stay in view: `assets/js/jump.js`.
* Email: shown in words only, never as a link. The wording is `email_words` in the `author:` section of `_config.yml`; use `{% include email.html %}` in pages.
* Link-preview image (shown when the site is shared): `images/social-card.png`, 1200×630.

## Previewing locally (optional)

```bash
bundle install
bundle exec jekyll serve --config _config.yml,_config.dev.yml
```

Then open http://localhost:4000.

## Credits

The site started from [AcademicPages](https://github.com/academicpages/academicpages.github.io), a fork of the
[Minimal Mistakes](https://mademistakes.com/work/minimal-mistakes-jekyll-theme/) theme by Michael Rose (MIT licence, see `LICENSE`).
The current layout and styles were written for this site. Karla is by Jonny Pinhorn and the Karla Project Authors (SIL Open Font License, `assets/fonts/Karla-OFL.txt`). Sofia Sans is by the Sofia Sans Project Authors (SIL Open Font License, `assets/fonts/SofiaSans-OFL.txt`).
