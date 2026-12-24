# RIF

Give a project a home page with navigation, setup instructions and a code
example. The menu wraps, columns stack in narrow spaces and keyboard users
can skip straight to the content. The whole page runs from two local files.

[Preview the starter](https://rif-v2.brettalton-web-tools-review.pages.dev/starter/) ·
[Get both files](https://rif-v2.brettalton-web-tools-review.pages.dev/#start) ·
[Copy a layout](https://rif-v2.brettalton-web-tools-review.pages.dev/#layouts)

## Start a site

Save [index.html](starter/index.html) and [rif.css](starter/rif.css) in the
same folder, or clone the repository.

```sh
git clone https://github.com/brettalton/Rockets-in-Flight.git
cd Rockets-in-Flight/starter
ls -1
```

```text
index.html
rif.css
```

1. Open `index.html` in a browser. Edit its title, description, headings
   and example in a text editor. Refresh to see the changes.
2. Try changing `band layout columns` to `band layout right`. The example
   becomes a sidebar on wide screens and stays below Setup on a phone.
3. Set `--paper`, `--ink` and `--accent` in `rif.css` to match your project.
   Check the contrast and tab through the links.
4. Publish the contents of `starter/` on a static host.

No package installation, server, JavaScript or build step is required.
The illustration, layout gallery and copy controls live outside `starter/`.

## Add a sidebar to an existing site

Place `rif.css` beside the page and link it once in the document head.

```html
<link rel="stylesheet" href="rif.css">
```

Paste this block wherever the guide should appear. The `rif` wrapper
keeps these styles local to the guide. The surrounding page keeps its
own type and layout.

```html
<div class="rif">
    <div class="wrap frame">
        <div class="layout right">
            <article class="stack">
                <h2>Getting started</h2>
                <p>Open the project directory and read the setup guide.</p>
            </article>
            <aside>
                <a href="https://git-scm.com/doc">Git documentation</a>
            </aside>
        </div>
    </div>
</div>
```

The `frame` supplies the available width. Below 42rem the sections
stack in reading order, even in a narrow panel on a wide screen.
Browsers without container queries use the stacked layout.

| Classes | When to use them |
| --- | --- |
| `layout` | One article or guide |
| `layout columns` | Two equally important examples |
| `layout left` | Contents beside a guide |
| `layout right` | A guide beside related links |

Use `wrap` for gutters and a maximum width, `row` for wrapping navigation,
`stack` for vertical spacing and `band` for a section with a top rule.

## Test the checkout

From the repository root, use Node.js 20 or later, npm and an installed
Google Chrome. Playwright Core is the only development dependency.

```sh
npm ci --ignore-scripts
npm test
```

Tests open local files, run the starter with scripts disabled and check
the layouts and clipboard fallback.

## Licence

[GNU GPLv3](COPYING). The demo uses an AI-generated rocket illustration.
The starter uses only HTML and CSS.
