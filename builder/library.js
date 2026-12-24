"use strict";

// A design is data. The gallery, editor and exported page share the same source.
//
const layouts = {};

function design( key, title, family, appearance, name, headline, intro, heading, items )
{
    const [ hero, layout, face, space, palette, picture ] = appearance.split( " " );
    layouts[key] = {
        title, family, hero, layout, face, space, palette, picture, name, headline, intro,
        email: "hello@example.com", heading, items, extra: []
    };
}

design( "portfolio", "Illustration portfolio", "Creative", "split index display normal rust rocket",
    "North Studio", "Prints for wild places.", "A small illustration studio making posters and maps for the outdoors.",
    "Selected work", [ [ "Orbital trail", "Posters" ], [ "Pacific ridges", "Maps" ] ] );

design( "photo", "Photography", "Creative", "cover stories serif open pine coast",
    "Harbour Press", "Still waters", "A photographic field journal from the inlets of the Pacific Northwest.",
    "Field notes", [ [ "Low tide", "01", "The rocks emerge in the quiet before dawn." ], [ "Blue hour", "02", "A last window of light in the trees." ] ] );

design( "case", "Design case study", "Creative", "reverse steps display open blue rocket",
    "Studio West", "Finding the trail.", "A wayfinding system designed for the light, weather and pace of a mountain park.",
    "The process", [ [ "Listen", "Research", "Walk the routes with visitors." ], [ "Prototype", "Design", "Try the signs at full scale." ], [ "Check", "Testing", "Return after the first snowfall." ] ] );

design( "profile", "Personal profile", "Creative", "center timeline serif normal plum none",
    "Robin Park", "Writer and editor.", "I help independent publishers turn field notes into books.",
    "Experience", [ [ "Freelance editor", "Present", "Natural history and travel essays." ], [ "Associate editor", "Previously", "Quarterly journals and small editions." ] ] );

design( "services", "Studio services", "Business", "type cards display normal blue none",
    "Form Studio", "Design for small teams.", "From a first sketch to a working site. Choose a service and email us for a quote.",
    "Services", [ [ "Brand workshop", "Strategy", "A focused session with your team." ], [ "Logo design", "Identity", "A mark for print and screens." ], [ "Mobile prototype", "Web", "A working layout to test on a phone." ] ] );

design( "pricing", "Pricing plans", "Business", "center prices clean normal pine none",
    "Bench Space", "A desk when you need it.", "Find a workspace for a day, a week or a month. Contact us for availability.",
    "Memberships", [ [ "Day pass", "$25", "A desk for one working day." ], [ "Five visits", "$100", "Use any five weekdays." ], [ "Resident", "$280", "Your own desk for a month." ] ] );

design( "menu", "Restaurant menu", "Business", "center menu serif tight rust none",
    "The Orchard", "Lunch in the valley", "A short menu from our kitchen. Served Tuesday to Saturday from noon.",
    "Lunch", [ [ "Roast squash", "$14", "Sage, toasted seeds and cultured cream." ], [ "Orchard salad", "$16", "Fresh apple, endive and toasted walnuts." ], [ "Pear tart", "$9", "Vanilla custard and almond pastry." ] ] );

design( "stay", "Holiday rental", "Business", "reverse cards serif open pine coast",
    "Cove House", "A room by the inlet.", "A quiet cabin for two. Send us your dates to check availability.",
    "Your stay", [ [ "The cabin", "Sleeps two", "A loft bedroom and a kitchen facing the water." ], [ "The shore", "On foot", "Follow the cedar path to the beach." ], [ "Arrival", "After 3 pm", "Check in at the desk by the dock." ] ] );

design( "event", "Event programme", "Gatherings", "split timeline display normal rust rocket",
    "Print Club", "Open studio day.", "Join us on 8 May at the print studio. Email us to reserve a seat.",
    "Schedule", [ [ "Studio tour", "10:00", "Meet at the front desk." ], [ "Screen printing", "13:00", "Pull a two-colour print by hand." ], [ "Open critique", "16:00", "Bring a work in progress." ] ] );

design( "workshop", "Workshop", "Gatherings", "center steps clean normal plum none",
    "Type School", "Set your first book.", "A practical three-part class for designers working with long documents.",
    "Lessons", [ [ "Measure", "45 min", "Choose page size, margins and columns." ], [ "Compose", "60 min", "Build a hierarchy and type scale." ], [ "Proof", "30 min", "Check a printed spread." ] ] );

design( "invitation", "Invitation", "Gatherings", "cover menu serif open pine coast",
    "Mira & Sam", "By the water", "Join us at the boathouse on 18 July. Please reply by email with any dietary requests.",
    "The day", [ [ "Ceremony", "3 pm", "Meet on the lawn by the pier." ], [ "Dinner", "6 pm", "The long table inside the boathouse." ] ] );

