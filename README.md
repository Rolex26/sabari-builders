# Sabari Builders — Residential Architecture & Construction

Static single-page marketing and quote-request website for **Sabari Builders** (South Bangalore), organized with modular CSS layers and vanilla JavaScript modules without a build step.

## Sections

- **Home (`#home`)** — Hero showcase and primary call to action
- **About (`#about`)** — Company overview and architectural approach
- **Services (`#services`)** — Interactive service breakdown
- **Projects (`#projects`)** — Filterable project lookbook
- **Estimator (`#estimator`)** — Interactive build cost estimator
- **Process (`#process`)** — Step-by-step construction workflow
- **Areas (`#areas`)** — Service coverage areas
- **FAQ (`#faq`)** — Accessible accordion answers
- **Contact (`#contact`)** — Quote request form backed by Web3Forms

## Folder Structure

```text
.
├── index.html              # Single-page markup and form configuration
├── css/
│   ├── tokens.css          # Design tokens (colors, typography, spacing)
│   ├── base.css            # Base reset and editorial defaults
│   ├── components.css      # Reusable UI components
│   └── sections.css        # Section-specific layouts and responsiveness
├── js/
│   ├── data.js             # Structured catalog and runtime configuration (SabariSite.CONFIG)
│   ├── navigation.js       # Navigation state and scroll tracking
│   ├── services.js         # Interactive services module
│   ├── projects.js         # Project lookbook filtering
│   ├── estimator.js        # Build cost estimator logic
│   ├── faq.js              # Accessible FAQ accordion
│   ├── form.js             # Quote form validation and Web3Forms submission
│   ├── motion.js           # Scroll and damped motion effects
│   └── main.js             # Application bootstrap
└── assets/
    ├── images/             # Hero, logo, and project images
    └── posters/            # Promotional poster asset
```

## Configuration Before Deploying

1. **Web3Forms Access Key:** Open `index.html` and replace `YOUR_WEB3FORMS_ACCESS_KEY` inside `<form id="contactForm">` with your active key from Web3Forms.
2. **Business Contact Info:** Update `SabariSite.CONFIG` in `js/data.js` (`whatsappNumber`, `phoneDisplay`, `web3FormsEndpoint`, and `fetchTimeoutMs`).
3. **Anti-spam Check:** Keep the hidden `botcheck` honeypot field in `index.html` intact.

## Running Locally

Because there is no bundler or build step, you can open `index.html` directly or serve the folder locally:

```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Deployment

Upload the repository root as a static site to any static host (GitHub Pages, Netlify, Cloudflare Pages, or Vercel) after filling in your Web3Forms key.
