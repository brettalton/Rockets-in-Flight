"use strict";

const byId = id => document.getElementById( id );
const form = byId( "settings" );
const frame = document.querySelector( "iframe" );
const statusLine = byId( "status" );
const fields = [ "name", "headline", "intro", "email" ];
const layouts = {
    portfolio: {
        name: "North Studio", headline: "Prints for wild places.",
        intro: "A small illustration studio making posters and maps for the outdoors.",
        email: "hello@example.com", nav: "Work", heading: "Selected work", action: "View work",
        items: [ [ "Orbital trail", "Posters" ], [ "Pacific ridges", "Maps" ] ]
    },
    services: {
        name: "Form Studio", headline: "Design for small teams.",
        intro: "From a first sketch to a working site. Choose a service and email us for a quote.",
        email: "studio@example.com", nav: "Services", heading: "Services", action: "See services",
        items: [ [ "Brand workshop", "Identity" ], [ "Logo design", "Identity" ], [ "Mobile prototype", "Web" ] ]
    },
    event: {
        name: "Print Club", headline: "Open studio day.",
        intro: "Join us on 8 May at the print studio. Email us to reserve a seat for a workshop.",
        email: "tickets@example.com", nav: "Schedule", heading: "Schedule", action: "See schedule",
        items: [ [ "10:00 · Studio tour", "Morning" ], [ "13:00 · Screen printing", "Afternoon" ] ]
    }
};

let preset = "portfolio";
let original;
let artwork;
let previewURL;
let timer;
let reading = false;
const drafts = new Map();

function rowValues()
{

    return Array.from( byId( "items" ).children, row =>
        Array.from( row.querySelectorAll( "input" ), field => field.value.trim() ) );
}

function addRow( [ title, category ] )
{
    const fragment = byId( "item" ).content.cloneNode( true );
    const row = fragment.querySelector( ".item" );
    const inputs = row.querySelectorAll( "input" );
    inputs[0].value = title;
    inputs[1].value = category;
    row.querySelector( "button" ).addEventListener( "click", () =>
    {
        row.remove();
        byId( "add" ).focus();
        refresh();
    } );
    byId( "items" ).append( fragment );

    return inputs[0];
}

// Keep a separate in-memory draft for each template. No form data leaves the tab.
//
function loadPreset()
{
    const values = drafts.get( preset ) ?? layouts[preset];

    for ( const key of fields )
    {
        byId( key ).value = values[key];
    }

    byId( "entries" ).querySelector( "legend" ).textContent = layouts[preset].heading;
    byId( "items" ).replaceChildren();
    values.items.forEach( addRow );
    refresh();
}

function changePreset()
{
    const draft = { items: rowValues() };

    for ( const key of fields )
    {
        draft[key] = byId( key ).value;
    }

    drafts.set( preset, draft );
    preset = byId( "preset" ).value;
    loadPreset();
}

function contactURL()
{

    return "mailto:" + encodeURIComponent( byId( "email" ).value.trim() ).replace( "%40", "@" );
}

// Start with an ordinary, editable page. Insert visitor data only as text or attributes.
//
function pageHTML()
{
    const page = original.cloneNode( true );
    const layout = layouts[preset];
    const select = selector => page.querySelector( selector );
    page.title = byId( "name" ).value;
    select( "#brand" ).textContent = page.title;
    select( "h1" ).textContent = byId( "headline" ).value;
    select( ".lead p" ).textContent = byId( "intro" ).value;
    select( "meta[name=description]" ).content = byId( "intro" ).value;
    select( ".button" ).textContent = layout.action;
    select( "nav a" ).textContent = layout.nav;
    select( "#collection" ).textContent = layout.heading;
    select( "#contact a" ).href = contactURL();
    select( "#contact a" ).textContent = byId( "email" ).value;
    page.body.style.setProperty( "--accent", form.elements.accent.value );

    if ( artwork )
    {
        select( "img" ).src = artwork;
        select( "img" ).alt = byId( "alt" ).value;
    }

    else
    {
        select( "img" ).remove();
    }

    const list = select( "ul" );
    const sample = list.firstElementChild;
    list.replaceChildren();

    for ( const [ title, group ] of rowValues() )
    {
        const row = sample.cloneNode( true );
        row.querySelector( "strong" ).textContent = title;
        row.querySelector( "span" ).textContent = group;
        list.append( row );
    }

    return "<!doctype html>\n" + page.documentElement.outerHTML;
}

