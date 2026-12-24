"use strict";

// Keep layout snippets selectable on file URLs and when clipboard access is denied.
//
async function copyExample( code, status )
{
    try
    {
        await navigator.clipboard.writeText( code.textContent );
        status.textContent = "Copied";
    }
    catch
    {
        const selection = document.getSelection();
        selection.selectAllChildren( code );
        status.textContent = "Text selected. Use your device’s Copy command.";
    }
}

// Keep button labels out of pasted HTML.
//
function addCopyButton( code )
{
    const button = document.createElement( "button" );
    const status = document.createElement( "span" );
    status.setAttribute( "role", "status" );
    button.type = "button";
    button.setAttribute( "aria-label", "Copy example" );
    button.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="6" width="11" height="13" rx="1"/><path d="M6 6V1h12v13h-5"/></svg>';
    button.addEventListener( "click", () => copyExample( code, status ) );
    button.addEventListener( "blur", () =>
    {
        status.textContent = "";
    } );
    code.after( button, status );
}

// Capture the actual markup before rif.js adds its runtime controls.
//
for ( const example of document.querySelectorAll( "[data-example]" ) )
{
    const pre = document.createElement( "pre" );
    const code = document.createElement( "code" );
    code.textContent = example.innerHTML.replace( /^ {16}/gm, "" ).trim();
    pre.append( code );
    example.after( pre );
}

document.querySelectorAll( "pre > code" ).forEach( addCopyButton );
