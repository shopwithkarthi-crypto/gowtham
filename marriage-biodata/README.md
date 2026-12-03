# S. Gowtham · Marriage Biodata (திருமண சுயவிவரம்)

A bilingual (Tamil / English) marriage biodata website with a one-page A4 PDF download.
It is plain HTML, CSS and JavaScript, with no build step, no backend, and no analytics or tracking.

All profile details come from `js/profile-data.js`, so the same template can be reused for
another profile by editing that one file and replacing the photos.

---

## Preview locally

The site must be served over `http://`. Opening `index.html` straight from disk blocks the fonts and the PDF export.

```bash
cd marriage-biodata
npx serve .                 # or:  python -m http.server 8000
```

Then open the address it prints (for example http://localhost:3000).

## Publish

The folder is ready to deploy as a static site.

- **Netlify:** drag the `marriage-biodata` folder onto https://app.netlify.com/drop, or connect a Git repo
  (`netlify.toml` sets the publish directory and cache headers).
- **Vercel:** import the repo at https://vercel.com/new and set **Root Directory** to `marriage-biodata`
  (the site lives in a subfolder of the repo). Framework preset "Other", no build command, no output
  directory. `vercel.json` adds cache, security and noindex headers. Each push to `main` redeploys.
- Any other static host (GitHub Pages, Cloudflare Pages, shared hosting) works too.

### Before publishing publicly

1. **Contact privacy.** In `js/profile-data.js`, set:
   ```js
   privacy: { showContact: false, showAddress: false }
   ```
   This removes the phone number, the call/WhatsApp/copy buttons and the address from the page,
   the navigation and the PDF. The values still exist in `profile-data.js` itself, so for full
   privacy also delete them from the `contact` block.
2. **Search engines.** The site is link-only: search engines are asked not to index the page or
   its photos (`<meta name="robots">` in `index.html` plus an `X-Robots-Tag` header in
   `vercel.json` / `netlify.toml`). To allow indexing, remove all three.
3. **Link previews.** WhatsApp and Facebook need an absolute image URL. `og:url` and `og:image` in
   `index.html` point at https://gowtham-biodata.vercel.app; update both if the site moves to another
   address or a custom domain.

## Editing the profile

Open `js/profile-data.js`. Every value is either:

- a plain string, shown the same in both languages, e.g. `'B.Com., MBA (Finance)'`, or
- `{ ta: '…', en: '…' }`, where `ta` is the original Tamil and `en` its English rendering.
  In English mode the original Tamil is shown in small text under the English value.

| What | Where |
|---|---|
| Name, qualification, blessing line | `name`, `qualification`, `blessing` |
| Photos (hero, gallery, PDF) | `photos`, `heroPhoto`, `pdfPhoto` |
| Personal details | `personal` |
| Education and career (with icon) | `career` (icon names from https://lucide.dev) |
| Parents, siblings, property | `family.parents`, `family.details` |
| Rasi, star, lagnam, dasa balance | `horoscope.details` |
| Rasi and Amsam charts | `horoscope.charts[].houses` |
| Partner expectations | `expectations` |
| Address, phone, WhatsApp message | `contact` |
| First language shown | `defaultLanguage` (`'ta'` or `'en'`) |

**Horoscope charts.** These are South Indian charts: each sign has a fixed box, and you list the
planets in that box in the order they appear on the original chart:

```js
houses: {
  meenam: ['moon', 'venus'],   // top-left box
  mesham: ['saturn'],
  rishabam: ['lagna', 'jupiter']
}
```

Sign keys: `mesham, rishabam, mithunam, kadagam, simmam, kanni, thulam, viruchigam, dhanusu, magaram, kumbam, meenam`.
Planet keys: `sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu, lagna`.
An unknown key shows a warning in the browser console.

**Photos.** Put the originals in `assets/images/` and also make a 600px-wide copy (`*-600.jpg`)
for the gallery grid. Keep the photos' real `width` and `height` in `profile-data.js`.

If you change the hero photo, also update the `<link rel="preload" as="image">` line in `index.html`.

## Download and print

- **Download biodata** (hero, header and footer) builds a single A4 portrait PDF in the language
  currently shown: photo, personal, education and career, family, horoscope details, both charts,
  expectations and contact. `html2canvas` and `jsPDF` load only when the button is pressed.
- **Print** (footer, or Ctrl/Cmd + P) prints the same A4 sheet using `css/print.css`; the
  navigation, buttons and animations are hidden. "Save as PDF" in the print window is the fallback,
  and the site opens the print window automatically if the PDF cannot be generated.

## Project structure

```text
marriage-biodata/
├── index.html              Page structure (both languages; values filled from profile-data.js)
├── css/
│   ├── style.css           Fonts, design tokens, components, A4 sheet
│   ├── responsive.css      Breakpoints: 480 · 640 · 768 · 900 · 1024 · 1240
│   └── print.css           Print = the one-page A4 biodata
├── js/
│   ├── profile-data.js     ← all personal data lives here
│   ├── script.js           Rendering, language switch, gallery, PDF, animations
│   └── vendor/             GSAP + ScrollTrigger, html2canvas, jsPDF (local copies)
├── assets/
│   ├── images/             Original photos + 600px gallery copies
│   ├── decorations/        Lotus, corner and temple-border ornaments, favicon
│   └── fonts/              Playfair Display + Noto Sans Tamil (self-hosted, OFL)
├── netlify.toml
├── vercel.json
└── README.md
```

## Design notes

- Colours are CSS custom properties at the top of `css/style.css`: maroon `#641E2D`, antique gold
  `#C5A059`, royal ivory `#FFF9EF`. Small gold text uses a darker `--gold-ink` (`#8A6A2B`) so it meets
  WCAG AA contrast on ivory.
- Fonts are static weights rather than variable fonts. Safari's canvas ignores variable-font
  weights, which would make every PDF line look the same weight.
- Animations use GSAP and ScrollTrigger. They are switched off entirely for visitors who choose
  reduced motion, and the page stays fully readable if the animation scripts fail to load.

## Tested

Chrome, Edge, Firefox and WebKit (Safari engine) on desktop; Chrome Android and iPhone (WebKit)
viewport emulation at 340, 390, 820, 1180, 1280 and 1440 px wide. Checks covered no console
errors, no horizontal scroll, the PDF download and print output, the gallery viewer (keyboard,
buttons and swipe), copy-number, the privacy switch and the reduced-motion mode.

## Credits and licences

- Fonts: [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) and
  [Noto Sans Tamil](https://fonts.google.com/noto/specimen/Noto+Sans+Tamil), SIL Open Font
  License 1.1 (see `assets/fonts/OFL-*.txt`).
- Icons: [Lucide](https://lucide.dev), ISC licence (see `js/vendor/LICENSE-lucide.txt`).
- [GSAP 3.12.5](https://gsap.com) (GreenSock standard licence),
  [html2canvas 1.4.1](https://html2canvas.hertzen.com) (MIT), [jsPDF 2.5.1](https://github.com/parallax/jsPDF) (MIT).
