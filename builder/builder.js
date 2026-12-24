"use strict";

const byId = id => document.getElementById( id );
const form = byId( "settings" );
const frame = document.querySelector( "#view iframe" );
const statusLine = byId( "status" );
const fields = [ "contactTitle", "invitation", "location", "hours", "phone", "directions",
    "name", "headline", "intro", "email", "hero", "face", "space", "measure", "mode", "alt" ];
const pictures = {};
const categoryNames = {
    team: "Role", about: "Subtitle", index: "Category", menu: "Price", prices: "Price", steps: "Duration",
    timeline: "Time or date", cards: "Label", stories: "Byline", quotes: "Attribution"
};

let preset = "portfolio";
let original;
let artwork;
let templateKey;
let timer;
let pendingView;
let reading = false;
const drafts = new Map();
const images = {};

// Store field values in the same order used by the template library and page renderer.
//
function readItem( row )
{
    const inputs = row.querySelectorAll( 'input:not([type="file"]), textarea' );
    const values = Array.from( inputs, input => input.value.trim() );
    values.push( row.querySelector( "img" ).getAttribute( "src" ) );

    return values;
}

function readSection( group )
{
    const items = Array.from( group.querySelectorAll( ".item" ), readItem );

    return {
        label: group.querySelector( ".short" ).value.trim(),
        summary: group.querySelector( ".summary" ).value.trim(),
        heading: group.querySelector( ".title" ).value.trim(),
        layout: group.querySelector( ".layout" ).value,
        items
    };
}

function currentDesign()
{
    const [ first, ...extra ] = Array.from( byId( "sections" ).children, readSection );
    const data = { ...first, extra, key: templateKey, accent: form.elements.accent.value, image: artwork };

    for ( const key of fields )
    {
        data[key] = byId( key ).value.trim();
    }

    return data;
}

function addRow( group, data )
{
    const fragment = byId( "item" ).content.cloneNode( true );
    const row = fragment.querySelector( ".item" );
    const inputs = row.querySelectorAll( 'input:not([type="file"]), textarea' );
    inputs.forEach( ( input, i ) => input.value = data[i] || "" );
    const file = row.querySelector( 'input[type="file"]' );
    setPicture( row, data[5], data[4] );
    row.querySelector( ".pick" ).addEventListener( "click", () => file.click() );
    file.addEventListener( "change", chooseImage );
    row.querySelector( ".clear" ).addEventListener( "click", () =>
    {
        setPicture( row, null );
        row.querySelector( ".pick" ).focus();
        refresh();
    } );
    row.querySelector( ".discard" ).addEventListener( "click", () =>
    {
        row.remove();
        group.querySelector( ".add" ).focus();
        refresh();
    } );
    group.querySelector( ".items" ).append( fragment );

    return inputs[0];
}

function addSectionEditor( values )
{
    const group = byId( "section" ).content.cloneNode( true ).firstElementChild;
    const title = group.querySelector( ".title" );
    title.value = values.heading;
    group.querySelector( ".short" ).value = values.label || "";
    group.querySelector( ".summary" ).value = values.summary || "";
    group.querySelector( ".layout" ).value = values.layout;
    values.items.forEach( item => addRow( group, item ) );
    group.querySelector( ".add" ).addEventListener( "click", () =>
    {
        addRow( group, [] ).focus();
        refresh();
    } );
    group.querySelector( "[data-delete]" ).addEventListener( "click", () =>
    {
        group.remove();
        byId( "add-section" ).focus();
        refresh();
    } );

    for ( const button of group.querySelectorAll( "[data-move]" ) )
    {
        button.addEventListener( "click", () =>
        {

            if ( button.dataset.move === "1" )
            {
                group.nextElementSibling.after( group );
            }

            else
            {
                group.previousElementSibling.before( group );
            }

            title.focus();
            refresh();
        } );
    }

    byId( "sections" ).append( group );

    return title;
}

// Each design keeps its own changes while visitors try the other templates.
//
function defaults( key )
{

    if ( Object.hasOwn( sets, key ) )
    {

        return siteDesign( key, pictures );
    }

    const layout = layouts[key];
    const media = images[layout.picture] || {};

    return { ...layout, ...media, key, measure: "normal", mode: "page", accent: colours[layout.palette] };
}

