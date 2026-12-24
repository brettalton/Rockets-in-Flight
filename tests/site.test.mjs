import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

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
    await page.getByText( "Preview starter" ).click();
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