function preview()
{
    const previous = previewURL;
    previewURL = URL.createObjectURL( new Blob( [ pageHTML() ], { type: "text/html" } ) );
    frame.src = previewURL;

    if ( previous )
    {
        URL.revokeObjectURL( previous );
    }
}

function refresh()
{
    byId( "manual" ).hidden = true;
    statusLine.textContent = "";
    const rows = byId( "items" ).children;

    for ( const input of form.querySelectorAll( "[required]" ) )
    {
        input.setCustomValidity( input.value && !input.value.trim() ? "Enter some text." : "" );
    }

    for ( const row of rows )
    {
        row.querySelector( "button" ).hidden = rows.length === 1;
        const category = row.querySelectorAll( "input" )[1];

        if ( /^all$/i.test( category.value.trim() ) )
        {
            category.setCustomValidity( "All is reserved for the complete list." );
        }
    }

    clearTimeout( timer );

    if ( original )
    {
        timer = setTimeout( preview, 120 );
    }
}

function displayPreview( visible )
{
    document.body.classList.toggle( "viewing", visible );
    byId( visible ? "edit" : "show" ).focus();
}

function save( event )
{
    event.preventDefault();

    if ( !original || reading )
    {

        return;
    }

    const a = document.createElement( "a" );
    a.download = "index.html";
    a.href = URL.createObjectURL( new Blob( [ pageHTML() ], { type: "text/html;charset=utf-8" } ) );
    a.click();
    setTimeout( () => URL.revokeObjectURL( a.href ), 30000 );
}

// Core blocks stay editable in other themes. Do not embed private image data in the post.
//
function wordpress()
{
    const encode = value =>
    {
        const node = document.createElement( "span" );
        node.textContent = value;

        return node.innerHTML;
    };
    const heading = value => '<!-- wp:heading -->\n<h2 class="wp-block-heading">' + encode( value ) + "</h2>\n<!-- /wp:heading -->";
    const paragraph = html => "<!-- wp:paragraph -->\n<p>" + html + "</p>\n<!-- /wp:paragraph -->";
    const blocks = [
        heading( byId( "headline" ).value ),
        paragraph( encode( byId( "intro" ).value ) ),
        heading( layouts[preset].heading )
    ];

    for ( const [ title, category ] of rowValues() )
    {
        blocks.push( paragraph( "<strong>" + encode( title ) + "</strong> · " + encode( category ) ) );
    }

    blocks.push( paragraph( '<a href="' + contactURL() + '">' + encode( byId( "name" ).value ) + " · " +
        encode( byId( "email" ).value ) + "</a>" ) );

    return blocks.join( "\n\n" );
}

async function copyBlocks()
{

    if ( !form.reportValidity() )
    {

        return;
    }

    const output = wordpress();

    try
    {
        await navigator.clipboard.writeText( output );
        statusLine.textContent = "Copied. Paste into the WordPress code editor. Add your image in the Media Library.";
    }
    catch
    {
        byId( "manual" ).hidden = false;
        byId( "markup" ).value = output;
        byId( "markup" ).select();
        statusLine.textContent = "Copy the selected blocks manually.";
    }

    statusLine.scrollIntoView( { block: "nearest" } );
}

function readImage( file )
{

    return new Promise( ( resolve, reject ) =>
    {
        const reader = new FileReader();
        reader.onload = () => resolve( reader.result );
        reader.onerror = reject;
        reader.readAsDataURL( file );
    } );
}

