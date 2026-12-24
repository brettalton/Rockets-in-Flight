"use strict";

// A page can start in a complete site or join any existing design.
//
const pages = {
    about: {
        label: "About", heading: "About the studio", layout: "about",
        items: [
            [ "Where we started", "", "Our first studio was a shared room with one printing press. We learnt our craft making gig posters for the hall down the street.", "", "A sunny print workshop with a red landscape poster", "press" ],
            [ "How we work", "", "We sketch together, mix our inks by hand and send a paper proof before the full print run." ]
        ]
    },
    team: {
        label: "Team", heading: "Our team", layout: "team",
        summary: "Meet the designers, makers and storytellers behind our printed work.",
        items: [
            [ "Eve Turner", "Art director", "Leads the studio and works with clients from the first brief to the final proof.", "", "Eve Turner", "eve" ],
            [ "Kai Mori", "Printmaker", "Runs the press, mixes our spot colours and teaches the Saturday workshops.", "", "Kai Mori", "kai" ],
            [ "Maya Clarke", "Illustrator", "Draws the characters and landscapes in our books, posters and packaging.", "", "Maya Clarke", "maya" ]
        ]
    },
    work: {
        label: "Work", heading: "Selected work", layout: "stories",
        items: [
            [ "Night launch", "Illustration", "A three-colour poster for a summer evening at the observatory.", "", "A rocket and the setting sun", "rocket" ],
            [ "At the inlet", "Publishing", "A coastal field guide for visitors arriving by water.", "", "A cabin on a forested inlet", "coast" ]
        ]
    },
    services: {
        label: "Services", heading: "How we can help", layout: "cards",
        items: [
            [ "Design sprint", "Five days", "Take one idea from a sketch to a working prototype." ],
            [ "Site review", "Two days", "Find where visitors get stuck and put the most useful fixes first." ],
            [ "Design systems", "Four weeks", "Give your team a consistent set of layouts and components." ]
        ]
    },
    pricing: {
        label: "Pricing", heading: "Choose a plan", layout: "prices",
        items: [
            [ "Starter", "$40", "One session and a written summary." ],
            [ "Workshop", "$180", "A half-day session for up to six people." ],
            [ "Ongoing", "$450", "A monthly review and two working sessions." ]
        ]
    },
    careers: {
        label: "Careers", heading: "Join our team", layout: "timeline",
        summary: "Email a short introduction and a link to one project you are proud of.",
        items: [
            [ "Designer", "Full time", "Build sites with a small team of editors and illustrators." ],
            [ "Producer", "Part time", "Plan workshops and coordinate our weekly programme." ]
        ]
    },
    visit: {
        label: "Visit", heading: "Plan your visit", layout: "cards",
        items: [
            [ "Getting here", "By bike", "Leave your bike at the racks beside the entrance." ],
            [ "Accessibility", "Step-free access", "Use the level entrance from the courtyard." ],
            [ "Opening times", "By appointment", "Send a message to arrange your visit." ]
        ]
    },
    events: {
        label: "Events", heading: "What’s on", layout: "timeline",
        items: [
            [ "Open house", "Friday, 6 pm", "Meet the hosts and take a short tour." ],
            [ "Workshop", "Saturday, 10 am", "Bring a sketchbook. All other materials are provided." ]
        ]
    }
};

const sets = {
    studio: {
        title: "Print studio", name: "Alder & Ink", headline: "Printed by hand.",
        intro: "We make small editions of posters, books and packaging in our Vancouver print studio.",
        hero: "split", picture: "press", palette: "forest", face: "serif",
        sections: [ pages.about, pages.team, pages.work ],
        invitation: "Have a project in mind, a print enquiry or a question about our workshops?",
        location: "Railtown, Vancouver, BC", hours: "Monday to Friday, 9 am to 5 pm", phone: "+1 604 555 0132"
    },
    practice: {
        title: "Design practice", name: "Office Eight", headline: "Good design starts with a question.",
        intro: "We help small organisations turn complicated services into websites people can use.",
        hero: "type", picture: "none", palette: "blue", face: "clean",
        sections: [
            pages.services,
            {
                ...pages.team, summary: "Meet the people who will research, design and test your site.",
                items: [
                    [ "Eve Turner", "Researcher", "Interviews your visitors and maps out where they need help.", "", "Eve Turner", "eve" ],
                    [ "Kai Mori", "Designer", "Builds quick prototypes and tests them on a range of devices.", "", "Kai Mori", "kai" ],
                    [ "Maya Clarke", "Editor", "Turns technical product information into clear, useful copy.", "", "Maya Clarke", "maya" ]
                ]
            },
            pages.pricing, pages.careers
        ],
        invitation: "Tell us what you want to change and when you would like to launch.",
        location: "Toronto, ON", hours: "Weekdays, 10 am to 4 pm", phone: "+1 416 555 0128"
    },
    lodge: {
        title: "Coastal retreat", name: "Alder Cove", headline: "A cabin by the water.",
        intro: "Spend a few quiet days on the shore. Walk the forest trail, read by the stove or paddle the inlet.",
        hero: "cover", picture: "coast", palette: "pine", face: "serif",
        sections: [
            {
                label: "About", heading: "A place of our own", layout: "about",
                items: [
                    [ "The cabin", "", "We restored a small timber cabin on the edge of the forest. There is a kitchen, a wood stove and a loft for two.", "", "A cedar cabin at the water’s edge", "coast" ],
                    [ "The shore", "", "The path from the porch follows the tide line to a sheltered beach. Look for herons at low tide." ]
                ]
            },
            { label: "Rates", heading: "Nightly rates", layout: "prices", items: [
                [ "Weekdays", "$145", "Sunday through Thursday." ],
                [ "Weekends", "$195", "Friday and Saturday. Minimum two nights." ]
            ] },
            { label: "Visit", heading: "Before you arrive", layout: "steps", items: [
                [ "Check your dates", "Before booking", "Email us the nights you have in mind." ],
                [ "Plan the crossing", "One week ahead", "Reserve a ferry and bring groceries from the village." ],
                [ "Collect the key", "After 3 pm", "Meet your host at the boathouse." ]
            ] }
        ],
        invitation: "Email us your dates and the number of guests to check availability.",
        location: "Sunshine Coast, BC", hours: "Daily, 9 am to 6 pm", phone: "+1 604 555 0114"
    }
};

// Keep the sample imagery separate from user uploads. A new insertion gets its own copy.
//
function withPictures( section, pictures )
{

    return {
        ...section,
        items: section.items.map( ( [ title, category, text, link, alt, key ] ) =>
            [ title, category, text, link, alt, pictures[key] || "" ] )
    };
}

function siteDesign( key, pictures )
{
    const site = sets[key];
    const [ first, ...extra ] = site.sections.map( section => withPictures( section, pictures ) );

    return {
        ...site, ...first, extra, key, family: "Sites", contactTitle: "Get in touch",
        email: "hello@example.com", mode: "app", space: "normal", measure: "normal",
        accent: colours[site.palette], image: pictures[site.picture] || "",
        alt: site.picture === "press" ? "A sunny workshop with a printing press" : "A cabin by the water"
    };
}

const colours = { rust: "#ae310d", blue: "#224cb5", pine: "#086f6e", plum: "#6945ab", forest: "#13442e" };

for ( const site of Object.values( sets ) )
{
    site.family = "Sites";
}

const templates = { ...sets, ...layouts };
