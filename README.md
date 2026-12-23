# LimaT World

A multi-page company website built with HTML, CSS and vanilla JavaScript, with a Node.js email endpoint for Contact and Careers forms.

## Folder structure

```text
limat-site/                 Website and deployment root
  index.html                Home page; edit this file directly
  about.html                Company information
  services.html             Services
  portfolio.html            Product overview
  careers.html              Careers and application form
  contact.html              Contact and enquiry form
  newtoz.html               Product pages
  distroz.html
  rootoz.html
  gridkey.html
  favicon.ico               Default browser icon
  assets/
    css/                    Page styles and shared footer styles
    js/                     Navigation, themes and form handling
    banners/                Used banner and social-sharing images
    favicon/                Manifest and app icons
    icons/                  Used SVG icons
    images/                 Team and product images
    logo/                   Used logo sizes
  api/send-form.js           Serverless form email endpoint
  package.json              Backend dependencies
  .env.example              Environment variable names and placeholders
tools/
  preview.cjs               Local static preview server
  check-site.cjs            Local link and asset validation
.gitignore
README.md
```

## Local preview

From the repository root, run:

```sh
node tools/preview.cjs
```

Open http://127.0.0.1:4173/. An optional port can be supplied, for example `node tools/preview.cjs 4174`. No installation or build step is needed for the static preview. Google Fonts requires internet access.

The preview server does not execute the form API. To test email delivery, use a serverless development environment configured for `api/send-form.js` with the backend dependencies installed and the environment variables from `.env.example` supplied.

## Editing and validation

Edit the HTML pages in `limat-site/` directly. There is no generated homepage or build step. Keep styles in `assets/css/`, browser scripts in `assets/js/`, and images in the appropriate asset folder. Home and Contact use `style.css`; the other pages use `modules.css`. Both stylesheets are required.

HTML asset paths are relative to the page, such as `assets/images/home-hero.webp`. CSS image paths are relative to the stylesheet, such as `../banners/contact-cta-bg.png`. Use lowercase, hyphenated names for new files.

After moving or adding files, run:

```sh
node tools/check-site.cjs
```

This checks all HTML pages, local links, responsive images, social images, CSS URLs, manifest icons and path capitalization. Use `node tools/check-site.cjs --unused` to list assets without static references; review dynamic usage before removing any.

## Deployment

Keep **`limat-site/` as the hosting project root**. Existing page URLs are unchanged. Deploy its HTML pages and `assets/` together; the repository root contains development tools and documentation only.

A static host can display the website but cannot execute `api/send-form.js`. Form delivery needs a compatible Node.js serverless host, the dependencies in `limat-site/package.json`, and `SMTP_USER`, `SMTP_PASS` and `MAIL_TO` configured in the host's environment settings. Never publish real environment files or credentials.

## Repository maintenance

- Keep one current copy of each page and shared asset. Older versions remain available in Git history.
- Do not commit `node_modules/`, `.tmp/`, build output, editor settings, credentials or local backups; `.gitignore` excludes them.
- The cleanup removes obsolete root-level merge sources, duplicate asset trees, unused images and the retired continuous-page files. The former `nishana/` assets are consolidated under `assets/`, with references updated.
- This checkout is based on `Dev`. The remote `main` branch contained only a README when inspected; publishing or merging into another branch is a separate step.
