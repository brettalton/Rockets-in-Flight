"use strict";

// The same document builder powers the gallery, responsive preview and file download.
//
function contactURL( email )
{

    return "mailto:" + encodeURIComponent( email.trim() ).replace( "%40", "@" );
}

function webLink( href )
{
    try
    {
        const address = new URL( href );

        return [ "http:", "https:" ].includes( address.protocol ) ? address.href : "";
    }
    catch
    {

        return "";
    }
}

function makeItem( page, [ title, caption, description, href, alt, src ] )
{
    const item = page.createElement( "li" );
    const label = page.createElement( "strong" );
    const meta = page.createElement( "span" );
    label.textContent = title;
    meta.textContent = caption || "";
    item.className = "row";

    if ( src )
    {
        const image = page.createElement( "img" );
        image.src = src;
        image.alt = alt || "";
        image.loading = "lazy";
        item.append( image );
    }


    const address = webLink( href );

    if ( address )
    {
        const link = page.createElement( "a" );
        link.href = address;
        link.append( label );
        item.append( link );
    }

    else
    {
        item.append( label );
    }

    item.append( meta );

    if ( description )
    {
        const detail = page.createElement( "p" );
        detail.textContent = description;
        item.append( detail );
    }

    return item;
}

function addSection( page, sample, link, section, index )
{
    const block = sample.cloneNode( true );
    const title = block.querySelector( "h2" );
    const nav = link.cloneNode();
    const list = block.querySelector( "ul" );
    block.id = index === 0 ? "catalogue" : "part-" + ( index + 1 );
    block.dataset.layout = section.layout;
    title.id = "heading-" + block.id;
    title.textContent = section.heading;
    block.setAttribute( "aria-labelledby", title.id );
    nav.textContent = section.heading;
    nav.href = "#" + block.id;
    link.before( nav );
    list.replaceChildren();

    for ( const data of section.items )
    {
        list.append( makeItem( page, data ) );
    }

    if ( section.layout !== "index" )
    {
        block.querySelector( ".filters" ).remove();
    }

    sample.before( block );
}

// Treat entered content as text, never as HTML or an inline script.
//
function pageHTML( original, design )
{
    const page = original.cloneNode( true );
    const select = selector => page.querySelector( selector );
    page.title = design.name;
    select( "#brand" ).textContent = design.name;
    select( "h1" ).textContent = design.headline;
    select( ".lead p" ).textContent = design.intro;
    select( "meta[name=description]" ).content = design.intro;
    select( ".button" ).textContent = design.heading + " →";
    page.body.dataset.rifTemplate = design.key;
    select( "#contact a" ).href = contactURL( design.email );
    select( "#contact a" ).textContent = design.email;
    page.body.style.setProperty( "--accent", design.accent );
    page.body.dataset.face = design.face;
    page.body.dataset.space = design.space;
    page.body.dataset.measure = design.measure || "normal";
    page.body.dataset.mode = design.mode || "page";
    select( ".lead" ).dataset.hero = design.hero;
    select( ".lead" ).id = "home";

    if ( design.image && design.hero !== "type" )
    {
        select( "img" ).src = design.image;
        select( "img" ).alt = design.alt || "";
    }

    else
    {
        select( "img" ).remove();
    }

    const sample = select( "#catalogue" );
    const link = select( "nav a" );
    [ design, ...design.extra ].forEach( ( section, index ) => addSection( page, sample, link, section, index ) );
    sample.remove();
    link.remove();

    return "<!doctype html>\n" + page.documentElement.outerHTML;
}

// Standard editable text blocks also work when a host supplies its own styles.
//
function wordpress( design )
{
    const encode = value =>
    {
        const node = document.createElement( "span" );
        node.textContent = value;

        return node.innerHTML;
    };
    const heading = value => '<!-- wp:heading -->\n<h2 class="wp-block-heading">' + encode( value ) + "</h2>\n<!-- /wp:heading -->";
    const paragraph = html => "<!-- wp:paragraph -->\n<p>" + html + "</p>\n<!-- /wp:paragraph -->";
    const blocks = [ heading( design.headline ), paragraph( encode( design.intro ) ) ];

    for ( const section of [ design, ...design.extra ] )
    {
        blocks.push( heading( section.heading ) );

        for ( const [ title, caption, description, href ] of section.items )
        {
            const anchor = document.createElement( "a" );
            anchor.href = webLink( href );
            anchor.textContent = title;
            const text = webLink( href ) ? anchor.outerHTML : "<strong>" + encode( title ) + "</strong>";
            blocks.push( paragraph( text + ( caption ? " · " + encode( caption ) : "" ) ) );

            if ( description )
            {
                blocks.push( paragraph( encode( description ) ) );
            }
        }
    }

    blocks.push( paragraph( '<a href="' + contactURL( design.email ) + '">' + encode( design.name ) +
        " · " + encode( design.email ) + "</a>" ) );

    return blocks.join( "\n\n" );
}
