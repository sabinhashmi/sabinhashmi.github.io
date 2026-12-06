# sabinhashmi.github.io

Personal site of **Sabin Hashmi, PhD**: ML scientist, researcher and engineer.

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
├── 404.html                   "File not found" page in terminal style
├── favicon.svg                ~/ icon
├── robots.txt, sitemap.xml    Search engine files
├── css/
│   ├── style.css              Design tokens, layout, light/dark themes
│   └── print.css              Cmd+P prints a clean CV-style page
├── js/
│   ├── main.js                Explorer, scroll spy, breadcrumb, theme, ⌘K palette, shortcuts, hero type-in
│   └── anim.js                Canvas animations (see below)
└── assets/
    ├── fonts/                 Geist + Geist Mono (self-hosted, SIL OFL)
    ├── img/                   Portrait, certificate image, og.png (social card), apple-touch-icon
    ├── brand/                 Organisation logos (original colours)
    └── docs/                  CV and Breakthrough Prize certificate (PDF)
```

## Sections

| File in the explorer | Section | Content |
|---|---|---|
| `index.md` | Hero | `$ whoami`, name, roles, headline, three key facts |
| `work/` | Work | Huawei, CERN · LHCb, HSBC: each with its own animation |
| `research/` | Research & Recognition | PhD thesis, Breakthrough Prize (opens the certificate), LSTM detector-calibration project, CERN School of Computing, IndiaAI discussion, paper, Kaggle |
| `about.md` | About | Story, facts, education, skills |
| `contact.md` | Contact | Email (copy button), profile links, CV |

A thin line under the active file in the explorer shows reading progress, and the breadcrumb bar shows the current file.

## Animations (`js/anim.js`)

All are canvas-based, run only while visible, follow the theme, and show a still frame for visitors who prefer reduced motion.

| Name | Where | What it shows |
|---|---|---|
| `signal` | Hero | Dots settle from noise into three bands; the cursor clears the noise. Stays inside the hero and scrolls away with it. Halves the dot count on slow devices. |
| `llm` | Huawei | Top-3 next-word probabilities → word added → attention arcs to earlier words |
| `tracks` | CERN | LHCb-style event display (VELO, UT, Magnet, SciFi); ghost tracks fade out, kept tracks stay green |
| `network` | HSBC | Transaction network on a hex lattice: scan, alerts, flagged pattern, plus a transactions → alerts → confirmed strip |

An animation is attached to any element with `data-anim="<name>"`.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `⌘K` / `Ctrl+K` / `/` | Command palette |
| `j` / `k` | Next / previous section |
| `t` | Toggle light / dark theme |
| `e` | Copy email |
| `?` | Show shortcuts |

## Common edits

- **Text:** edit `index.html` directly. All content is plain HTML.
- **CV:** replace `assets/docs/sabin-hashmi-cv.pdf` and keep the same file name.
- **Accent colour:** `--ac` (graphics) and `--act` (small text) in `css/style.css`, for both themes.
- **Logo size:** `.tile` in `css/style.css`; the per-logo visual balance is set with `style="--k:…"` in `index.html`.
- **Social card:** `assets/img/og.png` (1200 × 630).

## Deploy

GitHub Pages user site: push the contents of this folder to the root of the `sabinhashmi.github.io` repository (branch `main`). `.nojekyll` is included so files are served as they are.

## Credits

- Fonts: [Geist](https://vercel.com/font) by Vercel (SIL Open Font License).
- Logos belong to their respective organisations and are shown only to indicate affiliation.
