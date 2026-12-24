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
    }
}

test( "the starter works without scripts, a server or external assets", async t =>
{
    const page = await openSite( t, false );
    await checkWidths( page );
    assert.ok( await page.locator( ".hero img" ).evaluate( image => image.naturalWidth > 0 ) );
    assert.equal( await page.locator( "pre button" ).count(), 0 );
    await page.getByText( "Get the starter" ).click();
    assert.equal( page.url(), home + "#start" );
    await page.locator( "#start a" ).click();
    assert.equal( await page.title(), "Project handbook" );
    await checkWidths( page );
    await page.getByText( "Where can I host this?" ).click();
    assert.ok( await page.locator( "details[open] p" ).isVisible() );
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

test( "the clipboard receives only the code, with manual selection as a fallback", async t =>
{
    const page = await openSite( t );
    const copy = page.locator( "#start button" );
    const commands = await page.locator( "#start code" ).innerText();
    assert.match( commands, /-b rif-v2 .*Rockets-in-Flight\.git\ncd Rockets-in-Flight\/starter$/ );

    // Simulate permission outcomes without touching the user's clipboard.
    //
    await page.evaluate( () => Object.defineProperty( navigator, "clipboard", {
        configurable: true,
        value: { writeText: text => window.copied = text }
    } ) );
    await copy.click();
    assert.equal( await page.evaluate( () => window.copied ), commands );
    await page.evaluate( () => Object.defineProperty( navigator, "clipboard", { value: null } ) );
    await copy.click();
    assert.equal( await page.evaluate( () => getSelection().toString() ), commands );
} );