function changePreset( key )
{

    if ( byId( "sections" ).children.length )
    {
        drafts.set( preset, currentDesign() );
    }

    preset = key;
    byId( "preset" ).value = key;
    const data = drafts.get( key ) ?? defaults( key );

    for ( const field of fields )
    {
        byId( field ).value = data[field] || "";
    }

    form.elements.accent.value = data.accent;
    templateKey = data.key;
    byId( "restore" ).textContent = "";
    artwork = data.image;
    byId( "remove" ).hidden = !artwork;
    byId( "description" ).hidden = !artwork;
    byId( "sections" ).replaceChildren();
    [ data, ...data.extra ].forEach( addSectionEditor );
    form.scrollTop = 0;
    refresh();
}

// Gallery previews use the real page at a consistent viewport. Their links stay inert.
//
const samples = new ResizeObserver( entries =>
{

    for ( const entry of entries )
    {
        entry.target.firstElementChild.style.transform = "scale(" + entry.contentRect.width / 900 + ")";
    }
} );

function showGallery( family )
{
    const gallery = byId( "gallery" );
    samples.disconnect();
    gallery.replaceChildren();

    for ( const tab of byId( "families" ).children )
    {
        tab.setAttribute( "aria-pressed", String( tab.textContent === family ) );
    }

    for ( const [ key, layout ] of Object.entries( templates ) )
    {

        if ( family !== "All" && layout.family !== family )
        {
            continue;
        }

        const tile = document.createElement( "div" );
        const sample = document.createElement( "div" );
        const page = document.createElement( "iframe" );
        const button = document.createElement( "button" );
        page.setAttribute( "sandbox", "" );
        page.setAttribute( "aria-hidden", "true" );
        page.tabIndex = -1;
        page.loading = "lazy";
        const data = defaults( key );
        const source = pageHTML( original, { ...data, image: images[layout.picture]?.small } );
        page.srcdoc = source.replace( /<script>[\s\S]*?<\/script>/, "" );
        sample.inert = true;
        sample.append( page );
        button.textContent = layout.title;
        button.addEventListener( "click", () =>
        {
            changePreset( key );
            byId( "library" ).close();
        } );
        tile.append( sample, button );
        gallery.append( tile );
        samples.observe( sample );
    }
}

function prepareGallery()
{
    const families = new Set( [ "All" ] );

    for ( const [ key, template ] of Object.entries( templates ) )
    {
        byId( "preset" ).add( new Option( template.title, key ) );
        families.add( template.family );
    }

    for ( const family of families )
    {
        const button = document.createElement( "button" );
        button.textContent = family;
        button.addEventListener( "click", () => showGallery( family ) );
        byId( "families" ).append( button );
    }

    const dialog = byId( "library" );

    function browse( family )
    {
        dialog.showModal();
        showGallery( family );
        dialog.scrollTop = 0;
    }

    // Follow shared gallery links even when this tab already has a draft open.
    //
    function followGalleryLink()
    {

        if ( [ "#templates", "#sites" ].includes( location.hash ) )
        {
            browse( location.hash === "#sites" ? "Sites" : "All" );
        }
    }

    byId( "browse" ).addEventListener( "click", () => browse( "All" ) );
    byId( "close" ).addEventListener( "click", () => dialog.close() );
    dialog.addEventListener( "close", () =>
    {
        samples.disconnect();
        byId( "gallery" ).replaceChildren();
    } );
    byId( "browse" ).disabled = false;
    window.addEventListener( "hashchange", followGalleryLink );
    followGalleryLink();
}

function fileURL()
{

    return URL.createObjectURL( new Blob( [ pageHTML( original, currentDesign() ) ], { type: "text/html;charset=utf-8" } ) );
}

function preview()
{
    clearTimeout( timer );
    timer = null;

    // A hidden mobile frame has no layout. Wait until it has a viewport before loading it.
    //
    if ( !frame.clientWidth || pendingView === undefined )
    {

        return;
    }

    const html = pageHTML( original, currentDesign() );
    frame.srcdoc = html.replace( "<body ", '<body data-preview="' + pendingView + '" ' );
    pendingView = undefined;
}

