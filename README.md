# RIF

Build a portfolio, a services page or a workshop schedule. Preview phone
widths, save a self-contained HTML page or take editable content into
WordPress. The generated page needs no build tools, framework or CDN.

[Build a page](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/) ·
[Try the components](https://responsive-starter.brettalton-web-tools-review.pages.dev/components/) ·
[WordPress setup](https://responsive-starter.brettalton-web-tools-review.pages.dev/wordpress/) ·
[Copy a layout](https://responsive-starter.brettalton-web-tools-review.pages.dev/#layouts)

## Prototype a page for a phone

1. Pick a template. Edit the name, headline, intro and contact address.
   Scroll down to add, edit or remove items. The categories become filters.
2. Pick an accent and replace or remove the sample illustration. Add an
   image description if it carries meaning. Use a web-ready JPEG, PNG or
   WebP up to 5 MB. Your chosen file is embedded as supplied, including
   any metadata. Remove private metadata before sharing.
3. Switch between 320, 390, 768 pixels and Fit. On a phone choose Preview
   and Edit. Wider previews scroll horizontally within their frame.
4. Select **Save HTML**. Open the resulting `index.html` offline or put it
   on a static host. Text and image edits stay in the current tab until
   you save. Reloading resets the builder. A contact link opens the
   visitor's email app.

To run the builder locally, serve the repository root over HTTP so the
browser can read the CSS, script and artwork. For example, with PHP installed
run the following commands and visit `http://127.0.0.1:8080/builder/`.

```sh
git clone --branch responsive-starter https://github.com/brettalton/Rockets-in-Flight.git
cd Rockets-in-Flight
php -S 127.0.0.1:8080
```

## Use WordPress

**In an existing theme**, choose **Copy WordPress blocks**. Open a blank
page, enter a title, switch to the code editor, paste and return to the
visual editor. The headings, paragraphs and email link are core blocks.
The theme controls typography, layout and colour. Add your image in the
Media Library. The HTML filters and scripts stay out of the post.

**For a new site**, copy [wordpress/rif](wordpress/rif) into
`wp-content/themes/rif`. Activate RIF under Appearance → Themes. From a
fresh local WordPress root with WP-CLI, the equivalent commands are

```sh
git clone --depth 1 --branch responsive-starter https://github.com/brettalton/Rockets-in-Flight.git ../rif-source &&
mkdir wp-content/themes/rif &&
cp -R ../rif-source/wordpress/rif/. wp-content/themes/rif/ &&
wp theme activate rif
```

Search Patterns for **RIF**. Insert Portfolio, Services or Event schedule,
edit the contact link and publish the page. Choose a homepage in
Settings → Reading. Change the header, navigation, footer or colours once
in the Site Editor. The theme includes article, archive, search, empty
results and 404 views. It requires no plugins.

## Reuse just the parts you need

Include `rif.css` once in the head. Wrap the relevant markup in an
element with `class="rif"`. Add `<script defer src="rif.js"></script>`
for interactive controls. The [examples](components/index.html) include
copyable HTML that matches the demos.

| Task | Starting point |
| --- | --- |
| Collapse navigation on phones | `data-menu` pairs a button and a navigation ID. Escape restores focus. |
| Filter a portfolio | `data-catalogue` derives buttons from the labels in your list. All items remain accessible without scripts. |
| Estimate a fee | `data-estimate="CAD"` combines hours and a rate using browser validation and currency formatting. No form data is sent. |
| Keep wide columns on phones | `scroll` confines horizontal scrolling to a labelled, focusable region. |
| Arrange cards or fields | `grid` fits as many columns as possible. Change `--tile` to set their minimum size. |

## Start a two-file project guide

Save [index.html](starter/index.html) and [rif.css](starter/rif.css) in the
same folder, or clone the repository.

```sh
git clone --branch responsive-starter https://github.com/brettalton/Rockets-in-Flight.git
cd Rockets-in-Flight/starter
ls -1
```

```text
index.html
rif.css
rif.js
```

1. Open `index.html` in a browser. Edit its title, description, headings
   and example in a text editor. Refresh to see the changes.
2. Try changing `band layout columns` to `band layout right`. The example
   becomes a sidebar on wide screens and stays below Setup on a phone.
3. Set `--paper`, `--ink` and `--accent` in `rif.css` to match your project.
   Check the contrast and tab through the links.
4. Publish `index.html` and `rif.css` together. The guide skips the optional `rif.js`.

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

Tests open local files, run the starter with scripts disabled and exercise
the layouts, phone preview, filters, fee calculation, offline HTML export
and WordPress clipboard fallback. The builder tests serve local fixtures
inside the browser without contacting an external site.

For a WordPress integration check, activate the theme in a disposable site,
insert each pattern and confirm it stays editable. Publish a page locally,
then check the posts index, a single post, a category, search with and
without matches and a missing page. See the [block theme handbook](https://developer.wordpress.org/themes/core-concepts/theme-structure/).

## Licence

[GNU GPLv3](COPYING). The demo uses an AI-generated rocket illustration.
The starter uses only HTML and CSS.
