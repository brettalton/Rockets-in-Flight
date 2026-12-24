// Optional enhancements are scoped per instance. Links and list items start visible.
//
( () =>
{
    "use strict";

    function enhanceMenu( header )
    {
        const button = header.querySelector( "button[aria-controls]" );
        const links = header.querySelector( "nav" );
        const compact = matchMedia( "(max-width: 38rem)" );

        if ( !button || !links || links.id !== button.getAttribute( "aria-controls" ) )
        {

            return;
        }

        function toggle( open )
        {
            button.hidden = !compact.matches;
            button.setAttribute( "aria-expanded", String( open ) );
            links.hidden = compact.matches && !open;
        }

        button.addEventListener( "click", () => toggle( links.hidden ) );
        compact.addEventListener( "change", () => toggle( false ) );
        links.addEventListener( "click", event =>
        {

            if ( event.target.closest( "a" ) )
            {
                toggle( false );
            }
        } );
        header.addEventListener( "keydown", event =>
        {

            if ( compact.matches && event.key === "Escape" && !links.hidden )
            {
                toggle( false );
                button.focus();
            }
        } );
        toggle( false );
    }

    // Derive the filters from the rows so a plain HTML edit cannot leave stale buttons.
    //
    function enhanceList( section )
    {
        const bar = section.querySelector( ".filters" );
        const items = Array.from( section.querySelectorAll( "li" ) );
        const group = item => item.querySelector( "span" )?.textContent.trim();
        const groups = new Set( items.map( group ) );

        if ( !bar || groups.size < 2 || groups.has( undefined ) || groups.has( "" ) )
        {

            return;
        }

        for ( const category of [ null, ...groups ] )
        {
            const option = document.createElement( "button" );
            option.type = "button";
            option.textContent = category ?? "All";
            option.setAttribute( "aria-pressed", String( category === null ) );
            option.addEventListener( "click", () =>
            {

                for ( const button of bar.children )
                {
                    button.setAttribute( "aria-pressed", String( button === option ) );
                }

                for ( const item of items )
                {
                    item.hidden = category !== null && group( item ) !== category;
                }
            } );
            bar.append( option );
        }

        bar.hidden = false;
    }

    // Use the browser's decimal and step validation before showing an amount.
    //
    function enhanceEstimate( form )
    {
        const { hours, rate } = form.elements;
        const total = form.querySelector( "output" );
        const currency = form.dataset.estimate;

        if ( !hours || !rate || !total || !/^[A-Z]{3}$/.test( currency ) )
        {

            return;
        }

        const money = new Intl.NumberFormat( undefined, { style: "currency", currency, currencyDisplay: "code" } );

        function calculate()
        {
            const amount = hours.valueAsNumber * rate.valueAsNumber;
            total.value = hours.validity.valid && rate.validity.valid && Number.isFinite( amount )
                ? money.format( amount ) : "Enter valid hours and a rate.";
        }

        form.addEventListener( "submit", event => event.preventDefault() );
        form.addEventListener( "input", calculate );
        calculate();
    }

    // A hash URL works on a basic static host and when opening the downloaded file.
    //
    // Keep all views in reading order for print and for visitors without JavaScript.
    //
    function enhanceViews( root )
    {
        const nav = root.querySelector( "[data-menu] nav" );
        const views = Array.from( root.querySelectorAll( "main > section[id]" ) );
        const title = document.title;

        if ( !nav || !views.length )
        {

            return;
        }

        const home = document.createElement( "a" );
        home.href = "#" + views[0].id;
        home.textContent = "Home";
        nav.prepend( home );

        function show( hash, focus )
        {
            const current = views.find( view => "#" + view.id === hash ) || views[0];

            for ( const view of views )
            {
                view.hidden = view !== current;
            }

            for ( const link of nav.querySelectorAll( "a" ) )
            {
                link.removeAttribute( "aria-current" );

                if ( link.getAttribute( "href" ) === "#" + current.id )
                {
                    link.setAttribute( "aria-current", "page" );
                }
            }

            const heading = current.querySelector( "h1, h2" );
            document.title = current === views[0] || !heading ? title : heading.textContent + " | " + title;

            if ( focus && heading )
            {
                heading.tabIndex = -1;
                heading.focus( { preventScroll: true } );
                window.scrollTo( 0, 0 );
            }

            root.querySelector( ".skip" )?.setAttribute( "href", "#" + current.id );
        }

        window.addEventListener( "hashchange", () => show( location.hash, true ) );
        show( root.dataset.preview || location.hash, false );

        return show;
    }

    // A sandboxed preview cannot reliably follow fragment URLs in every browser.
    //
    function previewLinks( root, show )
    {
        function visit( hash )
        {

            if ( show )
            {
                show( hash, true );
            }

            else
            {
                document.getElementById( hash.slice( 1 ) )?.scrollIntoView();
            }
        }

        root.addEventListener( "click", event =>
        {
            const link = event.target.closest( "a" );

            if ( link )
            {
                event.preventDefault();
                const href = link.getAttribute( "href" );

                if ( href.startsWith( "#" ) )
                {
                    visit( href );
                }
            }
        } );

        if ( root.dataset.preview && !show )
        {
            window.addEventListener( "load", () => visit( root.dataset.preview ) );
        }
    }

    for ( const root of document.querySelectorAll( '.rif[data-mode="app"], .rif[data-preview]' ) )
    {
        const show = root.dataset.mode === "app" ? enhanceViews( root ) : null;

        if ( root.hasAttribute( "data-preview" ) )
        {
            previewLinks( root, show );
        }
    }

    document.querySelectorAll( ".rif [data-estimate]" ).forEach( enhanceEstimate );
    document.querySelectorAll( ".rif [data-menu]" ).forEach( enhanceMenu );
    document.querySelectorAll( ".rif [data-catalogue]" ).forEach( enhanceList );
} )();
