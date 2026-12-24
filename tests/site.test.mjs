import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";

const home = new URL( "../index.html", import.meta.url ).href;
let browser;

before( async () =>
{
    browser = await chromium.launch( { channel: "chrome" } );
} );

after( async () =>
{
    await browser?.close();
} );

// Opening the checkout from disk catches accidental server and CDN dependencies.
//
async function openSite( t, javaScriptEnabled = true )
{
    const page = await browser.newPage( { javaScriptEnabled } );
    const errors = [];
    page.on( "pageerror", error => errors.push( error.message ) );
    page.on( "requestfailed", request => errors.push( request.url() ) );
    page.on( "request", request =>
    {

        if ( /^https?:/.test( request.url() ) )
        {
            errors.push( request.url() );
        }
    } );

    t.after( async () =>
    {
        await page.close();
        assert.deepEqual( errors, [] );
    } );
    await page.goto( home );

    return page;
}

async function checkWidths( page )
{

    for ( const width of [ 320, 390, 768, 900, 1440 ] )
    {
        await page.setViewportSize( { width, height: 800 } );
        assert.equal( await page.evaluate( () => document.documentElement.scrollWidth ), width );
        const illustration = page.locator( ".hero img" );

        if ( await illustration.count() )
        {
            // A single orphaned link wastes a full row above the design on a small phone.
            //
            const rows = await page.locator( "header nav a" ).evaluateAll( links =>
                links.map( link => link.getBoundingClientRect().top ) );
            assert.equal( new Set( rows ).size, 1 );
            const top = await page.locator( ".hero" ).boundingBox();
            assert.ok( ( await illustration.boundingBox() ).y >= top.y );
        }
    }
}

test( "the starter works without scripts, a server or external assets", async t =>
{
    const page = await openSite( t, false );
    await checkWidths( page );
    assert.ok( await page.locator( ".hero img" ).evaluate( image => image.naturalWidth > 0 ) );
    assert.equal( await page.locator( "pre button" ).count(), 0 );
    await page.locator( ".actions a[href='#start']" ).click();
    assert.equal( page.url(), home + "#start" );
    assert.deepEqual( await page.locator( "#start [download]" ).evaluateAll( links =>
        links.map( link => [ link.download, link.getAttribute( "href" ) ] ) ),
    [ [ "index.html", "starter/index.html" ], [ "rif.css", "starter/rif.css" ] ] );
    await page.getByText( "Preview the starter" ).click();
    assert.equal( await page.title(), "Project guide" );
    await checkWidths( page );
    await page.getByText( "Start editing" ).click();
    assert.ok( page.url().endsWith( "#setup" ) );

    // Follow the starter's first edit and check its effect on both screen sizes.
    //
    await page.locator( ".columns" ).evaluate( layout => layout.classList.replace( "columns", "right" ) );
    const setup = page.locator( "#setup" );
    const example = page.locator( "#example" );
    assert.ok( ( await example.boundingBox() ).width < ( await setup.boundingBox() ).width );
    await page.setViewportSize( { width: 320, height: 640 } );
    assert.ok( ( await example.boundingBox() ).y > ( await setup.boundingBox() ).y );
    assert.equal( await page.evaluate( () => document.documentElement.scrollWidth ), 320 );
} );

test( "all four recipes are direct links and preserve reading order in narrow frames", async t =>
{
    const page = await openSite( t, false );

    for ( const key of [ "single", "columns", "left", "right" ] )
    {
        const id = "#example-" + key;
        await page.locator( `a[href="${id}"]` ).click();
        const example = page.locator( id );
        assert.ok( await example.isVisible() );
        assert.equal( await page.locator( ".recipe:visible" ).count(), 1 );
        const grid = example.locator( ".sample" );
        const widths = () => grid.evaluate( el => Array.from( el.children, item => item.getBoundingClientRect().width ) );
        const wide = await widths();
        assert.equal( wide.length, key === "single" ? 1 : 2 );

        if ( key !== "single" )
        {
            assert.equal( Math.sign( Math.round( wide[0] - wide[1] ) ), { columns: 0, left: -1, right: 1 }[key] );
            await example.locator( ".frame" ).evaluate( el => el.style.width = "300px" );
            assert.deepEqual( await widths(), [ 300, 300 ] );
        }

        await example.getByText( "Close example" ).click();
        assert.equal( page.url(), home + "#layouts" );
    }
} );

