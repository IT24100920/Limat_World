# LimaT World

Continuous scrolling website built with HTML, CSS and vanilla JavaScript. Home, About, Services, Portfolio, Careers, and Contact appear in that order, with a sticky navigation bar whose yellow underline follows the section in view.

## Run locally

Run `node tools/preview.cjs` and open http://127.0.0.1:4173/. An optional port can be supplied, for example `node tools/preview.cjs 4174`. No installation or build step is required. Google Fonts requires an internet connection.

## Publish folder

Publish **`limat-site/`**, with its `index.html` at the web root. Include all subfolders. The repository-root HTML files are Nishana's merge sources, not the final public website.

## Project files

- `limat-site/index.html`: generated continuous public page. Home and Contact retain Thulaxshi's designs; the four middle sections retain Nishana's designs.
- `tools/sources/home.html`: preserved Home source. `limat-site/contact.html` supplies the Contact section.
- `limat-site/about.html`, `services.html`, `portfolio.html`, and `careers.html`: Nishana's designs, using `nishana/modules.css`, `nishana/modules.js`, and the asset folders under `nishana/`.
- The branches' `style.css` and `script.js` differ and must not overwrite each other. Nishana's four selected pages actually load `modules.css` and `modules.js`; their complete dependency tree is isolated under `nishana/`.
- On the public homepage, navigation, footer links, and calls to action scroll to section anchors. Every Let's Talk action opens `#enquiry` within Contact. The standalone page URLs remain available.
- `continuous.js` tracks the section under the sticky header and updates `aria-current="location"`. `continuous.css` handles shared navigation and section offsets.
- `continuous-designs.css` scopes each original stylesheet to its matching design, keeping Home/Contact and Nishana styles separate within the same document.
- Rebuild the public page and scoped styles with `node tools/build-continuous.cjs` after changing the source pages or stylesheets. Generated files are checked in, so publishing needs no build step.
- Only the About portion of the original combined About page is included; Services, Portfolio, and Careers each appear once using their dedicated source pages.

## Validation

Run `node --check limat-site/script.js`, `node --check limat-site/nishana/modules.js`, and `node --check tools/preview.cjs` to check JavaScript syntax.

Continuous-page verification (local Chrome, desktop and mobile):

- All six section links scroll to the correct section, and the yellow underline follows navigation clicks and manual scrolling in both directions.
- Mobile menu closes after navigation. Let's Talk scrolls directly to the enquiry form and highlights Contact.
- All IDs are unique; Careers and Contact validation errors remain separate. Internal anchors, loaded images, theme controls, and browser console checks passed.

Earlier standalone-page integration verification (9 December 2026, local Chrome):

- All six pages loaded at 1440px, 901px, and 390px with no horizontal overflow or missing images.
- All 72 desktop/mobile page-to-page navigation clicks passed. Menu open/close, Escape, current-page indicators, footer destinations, and enquiry CTAs were checked.
- All 25 unique internal links/fragments and 265 local file references passed, including responsive images, styles/scripts, social images, and manifest icons.
- No JavaScript or console errors and no HTTP error responses were observed. One image request was canceled while navigating; its image loaded successfully in the page checks.
- Contact and Careers validation passed; valid input correctly reports that delivery is unavailable. Contact input remains intact.
- Theme toggles and persistence, Careers FAQ, homepage lazy image/back-to-top, and hidden unconfigured NEWTOZ links passed.
- The original map short link led to Google Search's anti-bot screen. Its replacement opened the Kilinochchi map successfully.

## Known limitations

- Contact validates required fields and email addresses, retains input, and reports that nothing was sent. Configure a submission provider before enabling delivery. The existing email and phone links remain available.
- Contact's Find Us panel links directly to Google Maps for Kilinochchi, Sri Lanka; it does not embed a map. Confirm an exact office address or place pin before making the destination more specific.
- Careers requires a confirmed careers email or application endpoint before applications can be sent. Open positions are currently empty.
- NEWTOZ's external visit link stays hidden until its confirmed URL is supplied in `data-newtoz-url`.
- Social-sharing image metadata should use the final absolute HTTPS URL after the hosting domain is chosen.
