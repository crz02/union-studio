# Union Studio

Static portfolio for a Kolkata web design studio. The site runs without a build step or dependencies. Open index.html or serve this folder over HTTP. GitHub Pages serves the main branch at its root.

## Add a project

1. Upload a screenshot (ideally a 16:10 WebP) to an images folder.
2. Edit studio.js. Copy the example inside projects, remove the leading comment markers and fill in the title, sector, description, image and HTTPS link. Use relative paths without a leading slash.
3. Label a self-initiated design Concept. Use Client work only with permission.
4. Commit to main. The Work section and navigation link appear once the list has a valid title and description. Check the live page after deployment.

## Enquiries

The project links in index.html open the public Google Form. Each pricing link preselects a package. The form opens directly on narrow screens and in an on-demand dialog on larger screens. The dialog includes a direct link for browsers that block embeds. Google Forms validates the contact field and confirms submission. The interactive example stays local.

Manage enquiries from the Responses tab in Google Forms. Keep the response sheet restricted and the results summary off. Only the public responder URL belongs in this repository. Never commit responses, editor links or credentials.

## Editing

Update the copy, fees and related FAQ together in index.html. If you rename a package, update its Google Forms choice and corresponding prefilled link in index.html. Sample enquiry choices live in main.js. The tram is an AI-generated editorial illustration created for the site.

## Before building each local business demo

Review [Metro Pharma](https://metropharmakolkata.com/) and [New Town Health Care](https://www.newtownhealthcare.com/#home) first. Use their straightforward business navigation, service information, visible contact options and practical forms as references. Use original content and images. Keep text easy to read and actions clear on a phone. Show the service, price, location and hours early. Avoid elaborate graphics, slogans and multi-step popups when one form will do.

Test the whole customer request and business response. Use verified contact details only. Mark demos clearly and keep their data separate from real enquiries.

## Parkside Auto

The garage in `parkside-auto/` is fictional. The workshop photo is AI-generated. English and Bengali service names, prices, times and descriptions live in index.html. Keep the agency walkthrough in main.js consistent when changing rates. Run `node checks/garage.test.cjs` before publishing.

The demo uses the next five working days in Kolkata and one workshop bay. Pending and confirmed requests occupy time locally. Removing a booking frees that time. The owner preview only simulates confirmation in this browser. WhatsApp sharing lets visitors choose their own recipient. The map shows the neighbourhood. There is no shop address or phone number.

Before using this for a client, verify the map pin, hours, prices and phone number. Replace the local demo with a private request destination and authenticated staff access. Use server-side availability checks for real reservations.

## Banyan Classes

The second concept in `banyan-classes/` is a fictional coaching centre in New Town. Its classroom photo is AI-generated. The monthly fees and schedules are examples. The map opens the neighbourhood only. Update the course labels, price, regular batch hours and radio data attributes together in index.html. Day numbers use Sunday 0 through Saturday 6. Hours use Kolkata time. Trial topics and the two-week calendar are in trials.js.

The browser keeps one demo request per course. The centre owner view is a local simulation. Changing the requested date requires a fresh confirmation. No student contact information is collected. WhatsApp opens a draft for a recipient the visitor chooses. Use a private registration service, verified staff accounts and real class capacity for a live client.

Run `node checks/classes.test.cjs` and `node checks/garage.test.cjs` before publishing.

## Fold & Pack

The third concept at `fold-and-pack/` is a fictional packaging supplier in Topsia. Its workshop photo is AI-generated. The catalogue and portfolio use the same per-size discounts and combined pickup thresholds in prices.js. Sample prices in index.html and main.js should match. The map only shows the neighbourhood.

Select 100, 250 or 500 per size. Discounts of 5% for 250 and 10% for 500 apply to that size only. Free pickup takes 2–3 working days for fewer than 500 total boxes and 4–5 working days otherwise. Delivery is separate. All prices are examples.

Requests and supplier replies stay in the browser. The supplier preview issues a sample quotation valid for seven days. Visitors can print it or choose a WhatsApp recipient. The demo never places orders or posts to the agency form. For a real deployment, confirm rates and terms with the supplier and use verified contact details, staff authentication and server-side quote records.

Run `node checks/boxes.test.cjs`, `node checks/classes.test.cjs` and `node checks/garage.test.cjs` before deployment.

## Eastside Homes and Lakeview Pharmacy

These fictional demos share the language toggle, accessible controls, local request history and responsive styles in shared/. Keep that directory with both demos. Their photographs are AI-generated illustrations. No personal information, health history, prescriptions or payments are needed. All locations are neighbourhoods only.

- Eastside Homes uses six sample listings in eastside-homes/listings.js. The property photos are a three-by-two sheet in listing order. Visitors can filter, shortlist, choose a day and try confirming a visit as the agent. Monday is closed.
- Lakeview Pharmacy uses sample stock and prices for everyday supplies in lakeview-pharmacy/stock.js. Pickup times use Kolkata time with one hour of notice. Confirmations are a local simulation. The demo never reserves real stock or accepts medication orders.

## Roll Adda — WhatsApp only

The portfolio links to a JPEG menu and a WhatsApp draft with no fixed recipient. There is no stall website. The sample stall, menu, photograph, prices, hours and chat are fictional. The photo is AI-generated.

Send whatsapp/roll-adda-menu.jpg as an attachment in a demonstration chat. The customer can reply with item codes, quantities and pickup time. Use whatsapp/roll-adda-replies.txt for the bilingual greeting, confirmation, ready, sold-out and closed replies. The customer must confirm before the stall accepts an order. Sending, payment at pickup and status changes are manual. No WhatsApp account or automation is connected. Keep the sample prices in the menu, replies and studio.js draft consistent.

Run all four test suites with `for f in checks/*.test.cjs; do node "$f" || exit 1; done`.
