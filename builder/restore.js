"use strict";

// Only extract data from the inert template. Never reuse the imported page or its scripts.
//
function restoreDesign( html )
{
    const template = document.createElement( "template" );
    template.innerHTML = html.replace( "<body ", "<div data-page " ).replace( "</body>", "</div>" );
    const body = template.content.querySelector( "[data-page][data-rif-template]" );

    if ( !body || !Object.hasOwn( templates, body.dataset.rifTemplate ) )
    {
        throw new Error( "Unrecognised page." );
    }

    function picture( image )
    {
        const src = image?.getAttribute( "src" ) || "";

        if ( src && !/^data:image\/(?:jpeg|webp|png);base64,[a-z0-9+/]+=*$/i.test( src ) )
        {
            throw new Error( "Expected an embedded picture." );
        }

        return src;
    }

    function choice( select, value )
    {

        if ( !Array.from( select.options ).some( option => option.value === value ) )
        {
            throw new Error( "Unknown design option." );
        }

        return value;
    }

    function item( row )
    {
        const photo = row.querySelector( "img" );

        return [
            row.querySelector( "strong" ).textContent,
            row.querySelector( "span" ).textContent,
            row.querySelector( "p" )?.textContent || "",
            webLink( row.querySelector( "a" )?.getAttribute( "href" ) ),
            photo?.alt || "", picture( photo )
        ];
    }

    function sectionData( block )
    {
        const items = Array.from( block.querySelectorAll( "li" ), item );

        if ( !items.length )
        {
            throw new Error( "Missing section items." );
        }

        return {
            label: block.dataset.label || "",
            summary: block.querySelector( ":scope > p" )?.textContent || "",
            heading: block.querySelector( "h2" ).textContent,
            layout: choice( byId( "section" ).content.querySelector( ".layout" ), block.dataset.layout ),
            items
        };
    }

    const [ first, ...extra ] = Array.from( body.querySelectorAll( "[data-catalogue]" ), sectionData );
    const accent = body.style.getPropertyValue( "--accent" ).trim();

    if ( !first || !Object.values( colours ).includes( accent ) )
    {
        throw new Error( "Incomplete page." );
    }

    const image = body.querySelector( ".lead img" );

    return {
        ...first, extra, accent, key: body.dataset.rifTemplate,
        name: body.querySelector( "#brand" ).textContent,
        headline: body.querySelector( "h1" ).textContent,
        intro: body.querySelector( ".lead p" ).textContent,
        email: body.querySelector( "#contact a" ).textContent,
        contactTitle: body.querySelector( "#contact h2" ).textContent,
        invitation: body.querySelector( "#contact p" )?.textContent,
        location: body.querySelector( "#contact [data-field=location]" )?.textContent,
        directions: webLink( body.querySelector( "#contact :is([data-field=location], [data-field=directions]) a" )?.getAttribute( "href" ) ),
        hours: body.querySelector( "#contact [data-field=hours]" )?.textContent,
        phone: body.querySelector( "#contact [data-field=phone]" )?.textContent,
        hero: choice( byId( "hero" ), body.querySelector( ".lead" ).dataset.hero ),
        mode: choice( byId( "mode" ), body.dataset.mode ),
        measure: choice( byId( "measure" ), body.dataset.measure ),
        face: choice( byId( "face" ), body.dataset.face ),
        space: choice( byId( "space" ), body.dataset.space ),
        image: picture( image ), alt: image?.alt || ""
    };
}

async function openSavedPage()
{
    const file = byId( "saved" ).files[0];

    if ( !file )
    {

        return;
    }

    byId( "saved" ).value = "";

    try
    {
        const data = restoreDesign( await file.text() );
        const select = byId( "preset" );
        const key = "opened-" + select.length;
        select.add( new Option( "Opened · " + data.name, key ) );
        drafts.set( key, data );
        changePreset( key );
        byId( "restore" ).textContent = "Opened a new copy. Save HTML to keep your edits.";
    }
    catch
    {
        byId( "restore" ).textContent = "Choose an HTML file saved by this RIF builder. Your current page is unchanged.";
    }
}
