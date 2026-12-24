"use strict";

// Each published file gets one heading, one view and links to neighbouring files.
//
function siteFiles( original, design )
{
    const site = composePage( original, design );
    const home = site.createElement( "a" );
    home.href = "#home";
    home.textContent = "Home";
    site.querySelector( "#links" ).prepend( home );
    const panels = Array.from( site.querySelectorAll( "main > section" ) );
    const filenames = new Map( panels.map( panel =>
        [ "#" + panel.id, panel.id === "home" ? "index.html" : panel.id + ".html" ] ) );

    return panels.map( panel =>
    {
        const page = site.cloneNode( true );
        const section = page.getElementById( panel.id );
        const filename = filenames.get( "#" + panel.id );
        const title = section.querySelector( "h1, h2" );
        page.body.dataset.collection = design.key;
        delete page.body.dataset.rifTemplate;
        page.body.dataset.mode = "files";
        page.querySelector( "main" ).replaceChildren( section );

        if ( panel.id !== "home" )
        {
            const heading = page.createElement( "h1" );
            heading.textContent = title.textContent;
            heading.id = title.id || "heading-" + panel.id;
            title.replaceWith( heading );
            page.title = heading.textContent + " | " + design.name;
            page.querySelector( "meta[name=description]" ).content =
                section.querySelector( "p" )?.textContent || page.title;
        }

        for ( const link of page.querySelectorAll( "a[href^='#']" ) )
        {
            const target = filenames.get( link.getAttribute( "href" ) );

            if ( target )
            {
                link.setAttribute( "href", target );

                if ( target === filename && link.closest( "nav" ) )
                {
                    link.setAttribute( "aria-current", "page" );
                }
            }
        }

        return { filename, html: "<!doctype html>\n" + page.documentElement.outerHTML };
    } );
}

// Offer individual files everywhere and a single folder write in supporting browsers.
//
function offerPages()
{

    if ( !form.reportValidity() || reading )
    {

        return;
    }

    const dialog = byId( "downloads" );
    const list = byId( "files" );
    list.replaceChildren();
    byId( "result" ).textContent = "";
    const files = siteFiles( original, currentDesign() );

    for ( const { filename, html } of files )
    {
        const link = document.createElement( "a" );
        link.download = link.textContent = filename;
        link.href = URL.createObjectURL( new Blob( [ html ], { type: "text/html;charset=utf-8" } ) );
        list.append( link );
    }

    const folder = byId( "folder" );
    const links = Array.from( list.children );
    folder.hidden = typeof window.showDirectoryPicker !== "function";
    folder.onclick = () => writeFolder( files );
    dialog.addEventListener( "close", () =>
    {

        for ( const link of links )
        {
            URL.revokeObjectURL( link.href );
            link.remove();
        }

        if ( !dialog.open )
        {
            folder.onclick = null;
        }
    }, { once: true } );
    dialog.showModal();
}

async function writeFolder( files )
{
    const status = byId( "result" );
    const folder = byId( "folder" );
    folder.disabled = true;
    let saved = 0;

    try
    {
        const directory = await window.showDirectoryPicker( { mode: "readwrite" } );

        for await ( const name of directory.keys() )
        {

            if ( name !== ".DS_Store" )
            {
                status.textContent = "Choose an empty folder so existing files stay untouched.";

                return;
            }
        }

        for ( const file of files )
        {
            const entry = await directory.getFileHandle( file.filename, { create: true } );
            const writer = await entry.createWritable();
            await writer.write( file.html );
            await writer.close();
            saved++;
        }

        status.textContent = "Saved " + saved + " pages. Open index.html to try the site.";
    }
    catch ( error )
    {
        status.textContent = error.name === "AbortError" ? "Cancelled." :
            "Saved " + saved + " pages. Download any remaining files individually.";
    }
    finally
    {
        folder.disabled = false;
    }
}

// Translate the content into Bootstrap 5 markup for a host that already supplies the CSS.
//
function bootstrapMarkup( original, design, index )
{
    const page = composePage( original, design );
    const block = page.querySelectorAll( "main > section" )[index];
    const output = page.createElement( "section" );
    output.className = "container py-5";
    const title = page.createElement( "h2" );
    title.className = "display-5 mb-4";
    title.textContent = block.querySelector( "h1, h2" ).textContent;
    output.append( title );
    const intro = block.querySelector( ":scope > p, .stack > p" );

    if ( intro )
    {
        intro.className = "lead mb-4";
        output.append( intro );
    }

    const list = block.querySelector( "ul" );

    if ( list )
    {
        const grid = page.createElement( "div" );
        grid.className = block.dataset.layout === "about" ? "row row-cols-1 g-4" : "row row-cols-1 row-cols-md-3 g-4";

        for ( const item of list.children )
        {
            const column = page.createElement( "article" );
            column.className = "col";
            const image = item.querySelector( "img" );

            if ( image )
            {
                image.className = "img-fluid mb-3";
                column.append( image );
            }

            const name = page.createElement( "h3" );
            name.className = "h4";
            name.append( item.querySelector( "a, strong" ) );
            column.append( name );
            const caption = item.querySelector( "span" );

            if ( caption.textContent )
            {
                caption.className = "d-block text-body-secondary mb-2";
                column.append( caption );
            }

            const description = item.querySelector( "p" );

            if ( description )
            {
                column.append( description );
            }

            grid.append( column );
        }

        output.append( grid );
    }

    else if ( block.id === "contact" )
    {
        const details = block.querySelector( "dl" );

        if ( details )
        {
            details.className = "row";

            for ( const field of details.children )
            {
                field.className = field.matches( "dt" ) ? "col-sm-3" : "col-sm-9";
                delete field.dataset.field;
            }

            output.append( details );
        }

        const action = block.querySelector( ":scope > a" );
        action.className = "btn btn-primary";
        output.append( action );
    }

    else
    {
        const picture = block.querySelector( "img" );

        if ( picture )
        {
            picture.className = "img-fluid";
            output.append( picture );
        }
    }

    return output.outerHTML;
}
