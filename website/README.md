# Friend Wipers website

Static multi-page site built from the Friend Wipers company profile and branding guide. Each page follows a section of the profile:

| Page | Profile section |
|---|---|
| `index.html` | Home: hero, who we are (short), strengths, links to every page |
| `about.html` | The company + Our strengths |
| `products.html` | Catalogue (11 grades, with filters) |
| `process.html` | Process |
| `industries.html` | Applications |
| `quality.html` | Standards |
| `packaging.html` | Logistics |
| `partner.html` | Working together |
| `contact.html` | Get in touch (enquiry form) |

The header and footer are repeated in every page, so a change to the menu or contact details has to be made in all nine files.

Other files:
- `styles.css`: brand colours (#02479D, #0E6ED8, #032348, #2CB2FF, #E8EEF5, #96A3B3, #101722) and type
- `main.js`: mobile menu, product filters, scroll reveals, and the enquiry form
- `assets/`: logo and photos extracted from the two PDFs (product shots keep their transparency)

## Preview

```
python -m http.server 8765
```

Then open http://localhost:8765.

## Hero background videos

- `assets/video/products-loop.mp4` (home hero): product stacks drifting in a tilted wall, 12 s seamless loop.
- `assets/video/process-loop.mp4` (process hero): the six process steps riding a conveyor, 18 s seamless loop.
- `assets/video/process-portrait.mp4` (process hero on phones, 640 px wide and under): the same conveyor in portrait, running below the hero text.
- `assets/video/products-portrait.mp4` (home hero on phones): a labelled row of all 11 product grades gliding below the hero stats, 30 s seamless loop.

All four were made with HyperFrames. The editable sources are in `../videos/products-loop`, `../videos/process-loop`, `../videos/process-portrait` and `../videos/products-portrait`. After editing, render with the HyperFrames CLI, then compress for the web:

```
ffmpeg -i renders/products-loop.mp4 -an -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -vf scale=1600:-2 products-loop.mp4
```

Visitors who have "reduce motion" turned on see the poster frame instead of the moving video.

## Notes

- **Fonts:** the guide specifies Archive (headings) and Source Sans 3 (body). Archive is not on Google Fonts and only a partial subset was embedded in the PDF, so the site uses Archivo Expanded as a close stand-in. If you get the full Archive font file, add it with `@font-face` under the name "Archive" and it takes over automatically.
- **Enquiry form:** there is no backend. Submitting opens the visitor's email app with a pre-filled message to info@friendwipers.com. Swap in Formspree, Netlify Forms or similar to collect enquiries directly.
- Hosting: upload the folder as-is to any static host (Netlify, Vercel, GitHub Pages, cPanel).