test( "each snippet works in a host page without the demo styles", async t =>
{
    const page = await openSite( t );
    const snippets = await page.locator( "pre code" ).allTextContents();
    assert.equal( snippets.length, 4 );

    // A bare host catches snippets that accidentally rely on the demo's body class.
    //
    await page.setContent( '<main style="width: 960px">' + snippets.join( "" ) + '</main>' );
    await page.addStyleTag( { path: "starter/rif.css" } );
    const counts = () => page.locator( "main .layout" ).evaluateAll( layouts =>
        layouts.map( layout => getComputedStyle( layout ).gridTemplateColumns.split( " " ).length ) );
    assert.deepEqual( await counts(), [ 1, 2, 2, 2 ] );
    await page.locator( "main" ).evaluate( main => main.style.width = "300px" );
    assert.deepEqual( await counts(), [ 1, 1, 1, 1 ] );
} );

test( "the clipboard receives only the HTML, with manual selection as a fallback", async t =>
{
    const page = await openSite( t );
    await page.getByText( "Sidebar right", { exact: true } ).first().click();
    const copy = page.locator( "#example-right button" );
    const snippet = await page.locator( "#example-right code" ).innerText();
    assert.match( snippet, /class="layout right"/ );

    // Simulate permission outcomes without touching the user's clipboard.
    //
    await page.evaluate( () => Object.defineProperty( navigator, "clipboard", {
        configurable: true,
        value: { writeText: text => window.copied = text }
    } ) );
    await copy.click();
    assert.equal( await page.evaluate( () => window.copied ), snippet );
    await page.evaluate( () => Object.defineProperty( navigator, "clipboard", { value: null } ) );
    await copy.click();
    assert.equal( await page.evaluate( () => getSelection().toString() ), snippet );
} );

// Let the browser use normal fetch semantics without opening a port or contacting a server.
//
async function openBuilder( t )
{
    const page = await browser.newPage( { hasTouch: true, viewport: { width: 390, height: 844 } } );
    const errors = [];
    const paths = new Set( [
        "builder/index.html", "builder/builder.js", "builder/builder.css", "builder/page.html",
        "builder/sites.js", "builder/export.js", "assets/press.webp",
        "assets/portrait-1.webp", "assets/portrait-2.webp", "assets/portrait-3.webp",
        "builder/library.js", "builder/compose.js", "builder/restore.js", "assets/inlet.webp",
        "starter/rif.css", "starter/rif.js", "assets/launch.webp", "assets/mark.svg"
    ] );
    page.on( "pageerror", error => errors.push( error.message ) );
    t.after( async () =>
    {
        await page.close();
        assert.deepEqual( errors, [] );
    } );
    page.setDefaultTimeout( 12000 );
    await page.route( "http://rif.test/**", route =>
    {
        const path = new URL( route.request().url() ).pathname.slice( 1 );

        if ( !paths.has( path ) )
        {

            return route.abort();
        }

        return route.fulfill( { path: fileURLToPath( new URL( path, home ) ) } );
    } );
    await page.goto( "http://rif.test/builder/index.html" );
    await page.waitForSelector( "#save:enabled" );

    return page;
}