// Recompute numbering and available actions after changing the order or arrangement.
//
function refresh()
{
    byId( "manual" ).hidden = true;
    byId( "copied" ).textContent = "";
    statusLine.textContent = "";

    for ( const input of form.querySelectorAll( "[required]" ) )
    {
        input.setCustomValidity( input.value && !input.value.trim() ? "Enter some text." : "" );
    }

    const groups = Array.from( byId( "sections" ).children );
    updatePages( groups );

    for ( const [ i, group ] of groups.entries() )
    {
        group.querySelector( "legend" ).textContent = "Page " + ( i + 1 );
        group.querySelector( "[data-delete]" ).hidden = groups.length === 1;
        group.querySelector( "[data-move='-1']" ).disabled = i === 0;
        group.querySelector( "[data-move='1']" ).disabled = i === groups.length - 1;
        const layout = group.querySelector( ".layout" ).value;
        const items = group.querySelectorAll( ".item" );

        for ( const row of items )
        {
            row.querySelector( ".discard" ).hidden = items.length === 1;
            row.querySelector( "span" ).textContent = categoryNames[layout];
            row.querySelector( "label" ).firstChild.nodeValue = layout === "team" ? "Name" : "Title";
            const category = row.querySelectorAll( "input" )[1];
            const reserved = layout === "index" && /^all$/i.test( category.value.trim() );
            category.setCustomValidity( reserved ? "All is reserved for the complete list." : "" );
        }
    }

    clearTimeout( timer );
    // Anchor the preview to the item being edited on a long page.
    //
    const section = document.activeElement?.closest( ".section, #contact-fields" );
    const index = groups.indexOf( section );
    const ids = pageIds( groups.map( group => ( { label: group.querySelector( ".short" ).value.trim() } ) ) );
    pendingView = section?.id === "contact-fields" ? "#contact" : index < 0 ? "" : "#" + ids[index];
    timer = setTimeout( preview, 120 );
}

function displayPreview( visible )
{
    document.body.classList.toggle( "viewing", visible );

    // Finish the last edit before the first tap in the preview can change the page.
    //
    if ( visible )
    {
        preview();
    }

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
    a.href = fileURL();
    a.click();
    setTimeout( () => URL.revokeObjectURL( a.href ), 30000 );
}

