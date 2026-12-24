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
        "starter/rif.css", "starter/rif.js", "assets/launch.webp", "assets/mark.svg"
    ] );
    page.on( "pageerror", error => errors.push( error.message ) );
    t.after( async () =>
    {
        await page.close();
        assert.deepEqual( errors, [] );
    } );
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
    await page.tap( "#show" );
    await page.tap( "[data-width='320']" );
    const preview = page.frameLocator( "iframe" );
    await preview.getByText( headline ).waitFor();
    assert.equal( await preview.locator( "body" ).evaluate( body => body.scrollWidth ), 320 );
    await preview.getByText( "Menu" ).tap();
    await preview.getByText( "Contact", { exact: true } ).first().waitFor();
    await page.keyboard.press( "Escape" );
    assert.ok( await preview.locator( "nav" ).isHidden() );

    // Read the complete file before the native download dialog can interrupt CI.
    //
    await page.evaluate( () =>
    {
        HTMLAnchorElement.prototype.click = function ()
        {
            window.exported = { url: this.href, name: this.download };
        };
    } );
    await page.tap( "#save" );
    assert.equal( await page.evaluate( () => window.exported.name ), "index.html" );
    const html = await page.evaluate( async () => ( await fetch( window.exported.url ) ).text() );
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
    await page.click( "#add" );
    const row = page.locator( ".item" ).last();
    await row.locator( "input" ).first().fill( "Book covers" );
    await row.locator( "input" ).last().fill( "Print" );
    await page.click( "#copy" );
    const blocks = await page.inputValue( "#markup" );
    assert.match( blocks, /<!-- wp:heading -->/ );
    assert.match( blocks, /Book covers/ );
    assert.match( blocks, /Fine &amp; &lt;Co&gt;/ );
    assert.match( blocks, /mailto:hello%2Bwork@example.com/ );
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
