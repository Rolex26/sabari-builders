# Deployment Guide — Sabari Builders

This site is a zero-build static website ready to host on GitHub Pages, Netlify, Cloudflare Pages, or Vercel.

## Pre-Launch Configuration

1. **Web3Forms Access Key:** In `index.html`, replace `YOUR_WEB3FORMS_ACCESS_KEY` inside `<form id="contactForm">` with your active Web3Forms key. Keep the hidden `botcheck` honeypot input intact.
2. **Contact Details:** Update `SabariSite.CONFIG` in `js/data.js` (`whatsappNumber`, `phoneDisplay`, `web3FormsEndpoint`, and `fetchTimeoutMs`).
3. **Structured Data & Canonical URLs:** Confirm `https://sabaribuilders.com/` matches your live domain in:
   - `index.html` (`<link rel="canonical">`, Open Graph `og:url`/`og:image`, and JSON-LD `GeneralContractor` block)
   - `robots.txt` (`Sitemap:` URL)
   - `sitemap.xml` (`<loc>` and `<lastmod>`)

## Hosting Options

No build command or output directory override is needed — publish the repository root directly.

- **GitHub Pages:** Repository **Settings → Pages → Deploy from branch (`main`, `/root`)**. Automatically serves `404.html` on missing paths.
- **Netlify:** Connect the repo, leave build command blank, set publish directory to `.`. Automatically serves `404.html`.
- **Cloudflare Pages:** Connect the repo with framework preset `None`, no build command, output directory `.`.
- **Vercel:** Import the repo with framework preset `Other` and no build step.

## Post-Deploy Checklist

- [ ] Submit a test message through `#contact` and confirm delivery via Web3Forms.
- [ ] Verify WhatsApp links, estimator calculations, project filters, and FAQ accordions on mobile and desktop.
- [ ] Confirm `/robots.txt`, `/sitemap.xml`, and a non-existent path (serving `404.html`) return expected responses.
- [ ] Run a quick HTTPS and Open Graph preview check on your live URL.
