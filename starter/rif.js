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

    document.querySelectorAll( ".rif [data-estimate]" ).forEach( enhanceEstimate );
    document.querySelectorAll( ".rif [data-menu]" ).forEach( enhanceMenu );
    document.querySelectorAll( ".rif [data-catalogue]" ).forEach( enhanceList );
} )();
