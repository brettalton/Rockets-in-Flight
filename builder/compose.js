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

// Keep existing fragment links valid. Short menu names also give new pages readable URLs.
//
function pageIds( sections )
{
    const used = new Set( [ "home", "main", "index", "brand", "links", "contact" ] );

    return sections.map( ( section, i ) =>
    {
        const name = ( section.label || "" ).toLowerCase().replace( /[^a-z0-9]+/g, "-" ).replace( /^-|-$/g, "" );
        const base = name || ( i ? "part-" + ( i + 1 ) : "catalogue" );
        let id = base;
        let suffix = 2;

        while ( used.has( id ) || used.has( "heading-" + id ) )
        {
            id = base + "-" + suffix++;
        }

        used.add( id );
        used.add( "heading-" + id );

        return id;
    } );
}

function addContact( page, design )
{
    const contact = page.querySelector( "#contact" );
    contact.querySelector( "h2" ).textContent = design.contactTitle || "Contact";
    const mail = contact.querySelector( "a" );
    mail.href = contactURL( design.email );
    mail.textContent = design.email;

    if ( !design.invitation && !design.phone && !design.location && !design.hours && !design.directions )
    {

        return;
    }

    contact.className = "details";
    const intro = page.createElement( "p" );
    intro.textContent = design.invitation || "";
    const list = page.createElement( "dl" );

    function pair( label, field, value, destination )
    {

        if ( !value )
        {

            return;
        }

        const term = page.createElement( "dt" );
        const detail = page.createElement( "dd" );
        term.textContent = label;
        detail.dataset.field = field;
        const content = destination ? page.createElement( "a" ) : page.createElement( "span" );

        if ( destination )
        {
            content.href = destination;
        }

        content.textContent = value;
        detail.append( content );
        list.append( term, detail );
    }

    const phone = ( design.phone || "" ).replace( /[^+0-9]/g, "" );
    const map = webLink( design.directions );
    pair( "Email", "email", design.email, mail.href );
    pair( "Location", "location", design.location, map );

    if ( !design.location && map )
    {
        pair( "Map", "directions", "Directions", map );
    }

    pair( "Hours", "hours", design.hours );
    pair( "Telephone", "phone", design.phone, phone ? "tel:" + phone : "" );
    mail.className = "button";
    mail.textContent = "Write an email";
    mail.before( intro, list );
}

function addSection( page, sample, link, section, id )
{
    const block = sample.cloneNode( true );
    const title = block.querySelector( "h2" );
    const nav = link.cloneNode();
    const list = block.querySelector( "ul" );
    block.id = id;
    block.dataset.label = section.label || "";

    if ( section.summary )
    {
        const summary = page.createElement( "p" );
        summary.textContent = section.summary;
        list.before( summary );
    }

    block.dataset.layout = section.layout;
    title.id = "heading-" + block.id;
    title.textContent = section.heading;
    block.setAttribute( "aria-labelledby", title.id );
    nav.textContent = section.label || section.heading;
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
function composePage( original, design )
{
    const page = original.cloneNode( true );
    const select = selector => page.querySelector( selector );
    page.title = design.name;
    select( "#brand" ).textContent = design.name;
    select( "h1" ).textContent = design.headline;
    select( ".lead p" ).textContent = design.intro;
    select( "meta[name=description]" ).content = design.intro;
    const sections = [ design, ...design.extra ];
    const ids = pageIds( sections );
    select( ".button" ).textContent = design.heading + " →";
    select( ".button" ).href = "#" + ids[0];
    page.body.dataset.rifTemplate = design.key;
    addContact( page, design );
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
    sections.forEach( ( section, index ) => addSection( page, sample, link, section, ids[index] ) );
    sample.remove();
    link.remove();

    return page;
}

function pageHTML( original, design )
{

    return "<!doctype html>\n" + composePage( original, design ).documentElement.outerHTML;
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

        if ( section.summary )
        {
            blocks.push( paragraph( encode( section.summary ) ) );
        }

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

    blocks.push( heading( design.contactTitle || "Contact" ) );
    const map = webLink( design.directions );
    const phone = ( design.phone || "" ).replace( /[^+0-9]/g, "" );

    // Serialize links through the browser so punctuation in URLs stays inside the attribute.
    //
    for ( const [ value, href ] of [
        [ design.invitation ], [ design.location || ( map ? "Directions" : "" ), map ],
        [ design.hours ], [ design.phone, phone ? "tel:" + phone : "" ]
    ] )
    {

        if ( value )
        {
            const link = document.createElement( "a" );
            link.textContent = value;
            link.href = href || "";
            blocks.push( paragraph( href ? link.outerHTML : encode( value ) ) );
        }
    }

    blocks.push( paragraph( '<a href="' + contactURL( design.email ) + '">' + encode( design.name ) +
        " · " + encode( design.email ) + "</a>" ) );

    return blocks.join( "\n\n" );
}
