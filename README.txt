LimaT World – Website Assets (Brand Kit 2026)
=============================================
Colours: Navy #173765 | Sky #65B9F2 | Gold #F4C15D | White #FFFFFF
Fonts: Poppins (headings), Open Sans (body)

FOLDERS
images/   home-hero.webp (800w)  home-cta.webp (1144w)  about-hero.webp (1200w) + about-hero-mobile.webp (800w)
          about-team.webp (1200w) + about-team-mobile.webp (800w)
banners/  home-banner-desktop.webp 1920x800 | home-banner-mobile.webp 800x900
          about-banner-desktop.webp 1920x700 | about-banner-mobile.webp 800x900
          og-image.jpg 1200x630 (social share)   -> background banners: put headings/buttons as live HTML text
icons/    13 SVG icons (24px grid, 2px rounded stroke, navy + sky accent) + 96px PNG fallbacks
logo/     logo-original.png (transparent) | logo-140/280/560.png (header 1x/2x/4x) | logo-hires-white-bg.png (print/OG, with 1/4-height clear space)
favicon/  favicon.ico (16/32/48) + PNG 16,32,48,180 (apple), 192, 512 + site.webmanifest

LOGO RULES: header = white background, top-left, >=120px wide (use logo-140.png / logo-280.png @2x), link to Home.
Never recolour, stretch, rotate or place on dark colours.

PASTE IN <head>
<link rel="icon" href="/favicon/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon/favicon-16x16.png">
<link rel="apple-touch-icon" href="/favicon/apple-touch-icon.png">
<link rel="manifest" href="/favicon/site.webmanifest">
<meta name="theme-color" content="#173765">
<meta property="og:image" content="/banners/og-image.jpg">

IMG EXAMPLE (responsive)
<picture><source media="(max-width:768px)" srcset="images/about-hero-mobile.webp"><img src="images/about-hero.webp" alt="LimaT World team" width="1200" height="928" loading="lazy"></picture>
