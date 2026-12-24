import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

// Generate real source pages with the same composer as Save separate pages.
//
async function examples( browser )
{
    const page = await browser.newPage();
    const template = await readFile( "builder/page.html", "utf8" );

    for ( const source of [ "library", "sites", "compose", "export" ] )
    {
        await page.addScriptTag( { path: "builder/" + source + ".js" } );
    }

    return page.evaluate( html =>
    {
        const original = new DOMParser().parseFromString( html.replaceAll( '"../', '"../../' ), "text/html" );
        const pictures = {
            press: "../../assets/press.webp", rocket: "../../assets/launch.webp", coast: "../../assets/inlet.webp",
            eve: "../../assets/portrait-1.webp", kai: "../../assets/portrait-2.webp", maya: "../../assets/portrait-3.webp"
        };

        // Indent structural elements in the source examples without breaking inline text.
        //
        function format( source )
        {
            const doc = new DOMParser().parseFromString( source, "text/html" );

            function indent( parent, level )
            {

                if ( !parent.matches( "html, head, body, header, div, nav, main, section, ul, li, dl" ) )
                {

                    return;
                }

                const children = Array.from( parent.children );
                const line = "\n" + "    ".repeat( level );
                parent.replaceChildren();

                for ( const child of children )
                {
                    indent( child, level + 1 );
                    parent.append( line + "    ", child );
                }

                parent.append( line );
            }

            indent( doc.documentElement, 0 );

            return "<!doctype html>\n" + doc.documentElement.outerHTML + "\n";
        }

        return Object.keys( sets ).flatMap( key =>
            siteFiles( original, siteDesign( key, pictures ) ).map( file =>
                ( { key, filename: file.filename, html: format( file.html ) } ) ) );
    }, template );
}

// Checking the committed output also protects people who open the examples without Node.
//
async function publishExamples()
{
    const browser = await chromium.launch( { channel: "chrome" } );

    try
    {

        for ( const { key, filename, html } of await examples( browser ) )
        {
            const folder = "sites/" + key;
            const path = folder + "/" + filename;

            if ( process.argv.includes( "--check" ) )
            {

                if ( await readFile( path, "utf8" ) !== html )
                {
                    throw new Error( "Regenerate " + path + " with npm run examples." );
                }
            }

            else
            {
                await mkdir( folder, { recursive: true } );
                await writeFile( path, html );
            }
        }
    }
    finally
    {
        await browser.close();
    }
}

await publishExamples();