design( "community", "Community group", "Gatherings", "type cards clean normal pine none",
    "Shared Ground", "Grow a garden together.", "A neighbourhood garden where anyone can learn to grow food.",
    "Get involved", [ [ "Join a work party", "Saturdays", "Bring gloves and a water bottle." ], [ "Swap seeds", "Monthly", "Trade labelled seeds at the shed." ], [ "Teach a skill", "Any time", "Email us a short idea for a class." ] ] );

design( "journal", "Editorial journal", "Publishing", "split stories serif normal pine coast",
    "Soundings", "Notes from the coast.", "Dispatches about the people and places along a working waterfront.",
    "Latest stories", [ [ "A map of sounds", "Field notes", "A morning listening at the ferry landing." ], [ "Building the skiff", "Interviews", "Inside a family boatyard." ] ] );

design( "podcast", "Podcast", "Publishing", "type timeline display tight plum none",
    "Second Proof", "Conversations about print.", "A series about the decisions behind the books we read.",
    "Episodes", [ [ "Cover to cover", "Episode 03", "How a dust jacket finds its voice." ], [ "On paper", "Episode 02", "Choosing stock for an illustrated essay." ], [ "First edition", "Episode 01", "The first hundred copies." ] ] );

design( "resources", "Resource directory", "Publishing", "type index clean tight blue none",
    "Design Shelf", "Tools for the web.", "Browse useful references by subject. Pick a resource to open the guide.",
    "Resources", [ [ "CSS layout", "Design", "", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout" ], [ "Accessible forms", "Access", "", "https://www.w3.org/WAI/tutorials/forms/" ], [ "Colour contrast", "Design", "", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" ] ] );

design( "product", "Product overview", "Product", "reverse cards display normal plum rocket",
    "Proof Desk", "Review a design together.", "Collect feedback on a draft before you send it to print.",
    "Features", [ [ "Compare", "Design", "View two revisions side by side." ], [ "Annotate", "Review", "Attach a note to the exact detail." ], [ "Approve", "Delivery", "Record who signed off." ] ] );

design( "guide", "Getting started", "Product", "type steps clean tight blue none",
    "Starter guide", "Publish your first page.", "Begin with an editable template and finish with a single local file.",
    "Instructions", [ [ "Choose a template", "01", "Pick the arrangement closest to your project." ], [ "Replace the examples", "02", "Add your own words, links and image." ], [ "Save your page", "03", "Open the HTML file and test the links." ] ] );

design( "releases", "Release notes", "Product", "type timeline clean tight rust none",
    "Map Desk", "Release notes", "Updates for the route planner, starting with the newest release.",
    "Changes", [ [ "Offline maps", "v1.2", "Save a route for use away from a connection." ], [ "Print layouts", "v1.1", "Fit a map to a single page." ], [ "First release", "v1.0", "Create and share a route." ] ] );

// Some projects need more than a list. Each starting section can be moved or removed.
//
function section( key, heading, layout, items )
{
    layouts[key].extra.push( { heading, layout, items } );
}

section( "menu", "Drinks", "menu", [
    [ "Apple shrub", "$6", "Orchard fruit, cider vinegar and soda." ],
    [ "Mint tea", "$4", "Fresh leaves from our kitchen garden." ]
] );

section( "event", "Getting here", "cards", [
    [ "By bike", "Courtyard", "Leave your bike at the covered racks." ],
    [ "Step-free entrance", "East door", "Follow the level path from the bus stop." ]
] );

section( "pricing", "Included", "cards", [
    [ "Meeting room", "By reservation", "One hour per visit." ],
    [ "Coffee bar", "All day", "Local coffee and a selection of teas." ]
] );

section( "workshop", "What to bring", "cards", [
    [ "Your manuscript", "Digital", "A chapter or a short piece of writing." ],
    [ "A favourite book", "Print", "Choose one with a layout you love." ]
] );

section( "product", "How it works", "steps", [
    [ "Start a review", "Designer", "Choose a proof and describe the decisions you need." ],
    [ "Invite the team", "Reviewer", "Collect changes in one place." ],
    [ "Send to print", "Producer", "Save the approved version with the job." ]
] );

section( "product", "Plans", "prices", [
    [ "Solo", "$8", "One designer per month." ], [ "Studio", "$32", "Five designers per month." ]
] );

section( "case", "Field interviews", "quotes", [
    [ "I found the trailhead from the bus stop.", "First-time visitor" ],
    [ "The new markers are visible even in the fog.", "Trail volunteer" ]
] );

section( "stay", "Rates", "prices", [
    [ "Weeknight", "$140", "Sunday through Thursday." ], [ "Weekend", "$180", "Friday and Saturday." ]
] );

section( "journal", "Reading list", "index", [
    [ "Tidal atlas", "Maps" ], [ "A year on the pier", "Essays" ], [ "The island ferry routes", "Maps" ]
] );

section( "photo", "Prints", "menu", [
    [ "Small print", "$35", "8 × 10 inches on matte paper." ],
    [ "Large print", "$80", "16 × 20 inches on cotton rag." ]
] );