test( "mobile editing, preset switching and a complete standalone HTML export", async t =>
{
    const page = await openBuilder( t );
    const headline = "Ink & paper <studio>";
    await page.fill( "#headline", headline );
    await page.selectOption( "#preset", "event" );
    await page.selectOption( "#preset", "portfolio" );
    assert.equal( await page.inputValue( "#headline" ), headline );
    assert.equal( await page.inputValue( "#mode" ), "page" );
    await page.tap( "#show" );
    const preview = page.frameLocator( "#view iframe" );
    await preview.locator( "body[data-mode=page] h1" ).waitFor( { state: "attached" } );
    await page.tap( "[data-width='320']" );
    await page.waitForFunction( () => document.querySelector( "#view iframe" ).clientWidth === 320 );

    await preview.getByText( headline ).waitFor();
    assert.ok( await page.locator( "#settings" ).isHidden() );
    assert.equal( await preview.locator( "body" ).evaluate( body => body.scrollWidth ), 320 );
    await preview.getByText( "Menu" ).tap();
    await preview.getByText( "Contact", { exact: true } ).first().waitFor();
    await page.keyboard.press( "Escape" );
    assert.ok( await preview.locator( "nav" ).isHidden() );

    const html = await savePage( page );
    assert.match( html, /data:image\/webp;base64,/ );
    assert.doesNotMatch( html, /script src=|rel="stylesheet"/ );

    const offline = await browser.newPage();
    t.after( () => offline.close() );
    await offline.context().setOffline( true );
    await offline.setContent( html );
    assert.equal( await offline.textContent( "h1" ), headline );
    await offline.getByRole( "button", { name: "Maps" } ).click();
    assert.equal( await offline.locator( "li:visible" ).count(), 1 );
    assert.equal( await offline.locator( "li:visible strong" ).textContent(), "Pacific ridges" );
} );

test( "WordPress fallback preserves edits, escapes markup and omits local image data", async t =>
{
    const page = await openBuilder( t );
    await page.evaluate( () => Object.defineProperty( navigator, "clipboard", { value: null } ) );
    await page.selectOption( "#preset", "services" );
    await page.fill( "#name", "Fine & <Co>" );
    await page.fill( "#email", "hello+work@example.com" );
    await page.fill( "#contactTitle", "Visit us" );
    await page.fill( "#directions", "https://example.com/?a=1&b=2" );
    await page.fill( "#phone", "+1 604 555 0100" );
    await page.click( ".add" );
    const row = page.locator( ".item" ).last();
    await row.locator( "input" ).first().fill( "Book covers" );
    await row.locator( "input" ).nth( 1 ).fill( "Print" );
    await page.click( "#copy" );
    const blocks = await page.inputValue( "#markup" );
    assert.match( blocks, /<!-- wp:heading -->/ );
    assert.match( blocks, /Book covers/ );
    assert.match( blocks, /Fine &amp; &lt;Co&gt;/ );
    assert.match( blocks, /mailto:hello%2Bwork@example.com/ );
    assert.match( blocks, /Visit us/ );
    assert.ok( blocks.includes( 'href="https://example.com/?a=1&amp;b=2"' ) );
    assert.ok( blocks.includes( 'href="tel:+16045550100"' ) );
    assert.doesNotMatch( blocks, /(?:<script|data:image)/ );
} );

test( "the components keep controls independent and validate fee estimates", async t =>
{
    const page = await openSite( t );
    await page.goto( new URL( "components/index.html", home ).href );
    await checkWidths( page );
    await page.fill( "[name=hours]", "2.5" );
    assert.match( await page.textContent( "output" ), /187[.,]50/ );
    await page.fill( "[name=rate]", "-1" );
    assert.match( await page.textContent( "output" ), /valid/ );
    await page.getByRole( "button", { name: "Print", exact: true } ).click();
    assert.equal( await page.locator( "#list li:visible" ).count(), 2 );
    assert.doesNotMatch( await page.locator( "#list code" ).innerText(), /aria-pressed/ );
} );

// Capture the link at activation, before the operating system opens a download prompt.
//
async function savePage( page )
{
    await page.evaluate( () =>
    {
        window.exported = null;
        const click = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function ()
        {
            HTMLAnchorElement.prototype.click = click;
            window.exported = { url: this.href, name: this.download };
        };
    } );
    await page.tap( "#save" );
    assert.equal( await page.evaluate( () => window.exported?.name ), "index.html" );

    return page.evaluate( async () =>
    {
        const response = await fetch( window.exported.url );

        return response.text();
    } );
}