async function chooseImage()
{
    const file = byId( "file" ).files[0];

    if ( !file )
    {

        return;
    }

    byId( "file" ).value = "";
    reading = true;
    byId( "save" ).disabled = byId( "choose" ).disabled = byId( "remove" ).disabled = true;

    try
    {

        if ( file.size > 5 * 1024 * 1024 || ![ "image/png", "image/jpeg", "image/webp" ].includes( file.type ) )
        {
            throw new Error( "Unsupported image." );
        }

        const image = new Image();
        image.src = await readImage( file );
        await image.decode();
        artwork = image.src;
        byId( "remove" ).hidden = false;
        byId( "description" ).hidden = false;
        byId( "alt" ).value = "";
        byId( "alt" ).focus();
        refresh();
    }
    catch
    {
        statusLine.textContent = "Choose a valid PNG, JPEG or WebP up to 5 MB. Your previous image is unchanged.";
    }
    finally
    {
        reading = false;
        byId( "save" ).disabled = byId( "choose" ).disabled = byId( "remove" ).disabled = false;
    }
}

function connect()
{
    form.addEventListener( "submit", save );
    form.addEventListener( "invalid", () => document.body.classList.remove( "viewing" ), true );
    form.addEventListener( "input", refresh );
    byId( "preset" ).addEventListener( "change", changePreset );
    byId( "add" ).addEventListener( "click", () =>
    {
        addRow( [ "", "" ] ).focus();
        refresh();
    } );
    byId( "copy" ).addEventListener( "click", copyBlocks );
    byId( "choose" ).addEventListener( "click", () => byId( "file" ).click() );
    byId( "file" ).addEventListener( "change", chooseImage );
    byId( "remove" ).addEventListener( "click", () =>
    {
        artwork = null;
        byId( "remove" ).hidden = byId( "description" ).hidden = true;
        refresh();
    } );
    byId( "show" ).addEventListener( "click", () => displayPreview( true ) );
    byId( "edit" ).addEventListener( "click", () => displayPreview( false ) );

    for ( const button of document.querySelectorAll( "[data-width]" ) )
    {
        button.addEventListener( "click", () =>
        {
            const width = button.dataset.width;
            frame.style.width = width === "fit" ? "100%" : width + "px";

            for ( const item of button.parentElement.children )
            {
                item.setAttribute( "aria-pressed", String( item === button ) );
            }
        } );
    }
}

// Bundle only local, trusted starter files. A saved page needs no server or build step.
//
async function source( path, binary = false )
{
    const response = await fetch( path );

    if ( !response.ok )
    {
        throw new Error( "Starter file unavailable." );
    }

    return binary ? response.blob() : response.text();
}

async function start()
{

    if ( location.protocol === "file:" )
    {
        throw new Error( "Use a local web server." );
    }

    const [ html, css, js, image ] = await Promise.all( [
        source( "page.html" ), source( "../starter/rif.css" ), source( "../starter/rif.js" ), source( "../assets/launch.webp", true )
    ] );
    const page = new DOMParser().parseFromString( html, "text/html" );
    const style = page.createElement( "style" );
    style.textContent = css;
    page.querySelector( "link[rel=stylesheet]" ).replaceWith( style );
    page.querySelector( "script" ).remove();
    const script = page.createElement( "script" );
    script.textContent = js;
    page.body.append( script );
    artwork = await readImage( image );
    original = page;
    byId( "alt" ).value = page.querySelector( "img" ).alt;
    byId( "preset" ).value = preset;
    connect();
    loadPreset();
    byId( "save" ).disabled = byId( "copy" ).disabled = false;
}

start().catch( () =>
{
    statusLine.textContent = "Open the builder over HTTP. From the repository folder run php -S 127.0.0.1:8080 and visit /builder/.";
    form.prepend( statusLine );
} );
