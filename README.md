# sabinhashmi.github.io

Personal site of **Sabin Hashmi**: machine learning engineer, trained as a particle physicist at CERN.

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no trackers.

---

## Run locally

```bash
cd portfolio-v2
python3 -m http.server 8000
# open http://localhost:8000
```

To test on a phone on the same Wi-Fi:

```bash
python3 -m http.server 8000 --bind 0.0.0.0
# open http://<your-computer's-IP>:8000 on the phone
```

## Project structure

```
portfolio-v2/
├── index.html                 All page content (edit text here)
├── 404.html                   "No track reconstructed" page
├── favicon.svg                Collision point with a kept track and a ghost
├── robots.txt, sitemap.xml    Search engine files
├── css/
│   ├── style.css              Design tokens, layout, dark and light themes
│   └── print.css              Cmd+P prints a clean CV-style page
├── js/
│   ├── main.js                Top bar, theme, search palette, shortcuts, mobile menu, copy email
│   └── anim.js                Canvas animations (see below)
└── assets/
    ├── fonts/                 Archivo (variable weight + width) and Geist Mono, self-hosted, SIL OFL
    ├── img/                   Portrait, certificate image, og.png (social card), apple-touch-icon
    ├── brand/                 Organisation logos (original colours)
    └── docs/                  CV and Breakthrough Prize certificate (PDF)
```

## Design

Full-width layout with Archivo for headings and Geist Mono for small labels. The hero is a field of dots settling from noise into three bands, with a blinking green cursor after the name and four key facts along the bottom. The top bar links to each section and highlights the one you are reading. Dark and light themes; the default follows the visitor's system setting.

## Sections

| Section | Content |
|---|---|
| Hero | Name, the through-line ("the same speed problem, at two very different scales"), CV and work links, three-band dot animation, four key facts |
| Work | Huawei, CERN · LHCb, HSBC: each with its own animation |
| Research | PhD thesis, Breakthrough Prize (opens the certificate), LSTM detector-calibration project, CERN School of Computing, IndiaAI Q&A, paper, Kaggle |
| About | Story, facts, education, skills |
| Contact | Email (copy button), profile links, CV |

## Animations (`js/anim.js`)

All are canvas-based, run only while visible, follow the theme, and show a still frame for visitors who prefer reduced motion.

| Name | Where | What it shows |
|---|---|---|
| `signal` | Hero | Dots settle from noise into three bands; the cursor clears the noise and lights dots green. Stays inside the hero and scrolls away with it. Halves the dot count on slow devices. |
| `llm` | Huawei | Top-3 next-word probabilities → word added → attention arcs to earlier words |
| `tracks` | CERN | Event display close-up; ghost tracks (red, dashed) fade out, kept tracks stay green |
| `network` | HSBC | Transaction network on a hex lattice: scan, alerts, flagged pattern, plus a transactions → alerts → escalated strip |

An animation is attached to any element with `data-anim="<name>"`.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `⌘K` / `Ctrl+K` / `/` | Search the site |
| `j` / `k` | Next / previous section |
| `t` | Switch light / dark theme |
| `e` | Copy email |
| `?` | Show shortcuts (single-key shortcuts can be switched off there) |

## Common edits

- **Text:** edit `index.html` directly. All content is plain HTML.
- **CV:** replace `assets/docs/sabin-hashmi-cv.pdf` and keep the same file name.
- **Colours:** custom properties at the top of `css/style.css`, one block per theme (`--ac` kept green, `--red` ghost, `--amb` calorimeter, `--blu` muon/magnet).
- **Logo size:** `.tile` in `css/style.css`; the per-logo visual balance is set with `style="--k:…"` in `index.html`.
- **Social card:** `assets/img/og.png` (1200 × 630), a still of the hero.

## Deploy

GitHub Pages user site: push the contents of this folder to the root of the `sabinhashmi.github.io` repository (branch `main`). `.nojekyll` is included so files are served as they are.

## Credits

- Fonts: [Archivo](https://fonts.google.com/specimen/Archivo) by Omnibus-Type and [Geist Mono](https://vercel.com/font) by Vercel (both SIL Open Font License).
- Logos belong to their respective organisations and are shown only to indicate affiliation.