test( "the gallery filters real designs on a phone and each template exports a usable page", async t =>
{
    const page = await openBuilder( t );
    await page.setViewportSize( { width: 320, height: 670 } );
    await page.tap( "#browse" );
    const gallery = page.locator( "#gallery" );
    assert.equal( await gallery.locator( "button" ).count(), 21 );
    assert.ok( await page.locator( "#library" ).evaluate( el => el.clientWidth >= el.scrollWidth ) );
    await page.getByRole( "button", { name: "Business" } ).tap();
    assert.equal( await gallery.locator( "button" ).count(), 4 );
    await gallery.getByRole( "button", { name: "Restaurant menu" } ).tap();
    assert.equal( await page.inputValue( "#preset" ), "menu" );
    assert.equal( await page.locator( ".section" ).count(), 2 );
    const keys = await page.locator( "#preset option" ).evaluateAll( options => options.map( item => item.value ) );
    const saved = await browser.newPage( { javaScriptEnabled: false } );
    t.after( () => saved.close() );
    await saved.context().setOffline( true );

    for ( const key of keys )
    {
        await page.selectOption( "#preset", key );
        assert.ok( await page.locator( "form" ).evaluate( form => form.checkValidity() ), key );
        const html = await savePage( page );
        assert.doesNotMatch( html, /<script src|<link rel="stylesheet"|<img[^>]+src="(?!data:)/ );
        await saved.setContent( html );
        assert.equal( await saved.textContent( "h1" ), await page.inputValue( "#headline" ) );
        assert.equal( await saved.locator( "main > section:visible" ).count(), 2 + await page.locator( ".section" ).count() );

        for ( const width of [ 320, 768, 1440 ] )
        {
            await saved.setViewportSize( { width, height: 800 } );
            assert.equal( await saved.evaluate( () => document.documentElement.scrollWidth ), width, key );
        }
    }
} );

test( "reorder sections and navigate an exported app with Back, Forward and direct links", async t =>
{
    const page = await openBuilder( t );
    await page.selectOption( "#mode", "app" );
    await page.selectOption( "#space", "open" );
    await page.selectOption( "#measure", "narrow" );
    await page.click( "#add-section" );
    const second = page.locator( ".section" ).last();
    await second.locator( ".title" ).fill( "Reviews" );
    await second.locator( ".layout" ).selectOption( "quotes" );
    await second.locator( "[data-move='-1']" ).click();
    assert.equal( await page.locator( ".title" ).first().inputValue(), "Reviews" );
    // Exercise the sandbox separately from normal navigation in the saved app.
    //
    await page.tap( "#show" );
    const preview = page.frameLocator( "#view iframe" );
    await preview.locator( "body[data-mode=app] #catalogue:visible" ).waitFor();
    await preview.locator( "[data-menu] button" ).tap();
    await preview.locator( "nav a[href='#contact']" ).tap();
    await preview.locator( "#contact:visible" ).waitFor();
    await page.tap( "#edit" );
    assert.ok( await page.locator( "#settings" ).isVisible() );

    // A phone edit also needs to appear if rotating a tablet reveals the preview.
    //
    await page.fill( "#headline", "Updated cover" );
    await page.setViewportSize( { width: 1100, height: 770 } );
    await preview.getByText( "Updated cover" ).waitFor();
    const html = await savePage( page );
    const app = await browser.newPage();
    app.setDefaultTimeout( 12000 );
    t.after( () => app.close() );
    await app.route( "http://rif.test/site", route => route.fulfill( { contentType: "text/html", body: html } ) );
    await app.goto( "http://rif.test/site#catalogue" );
    assert.equal( await app.locator( "body[data-space=open][data-measure=narrow] main > section:visible" ).count(), 1 );
    assert.equal( await app.locator( "h2:visible" ).textContent(), "Reviews" );
    await app.locator( "nav a[href='#part-2']" ).click();
    await app.locator( "#part-2:visible" ).waitFor();
    assert.equal( await app.title(), "Selected work | North Studio" );
    await app.goBack();
    await app.locator( "#catalogue:visible" ).waitFor();
    await app.goForward();
    await app.locator( "#part-2:visible" ).waitFor();
    assert.equal( await app.locator( "nav [aria-current]" ).textContent(), "Selected work" );
    await app.locator( "nav a[href='#home']" ).click();
    await app.locator( "h1:visible" ).waitFor();
    await app.locator( ".lead a" ).click();
    await app.locator( "#catalogue:visible" ).waitFor();
    await page.locator( "[data-delete]" ).last().click();
    assert.equal( await page.locator( ".section" ).count(), 1 );
    assert.ok( await page.locator( "[data-delete]" ).isHidden() );
} );

test( "open a saved page as a new draft without activating imported code or remote assets", async t =>
{
    const page = await openBuilder( t );
    await page.selectOption( "#preset", "product" );
    await page.fill( "#name", "Field & <studio>" );
    const row = page.locator( ".item" ).first();
    await row.locator( "input[type=file]" ).setInputFiles( fileURLToPath( new URL( "assets/inlet.webp", home ) ) );
    await row.locator( ".artwork label input" ).fill( "A waterfront cabin" );
    await row.locator( "[type=url]" ).fill( "https://example.com/illustrations" );
    await page.selectOption( "#mode", "app" );
    const html = await savePage( page );
    const open = content => page.setInputFiles( "#saved", {
        name: "index.html", mimeType: "text/html", buffer: Buffer.from( content )
    } );
    await page.reload();
    await page.waitForSelector( "#open:enabled" );
    const canary = "https://example.invalid/unused";
    const sent = [];
    await page.route( canary, route =>
    {
        sent.push( route.request().url() );

        return route.abort();
    } );
    await open( html.replace( "</body>", '<img src="' + canary + '"><script>window.unexpected = true;</script></body>' ) );
    await page.getByText( /Opened a new copy/ ).waitFor();
    assert.equal( await page.inputValue( "#name" ), "Field & <studio>" );
    assert.equal( await page.inputValue( "#mode" ), "app" );
    assert.equal( await row.locator( ".artwork label input" ).inputValue(), "A waterfront cabin" );
    assert.equal( await page.locator( ".section" ).count(), 3 );
    assert.equal( await page.evaluate( () => window.unexpected ), undefined );
    assert.deepEqual( sent, [] );
    assert.ok( await savePage( page ) === html );
    await open( "<html><body>Other file</body></html>" );
    await page.getByText( /Your current page is unchanged/ ).waitFor();
    assert.equal( await page.inputValue( "#name" ), "Field & <studio>" );
} );

test( "custom content wraps in every arrangement and a script-free app still shows every section", async t =>
{
    const page = await openBuilder( t );
    const word = "W".repeat( 60 );
    await page.fill( "#name", word );
    await page.fill( "#headline", word );
    await page.selectOption( "#mode", "app" );
    await page.selectOption( "#space", "open" );
    await page.selectOption( "#hero", "cover" );
    await page.locator( ".title" ).fill( word );
    await page.locator( ".item input" ).first().fill( word );
    const choices = await page.locator( ".layout option" ).evaluateAll( options => options.map( option => option.value ) );

    // Assemble the arrangements into one document to catch conflicting styles and IDs.
    //
    for ( const layout of choices.slice( 1 ) )
    {
        await page.click( "#add-section" );
        const group = page.locator( ".section" ).last();
        await group.locator( ".layout" ).selectOption( layout );
        await group.locator( ".title" ).fill( layout );
        await group.locator( ".item input" ).first().fill( word );
        await group.locator( ".item input" ).nth( 1 ).fill( word.slice( 0, 40 ) );
    }

    const plain = await browser.newPage( { javaScriptEnabled: false, viewport: { width: 320, height: 640 } } );
    t.after( () => plain.close() );
    await plain.setContent( await savePage( page ) );
    assert.equal( await plain.locator( "main section:visible" ).count(), choices.length + 2 );
    assert.equal( await plain.evaluate( () => document.documentElement.scrollWidth ), 320 );
    assert.ok( await plain.evaluate( () =>
    {
        const ids = Array.from( document.querySelectorAll( "[id]" ), element => element.id );

        return ids.length === new Set( ids ).size && Array.from( document.querySelectorAll( "nav a" ) )
            .every( link => document.getElementById( link.hash.slice( 1 ) ) );
    } ) );
} );

// Every public example must work as an ordinary folder, even in a script-free browser.
//
test( "the homepage links to all 16 pages with working menus, pictures and current-page labels", async t =>
{
    const page = await openSite( t, false );
    const links = await page.locator( "#sites a[href^='sites/']" ).evaluateAll( nodes => nodes.map( a => a.href ) );
    assert.equal( new Set( links ).size, 16 );

    for ( const url of links )
    {
        await page.goto( url );
        const nav = page.locator( "#links a" );
        const neighbours = links.filter( link => link.startsWith( new URL( ".", url ).href ) );
        assert.deepEqual( await nav.evaluateAll( nodes => nodes.map( a => a.href ) ), neighbours );
        assert.equal( await page.locator( "nav [aria-current=page]" ).evaluate( a => a.href ), url );
        assert.equal( await page.locator( "h1" ).count(), 1 );
        assert.equal( await page.locator( "main > section" ).count(), 1 );

        for ( const width of [ 320, 390, 560, 768, 1440 ] )
        {
            await page.setViewportSize( { width, height: 845 } );
            assert.equal( await page.evaluate( () => document.documentElement.scrollWidth ), width, url );
        }

        for ( const image of await page.locator( "img" ).all() )
        {
            await image.scrollIntoViewIfNeeded();
            await image.evaluate( el => el.decode() );
        }
    }
} );

// Exercise the actual Blob links. No native save prompt is needed in CI.
//
async function pageDownloads( page )
{
    await page.tap( "#separate" );

    return page.locator( "#files a" ).evaluateAll( links => Promise.all( links.map( async link =>
    {
        const response = await fetch( link.href );
        const html = await response.text();
        const doc = new DOMParser().parseFromString( html, "text/html" );

        return {
            filename: link.download,
            current: doc.querySelector( "nav [aria-current]" ).getAttribute( "href" ),
            menu: Array.from( doc.querySelectorAll( "nav a" ), a => a.getAttribute( "href" ) ),
            headings: doc.querySelectorAll( "h1" ).length,
            views: doc.querySelectorAll( "main > section" ).length,
            resources: doc.querySelectorAll( 'link[rel=stylesheet], script[src], img:not([src^="data:"])' ).length,
            text: doc.querySelector( "main" ).textContent,
            actions: Array.from( doc.querySelectorAll( "main a" ), a => a.getAttribute( "href" ) )
        };
    } ) ) );
}

test( "team edits, contacts and map links survive a round trip and independent page exports", async t =>
{
    const page = await openBuilder( t );
    await page.selectOption( "#preset", "studio" );
    await page.tap( "[data-jump=jump]" );
    await page.selectOption( "#jump", "2" );
    assert.equal( await page.inputValue( ".title:focus" ), "Our team" );
    await page.locator( ".title:focus" ).fill( "Our people" );
    await page.selectOption( "#jump", "4" );
    assert.ok( await page.locator( "#contactTitle:focus" ).count() );
    await page.fill( "#phone", "+1 (555) 010-0123" );
    await page.fill( "#location", "" );
    const map = "https://example.com/visit";
    await page.fill( "#directions", map );
    const html = await savePage( page );
    await page.setInputFiles( "#saved", { name: "studio.html", mimeType: "text/html", buffer: Buffer.from( html ) } );
    await page.getByText( /Opened a new copy/ ).waitFor();
    assert.equal( await page.inputValue( "#location" ), "" );
    assert.equal( await page.inputValue( "#directions" ), map );
    assert.ok( await savePage( page ) === html );

    const files = await pageDownloads( page );
    const names = [ "index.html", "about.html", "team.html", "work.html", "contact.html" ];
    assert.deepEqual( files.map( file => file.filename ), names );

    for ( const file of files )
    {
        assert.equal( file.current, file.filename );
        assert.deepEqual( file.menu, names );
        assert.equal( file.headings, 1 );
        assert.equal( file.views, 1 );
        assert.equal( file.resources, 0 );
    }

    assert.match( files[2].text, /Our people/ );
    assert.ok( files[4].actions.includes( "tel:+15550100123" ) );
    assert.ok( files[4].actions.includes( map ) );
    assert.ok( files[4].actions.includes( "mailto:hello@example.com" ) );
} );

test( "add pages to a single design, resolve duplicate labels and copy Bootstrap markup", async t =>
{
    const page = await openBuilder( t );
    await page.evaluate( () => location.hash = "sites" );
    await page.locator( "#gallery button" ).first().waitFor();
    assert.equal( await page.locator( "#gallery button" ).count(), 3 );
    await page.tap( "#close" );
    await page.evaluate( () => Object.defineProperty( navigator, "clipboard", { value: undefined } ) );

    for ( const name of [ "Team", "About", "Team" ] )
    {
        await page.tap( "#add-page" );
        await page.locator( "#patterns" ).getByRole( "button", { name } ).tap();
    }

    await page.selectOption( "#fragment", "2" );
    await page.tap( "#bootstrap" );
    const markup = await page.inputValue( "#markup" );
    assert.match( markup, /class="row row-cols-1 row-cols-md-3 g-4"/ );
    assert.equal( markup.match( /<article class="col">/g ).length, 3 );
    assert.match( markup, /Eve Turner/ );
    assert.doesNotMatch( markup, /<script|<link |Where we started/ );
    const files = await pageDownloads( page );
    assert.deepEqual( files.map( file => file.filename ).slice( -4 ), [ "team.html", "about.html", "team-2.html", "contact.html" ] );
} );

test( "folder export refuses existing files and writes the full set to an empty folder", async t =>
{
    const page = await openBuilder( t );
    await page.selectOption( "#preset", "lodge" );

    // Emulate the browser's folder handle without touching a real user directory.
    //
    await page.evaluate( () =>
    {
        window.savedFiles = { "existing.html": "untouched" };
        window.showDirectoryPicker = async () => ( {
            keys: () => Object.keys( window.savedFiles ),
            getFileHandle: async name => ( {
                createWritable: async () => ( {
                    write: async html => window.savedFiles[name] = html,
                    close: async () => {}
                } )
            } )
        } );
    } );
    await page.tap( "#separate" );
    await page.tap( "#folder" );
    await page.getByText( /Choose an empty folder/ ).waitFor();
    assert.deepEqual( await page.evaluate( () => window.savedFiles ), { "existing.html": "untouched" } );
    await page.evaluate( () => window.savedFiles = {} );
    await page.tap( "#folder" );
    await page.getByText( /Saved 5 pages/ ).waitFor();
    const names = await page.evaluate( () => Object.keys( window.savedFiles ) );
    assert.deepEqual( names, [ "index.html", "about.html", "rates.html", "visit.html", "contact.html" ] );
    await page.tap( "#done" );
    await page.waitForSelector( "#files a", { state: "detached" } );
    assert.equal( await page.locator( "#files a" ).count(), 0 );
} );

// A host can return the fallback HTML document under the URL of a missing portrait.
//
test( "retry a transient fallback and prevent a broken picture from entering a download", async t =>
{
    const page = await openBuilder( t );
    const url = "http://rif.test/assets/portrait-3.webp";
    let attempts = 0;
    await page.route( url, route =>
    {
        attempts++;

        return attempts === 1 ? route.fulfill( { contentType: "text/html", body: "<h1>Home</h1>" } ) : route.fallback();
    } );
    await page.reload();
    await page.waitForSelector( "#save:enabled" );
    assert.equal( attempts, 2 );
    await page.selectOption( "#preset", "studio" );
    const html = await savePage( page );
    assert.equal( ( html.match( /<img src="data:image\/webp/g ) || [] ).length, 7 );
    await page.route( url, route => route.fulfill( { contentType: "image/webp", body: "not an image" } ) );
    await page.reload();
    await page.getByText( "Reload the builder" ).waitFor();
    assert.ok( await page.isDisabled( "#save" ) );
    assert.ok( await page.isDisabled( "#separate" ) );
    await page.unroute( url );
    await page.getByText( "Reload the builder" ).tap();
    await page.waitForSelector( "#save:enabled" );
} );
