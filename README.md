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

## Parkside Auto

The first self-initiated website is in `parkside-auto/`. Its booking flow uses illustrative services, prices and opening hours. It calculates estimates locally and sends no customer data. The garage, service availability and illustration are fictional. The garage artwork was generated for this project.

Keep the service menu, booking model and Union Studio walkthrough consistent when changing rates. Run `node checks/garage.test.cjs` to verify the combinations and dates before publishing.
