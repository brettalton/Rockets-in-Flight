# RIF

Design a responsive website in your browser. Start with a complete site or
one of 18 single-page designs. Change the words, pictures and spacing. Save
linked pages for a static website or keep the whole design in one HTML file.
No account, package installation, build step or external fonts are needed.

[Browse all 21 designs](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/#templates) ·
[Open the builder](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/) ·
[Try individual components](https://responsive-starter.brettalton-web-tools-review.pages.dev/components/) ·
[Copy a layout](https://responsive-starter.brettalton-web-tools-review.pages.dev/#layouts)

## Start with a complete site

| Explore the site | Try the pages | Customise a copy |
| --- | --- | --- |
| [Print studio](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/studio/) | [About](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/studio/about), [Team](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/studio/team), [Work](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/studio/work) and [Contact](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/studio/contact) | [Edit the team](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=studio&page=team) |
| [Design practice](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/practice/) | Services, Team, Pricing, Careers and Contact | [Edit pricing](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=practice&page=pricing) |
| [Coastal retreat](https://responsive-starter.brettalton-web-tools-review.pages.dev/sites/lodge/) | About, Rates, Visit and Contact | [Edit the visit guide](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=lodge&page=visit) |

Try changing the first person’s name and role on **Team**. Replace a portrait,
then use **Preview** to see how the three profiles stack on a phone. In
**Pages → Edit a page**, choose **Contact** and enter your email, phone,
address, map link and opening hours. Blank optional details disappear. The
sample people, organisations and contact details are fictional. Replace them
before publishing.

**Add page** works in any design. Choose About, Team, Work, Services,
Pricing, Careers, Visit or Events. Home and Contact are already included.
The menu follows the page order.

## Start with a single page

| Start here | What is already laid out |
| --- | --- |
| [Illustration portfolio](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=portfolio) | A headline and image, projects with category filters and a contact link. Add an image to each project. |
| [Restaurant menu](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=menu) | Lunch and drinks with prices, room for ingredients and compact spacing on a phone. |
| [Event programme](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=event) | A schedule with times, followed by directions and arrival information. |
| [Journal](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=journal) | Editorial headlines, columns, story summaries and a filterable reading list. |
| [Product overview](https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/?template=product&mode=app) | Feature cards, numbered instructions and a pricing comparison. Opens in app mode with a view for each section. |

The gallery also includes photography, a case study, a personal profile,
studio services, pricing plans, a holiday rental, a workshop, an invitation,
a community group, a podcast, a resource directory, a guide and release notes.

## Design, check and save

1. **Design** opens the page settings. Choose a heading style, text width
   and layout. Compact, regular and spacious settings adjust the margins,
   gaps between sections and padding inside items together. Try an image
   on either side, a banner, a centred introduction or text alone.
2. **Content** takes you to the words, accent and main image.
   Use a web-ready JPEG, PNG or WebP up to 5 MB per picture. Describe images
   that convey information. Leave the description blank for decoration.
3. **Pages** lets you add, move or remove pages. Pick team profiles, an
   illustrated story, cards, a filterable list, prices, steps, a menu,
   a timeline, editorial columns or quotations. Each item can have
   a description, picture and web link. Use at least two distinct, nonempty
   category names to show filters.
4. **Preview** on a phone switches from editing to your page. Try 320, 390,
   768 pixels or Fit. Wide previews scroll inside the frame. Internal navigation
   works here. Test external links and email in the saved file.
5. **Save HTML** downloads the page with its styles, interactions and pictures.
   **Open HTML** restores a page saved by this builder as a separate editable
   copy. Switching templates keeps different drafts while the tab stays open.
   Save before you reload or close it.
6. **Export → Save separate pages** creates one HTML file per page. Choose
   an empty folder in browsers that offer **Save all**, or download each
   file to the same folder. Keep the filenames unchanged. Open **index.html**
   to try the links. Save the editable single file in a different folder,
   since both versions use **index.html**. Open HTML needs the single file.

Your text and images are processed in this tab. The HTML contains the contact
address and the original pictures, including their metadata. Remove private
details before sharing. Opening a saved design restores the supported settings
and content. Keep a separate copy of any manual code changes.

## Scrolling page, single-page app or separate files

Leave **Navigation** on **One scrolling page** for a continuous site.
Choose **Single-page app with views** to open a section at a time.
For example, save the product overview and follow **Plans**. The address
ends in `#part-3`. Bookmark it, use Back or Forward, or reload it directly.
Give a page a short **Menu label** such as Team for an address like
`#team` in the app or `team.html` in a folder. Duplicate labels get a
number. Without a label, the first section uses `#catalogue` and later
links follow the section order. Check shared addresses after rearranging.

All versions use HTML, CSS and optional JavaScript. Without scripting,
the app shows every section together and separate pages still link to each
other. Email and phone links open the visitor’s apps. There is no form
backend, payment processing or booking service.

## Hand off to a developer

The download is an editable HTML document. For separate source files, open
[the 16 linked examples](sites/), [rif.css](starter/rif.css) and
[rif.js](starter/rif.js). Keep their relative paths or adjust the links.
The page builder itself is separate. A site can use just the stylesheet or
bring its own JavaScript, router, data or CMS.

- Set `data-mode="app"` on `<body class="rif site">` to enable the small
  fragment router. Use one site root with a `data-menu` header and named
  sections directly inside `main`. A host with its own router can omit this
  attribute and decide which sections to display.
- Use `data-space="open"`, `data-measure="narrow"` or `data-face="serif"` on
  the same root. The CSS variables `--gutter`, `--gap`, `--inset` and
  `--measure` control outer margins, section gaps, inner padding and line width.
- For Bootstrap 5, choose a page under **Export → Section for Bootstrap 5**
  and select **Copy Bootstrap HTML**. Paste it into a project that loads
  Bootstrap CSS. A Team section uses a responsive row of profiles, including
  embedded photos. The host controls the typography and colours. RIF itself
  loads no Bootstrap code.
- For WordPress, **Export → Copy WordPress blocks** gives you editable
  headings, paragraphs, links and contact details. Paste into a blank page
  in the code editor and return to the visual editor. Add images from the
  Media Library. The host styles the blocks. For a custom design, use the
  saved HTML and CSS as a reference when building the site.

## Run the builder locally

Serve the repository root with any static HTTP server so the browser can
read the files it bundles. For example, with Python 3 installed, run

```sh
git clone --branch responsive-starter https://github.com/brettalton/Rockets-in-Flight.git
cd Rockets-in-Flight
python3 -m http.server --bind 127.0.0.1 8080
```

Open [the local gallery](http://127.0.0.1:8080/builder/#templates).
The pages you save work directly from disk.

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

The checks exercise all 21 designs, every linked example, responsive menus,
editing, downloads, image restoration, app navigation and copying sections.
They use local files and intercepted requests. After changing the example
content or markup, run `npm run examples` and review the changes in
`sites/`. The tests verify that the checked-in pages match the builder.

## Licence

[GNU GPLv3](COPYING). The sample illustrations, workshop scene and portraits
were generated with AI. The starter uses system fonts.
