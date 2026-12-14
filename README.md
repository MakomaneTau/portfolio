# Makomane Tau’s portfolio

[Open the portfolio](https://makomanetau.github.io/portfolio/)

I keep my project write-ups in `docs/projects/`. MkDocs turns the Markdown files into static pages using the templates in `theme/`. The site uses plain CSS and JavaScript, including the interactive wireframe on the homepage.

## Local preview

With Python 3.12 and Node.js installed, run these commands from the repository root in an activated virtual environment.

```sh
python -m pip install -r requirements.txt
python -m mkdocs serve
```

Open the local URL printed by MkDocs. For a new project, add a Markdown file with a title, kind, stack and description, then add it to the Projects navigation in `mkdocs.yml`. The first two projects have custom cover illustrations in `theme/cover.html`.

## Before merging

```sh
python -m mkdocs build --strict
node --check docs/assets/portfolio.js
```

Check the homepage and case studies on desktop and mobile. Test the CV print layout and the reduced-motion setting. GitHub Actions builds pull requests and deploys the generated `site/` directory to GitHub Pages from `main`.
