# ahmedyasser06.github.io

Static portfolio site. Five pages, no build step, no dependencies to install.

## Files

```
index.html            home: hero and the five selected projects, with large images
about.html            sticky portrait with a scrolling column: intro, education, experience,
                      achievement, certificates (five cards, then the rest as a list)
projects.html         all eight projects, anti-drone first
resume.html           the CV, as two page images with PDF open and download buttons
contact.html          email, phone, GitHub, LinkedIn, location, CV
assets/css/style.css  all styling, light and dark themes, reveal and page transitions
assets/js/main.js     theme toggle, sticky header, scroll reveal, page fade,
                      image skeleton and fade-in
assets/ahmed-yasser-cv.pdf  the CV served by the Resume links
images/               portrait, avatar, favicon and the eight project images
```

The nav order is Home, About, Projects, Resume, Contact on every page.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

The pages link to each other by relative path, so the site works from the
repository root, from a subfolder, and from `file://`.

## Publish

These files sit at the repository root. Commit and push to `main`; GitHub Pages
serves `index.html` directly.

## Notes

- Fonts: Geist and Geist Mono, loaded from Google Fonts. If they fail to load the
  page falls back to the system sans and looks the same, only with different type.
- Colour theme: follows the OS preference on first visit, then remembers the
  reader's choice in `localStorage` under `ay-theme`. It carries across pages.
- Motion: opening a page fades the content in and slides it up over 400ms, with a
  thin progress bar along the top while the next page loads. Blocks come in one
  after another, 80ms apart, as they scroll into view, and cards and buttons lift
  a little on hover. Readers whose system asks for reduced motion keep the opacity
  fades and lose every movement, and the page is fully visible without JavaScript.
- Images: every image carries its width and height, so its space is reserved
  before it loads and nothing jumps. While loading it shows a soft shimmer, then
  fades in. If it fails, its description is shown in its place.
- Sharing: every page carries Open Graph and Twitter card tags, so a shared link
  previews with the page title, its description and the portrait.
- Contact details live on `contact.html`; the phone number is `+20 112 028 6999`.
- `resume.html` shows the CV as two PNGs (`images/cv-1.png`, `images/cv-2.png`) so it renders
  on every browser, with buttons for the real PDF. If the CV changes, re-export the PDF to those
  two images and replace `assets/ahmed-yasser-cv.pdf`.
- The About portrait is `images/me-about.jpg`, shown whole (no crop) inside a sticky column.
- The Resume links point at `assets/ahmed-yasser-cv.pdf`, so the site always
  serves the copy that ships with it. Replace that file to update the CV.
- Certificates link to files in the Certificates folder in Google Drive. If that folder stops being shared, those links stop working; swapping
  each `href` for a local PDF in `assets/` would make the page self-contained.
