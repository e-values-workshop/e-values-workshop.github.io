# E-Values Workshop Website

This is a static GitHub Pages-ready version of the NeurIPS 2026 workshop site.

## How to Publish

1. Push `index.html`, `posters.html`, the complete `assets/` folder (including all CSS, JavaScript, icons, and both photograph folders), `.nojekyll`, and this README to the repository that backs `https://e-values-workshop.github.io/`.
2. In the repository settings, enable GitHub Pages from the branch that contains `index.html`.
3. GitHub Pages can serve HTML directly. Markdown is optional; it is only required if you want GitHub/Jekyll to convert Markdown into pages for you.

## Editing Content

Most visible text is in `index.html`. Replace the placeholder speaker names, affiliations, OpenReview link, and TBD dates as details become available.

Edit talk titles, abstracts, and times in the schedule in `index.html`. The invited speaker cards reuse these details automatically through `assets/speaker-cards.js`; keep each card's `data-talk` matched to its schedule entry's `id`. Without JavaScript, speaker profiles and the expandable schedule remain available.

Poster IDs and titles are in the two tables in `posters.html`. Session tabs and search are handled by `assets/posters.js`. The links `posters.html#morning` and `posters.html#afternoon` open the corresponding session. Without JavaScript, both tables remain visible. Single-letter mathematical variables use HTML `<var>` elements so they also render offline.

The four contributed oral titles are in the expandable `contributed-orals` entry in `index.html`.
