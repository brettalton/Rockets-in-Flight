# Rockets in Flight v2

A two-file starting point for a project website. Open the HTML file in a
browser, edit it and refresh. No build step, JavaScript, remote fonts or
framework required.

[Try the layouts](https://rif-v2.brettalton-web-tools-review.pages.dev/#layouts) ·
[Open the starter](https://rif-v2.brettalton-web-tools-review.pages.dev/starter/)

## Start a site

```sh
git clone -b rif-v2 https://github.com/brettalton/Rockets-in-Flight.git
cd Rockets-in-Flight/starter
ls -1
```

```text
index.html
rif.css
```

Keep those two files together. Edit the title, description, navigation
and sections in [index.html](starter/index.html). Change `--paper`,
`--ink`, `--accent`, `--measure` and spacing in [rif.css](starter/rif.css).
Check the text contrast after changing colours. Serve the contents of
`starter/` from a static host. The root page is a separate demonstration
with an illustration, four linked examples and optional copy buttons.

## Add a sidebar to an existing page

Link the stylesheet once. Put `rif` on a containing element to limit
the styles to that part of the page. Here the guide precedes its
related links in the document and on narrow screens.

```html
<link rel="stylesheet" href="rif.css">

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

`frame` establishes the available width. The layout stacks below 42rem
and in browsers without container queries. At wider sizes, choose a
class based on the space each child needs.

| Classes | Children |
| --- | --- |
| `layout` | One column |
| `layout columns` | Two equal columns |
| `layout left` | Narrow left sidebar, wide main area |
| `layout right` | Wide main area, narrow right sidebar |

Use `wrap` for gutters and a maximum width, `row` for wrapping navigation,
`stack` for vertical spacing and `band` for a section with a top rule.
Keep keyboard and reading order in the HTML. See the
[container query guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries)
for how the frame controls the breakpoint.

## Migration from 960.gs

The [2010 template](https://github.com/brettalton/Rockets-in-Flight/tree/2b02e103e0ec1ddeed3f5538907c145ffe5e4ca1)
used the [960 Grid System](https://960.gs/) with a reset, floated columns
and image-based controls. The [UPX branch](https://github.com/brettalton/Rockets-in-Flight/tree/upx)
contains a separate customised site. Neither needs to change to try v2.

Migrate one section at a time. Replace `container_16` with `wrap frame`,
wrap each pair of `grid_8` children in `layout columns` and remove empty
spacers and clearing elements. Replace sprite links with text links.
Once all sections have moved, remove the old grid and reset. Custom grid
fractions require their own CSS. Check the page with a keyboard, at phone
width and with JavaScript turned off.

## Test the checkout

Tests use Node.js 20 or later, npm and an installed Google Chrome. The
only development dependency is Playwright Core. From the repository root
run the following commands.

```sh
npm ci --ignore-scripts
npm test
```

The tests open local files, exercise all four layouts in narrow and wide
containers, check clipboard fallback and run the starter with scripts
disabled. The browser does not need a web server.

## Licence

Original design © 2010 Brett Alton. Distributed under [GPLv3](COPYING).
The demo uses a new AI-generated rocket illustration. No illustration is
needed for the starter.