async function copyBlocks( format )
{

    if ( !form.reportValidity() )
    {

        return;
    }

    const design = currentDesign();
    const bootstrap = format === "bootstrap";
    const output = bootstrap ? bootstrapMarkup( original, design, byId( "fragment" ).selectedIndex ) : wordpress( design );

    try
    {
        await navigator.clipboard.writeText( output );
        byId( "copied" ).textContent = bootstrap ? "Copied Bootstrap HTML." : "Copied. Paste into the WordPress code editor. Add your image in the Media Library.";
    }
    catch
    {
        byId( "manual" ).hidden = false;
        byId( "markup" ).value = output;
        byId( "markup" ).select();
        byId( "copied" ).textContent = "Copy the selected text manually.";
    }

    byId( "copied" ).scrollIntoView( { block: "nearest" } );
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

// Read the original file locally and confirm the browser can display it before replacing anything.
//
async function chooseImage( event )
{
    const input = event.target;
    const file = input.files[0];
    const row = input.closest( ".item" );

    if ( !file || reading )
    {

        return;
    }

    input.value = "";
    reading = true;
    const buttons = document.querySelectorAll( "#save, #open, #browse, #preset, #choose, #remove, .pick, .clear, .add, #add-section" );
    buttons.forEach( button => button.disabled = true );

    try
    {

        if ( file.size > 5 * 1024 * 1024 || ![ "image/png", "image/jpeg", "image/webp" ].includes( file.type ) )
        {
            throw new Error( "Unsupported image." );
        }

        const image = new Image();
        image.src = await readImage( file );
        await image.decode();

        if ( row )
        {
            setPicture( row, image.src );
            row.querySelector( ".artwork label input" ).focus();
        }

        else
        {
            artwork = image.src;

            if ( byId( "hero" ).value === "type" )
            {
                byId( "hero" ).value = "split";
            }

            byId( "remove" ).hidden = false;
            byId( "description" ).hidden = false;
            byId( "alt" ).value = "";
            byId( "alt" ).focus();
        }

        refresh();
    }
    catch
    {
        statusLine.textContent = "Choose a valid PNG, JPEG or WebP up to 5 MB. Your previous image is unchanged.";
        statusLine.scrollIntoView( { block: "center" } );
    }
    finally
    {
        reading = false;
        buttons.forEach( button => button.disabled = false );
    }
}

function setPicture( row, src, alt = "" )
{
    const image = row.querySelector( "img" );
    image.hidden = row.querySelector( ".artwork label" ).hidden = row.querySelector( ".clear" ).hidden = !src;
    row.querySelector( ".artwork label input" ).value = alt;
    row.querySelector( ".pick" ).textContent = src ? "Replace image" : "Add image";

    if ( src )
    {
        image.src = src;
    }

    else
    {
        image.removeAttribute( "src" );
    }
}

// Jump straight to the matching fields and keep the preview on the same page.
//
function jumpToPage( index )
{
    const groups = byId( "sections" ).children;
    const target = index === 0 ? byId( "headline" ) : index > groups.length ?
        byId( "contactTitle" ) : groups[index - 1].querySelector( ".title" );
    target.focus( { preventScroll: true } );
    ( target.closest( "fieldset" ) || target ).scrollIntoView( { block: "start" } );
    refresh();
}

function updatePages( groups )
{
    const labels = [ "Home", ...groups.map( group =>
        group.querySelector( ".short" ).value.trim() || group.querySelector( ".title" ).value.trim() || "Untitled" ), "Contact" ];
    const fragment = byId( "fragment" );
    const previous = fragment.selectedIndex;
    fragment.replaceChildren( ...labels.map( ( label, i ) => new Option( label, i ) ) );
    fragment.selectedIndex = previous >= 0 && previous < labels.length ? previous : 0;
    const jump = byId( "jump" );
    jump.replaceChildren( new Option( "Choose page", "" ), ...labels.map( ( label, i ) => new Option( label, i ) ) );
}

function connectPages()
{
    const dialog = byId( "new" );
    byId( "add-page" ).addEventListener( "click", () => dialog.showModal() );
    byId( "cancel-page" ).addEventListener( "click", () => dialog.close() );
    byId( "contact-jump" ).addEventListener( "click", () =>
    {
        dialog.close();
        jumpToPage( byId( "sections" ).children.length + 1 );
    } );
    byId( "jump" ).addEventListener( "change", event =>
    {

        if ( event.target.value !== "" )
        {
            jumpToPage( Number( event.target.value ) );
        }
    } );

    for ( const pattern of Object.values( pages ) )
    {
        const button = document.createElement( "button" );
        button.type = "button";
        button.textContent = pattern.label;
        button.addEventListener( "click", () =>
        {
            dialog.close();
            addSectionEditor( withPictures( pattern, pictures ) );
            jumpToPage( byId( "sections" ).children.length );
        } );
        byId( "patterns" ).append( button );
    }

    byId( "separate" ).addEventListener( "click", offerPages );
    byId( "done" ).addEventListener( "click", () => byId( "downloads" ).close() );
    byId( "bootstrap" ).addEventListener( "click", () => copyBlocks( "bootstrap" ) );
}

function connect()
{
    connectPages();
    form.addEventListener( "submit", save );
    form.addEventListener( "invalid", () => document.body.classList.remove( "viewing" ), true );
    form.addEventListener( "input", event =>
    {

        if ( event.target.type !== "file" && ![ "jump", "fragment" ].includes( event.target.id ) )
        {
            refresh();
        }
    } );

    for ( const button of document.querySelectorAll( "[data-jump]" ) )
    {
        button.addEventListener( "click", () =>
        {
            const target = byId( button.dataset.jump );
            target.focus( { preventScroll: true } );

            if ( target.id === "preset" )
            {
                form.scrollTop = 0;
            }

            else
            {
                target.scrollIntoView( { block: "center" } );
            }
        } );
    }

    byId( "open" ).addEventListener( "click", () => byId( "saved" ).click() );
    byId( "saved" ).addEventListener( "change", openSavedPage );
    byId( "preset" ).addEventListener( "change", () => changePreset( byId( "preset" ).value ) );
    byId( "add-section" ).addEventListener( "click", () =>
    {
        addSectionEditor( { heading: "New section", layout: "cards", items: [ [ "New item" ] ] } ).focus();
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
    connectPreview();
}

function connectPreview()
{
    // Covers the transition from a phone layout to side-by-side editing on a wider screen.
    //
    const observer = new ResizeObserver( preview );
    observer.observe( frame );
    byId( "show" ).addEventListener( "click", () => displayPreview( true ) );
    byId( "edit" ).addEventListener( "click", () => displayPreview( false ) );

    // Firefox can omit the click after a tap inside the isolated preview.
    //
    byId( "edit" ).addEventListener( "touchend", event =>
    {
        const touch = event.changedTouches[0];

        if ( !event.touches.length && document.elementFromPoint( touch.clientX, touch.clientY ) === event.currentTarget )
        {
            event.preventDefault();
            displayPreview( false );
        }
    } );

    connectWidths();
}

function connectWidths()
{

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

// Some static hosts answer a missing asset with their home page and a successful status.
// Retry once without the cached response. Never embed an error page in a saved design.
//
async function source( path, retry = true )
{

    try
    {
        const response = await fetch( path, { cache: retry ? "default" : "reload" } );
        const type = response.headers.get( "content-type" ) || "";

        if ( !response.ok || ( !path.endsWith( ".html" ) && type.startsWith( "text/html" ) ) )
        {
            throw new Error( "Starter file unavailable." );
        }

        if ( path.endsWith( ".webp" ) )
        {
            const picture = new Image();
            const data = await response.arrayBuffer();
            picture.src = await readImage( new Blob( [ data ], { type: "image/webp" } ) );
            await picture.decode();

            return picture.src;
        }

        return await response.text();
    }
    catch ( error )
    {

        if ( retry )
        {

            return source( path, false );
        }

        throw error;
    }
}

async function start()
{

    if ( location.protocol === "file:" )
    {
        throw new Error( "Use a local web server." );
    }

    const [ html, css, js, image, coast ] = await Promise.all( [
        source( "page.html" ), source( "../starter/rif.css" ), source( "../starter/rif.js" ),
        source( "../assets/launch.webp" ), source( "../assets/inlet.webp" )
    ] );
    const page = new DOMParser().parseFromString( html, "text/html" );
    const style = page.createElement( "style" );
    style.textContent = css;
    page.querySelector( "link[rel=stylesheet]" ).replaceWith( style );
    page.querySelector( "script" ).remove();
    const script = page.createElement( "script" );
    script.textContent = js;
    page.body.append( script );
    images.rocket = { image, small: "../assets/launch.webp", alt: page.querySelector( "img" ).alt };
    images.coast = { image: coast, small: "../assets/inlet.webp", alt: "A red cabin beside a forested inlet" };
    images.press = { small: "../assets/press.webp" };
    pictures.coast = images.coast.image;
    pictures.rocket = images.rocket.image;

    // Embed each local example picture once in memory. No requests are needed after editing begins.
    //
    await Promise.all( [ "press", "eve", "kai", "maya" ].map( async ( key, i ) =>
    {
        const path = i === 0 ? images.press.small : "../assets/portrait-" + i + ".webp";
        pictures[key] = await source( path );
    } ) );
    original = page;
    prepareGallery();
    connect();
    const options = new URLSearchParams( location.search );
    const key = options.get( "template" );
    changePreset( Object.hasOwn( templates, key ) ? key : "portfolio" );

    if ( options.get( "mode" ) === "app" )
    {
        byId( "mode" ).value = "app";
        refresh();
    }

    const target = options.get( "page" );
    const position = Array.from( byId( "jump" ).options ).findIndex( option =>
        option.textContent.toLowerCase() === target );

    if ( position > 0 && !byId( "library" ).open )
    {
        jumpToPage( position - 1 );
    }

    for ( const id of [ "save", "copy", "open", "bootstrap", "separate" ] )
    {
        byId( id ).disabled = false;
    }
}

start().catch( () =>
{
    const link = document.createElement( "a" );
    const local = location.protocol === "file:";
    link.href = local ? "https://responsive-starter.brettalton-web-tools-review.pages.dev/builder/" : location.href;
    link.textContent = local ? "Open the online builder" : "Reload the builder";

    if ( !local )
    {
        link.addEventListener( "click", event =>
        {
            event.preventDefault();
            location.reload();
        } );
    }

    statusLine.replaceChildren( "Some starter files could not load. ", link, local ? " or run a static server in the project folder." : "." );
    form.prepend( statusLine );
} );
