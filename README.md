# Youssef Kartah · engineering portfolio

A static portfolio site. No framework, no backend, no trackers.

- **Home** (`index.html`): name, a short introduction, résumé and ways to connect. One scroll down is a single **Projects** button.
- **Projects** (`projects.html`): all eight projects, each with a short description and a **Learn more** button.
- **About** (`about.html`): background, how I work, where I've been, and life outside the lab.
- **Eight case-study pages** (`work/<name>.html`), one per project.

The finished site is the `docs/` folder.

## Look at it

```bash
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000.

## Where things live

| You want to change | Edit this |
| --- | --- |
| Name, email, LinkedIn, phone, location, availability line | `content/site.json` |
| Résumé PDF | replace `docs/Youssef_Kartah_Resume.pdf` (keep the name) |
| Site address (for link previews) | `url` in `content/site.json` |
| Project order, titles, one-paragraph descriptions, status | `content/projects.json` |
| The home page text | `content/pages/index.html` |
| The Projects list heading | `content/pages/projects.html` |
| The About page | `content/pages/about.html` |
| A case study | `content/pages/work/<name>.html` |
| A drawing or chart | `content/figures/<name>.html` (inline SVG) |
| Header, footer, page `<head>` | `templates/layout.html` |
| Colours, type, spacing, motion | `docs/assets/css/site.css` (tokens at the top) |
| Interactions | `docs/assets/js/site.js` |
| Original photos | `media-src/` (not published) |
| Published photos and video | `docs/assets/media/` |
| The 3D payload model on the capstone page | `docs/assets/models/payload-winch.glb`, shown by `docs/assets/js/cad-viewer.js` |

After any change in `content/` or `templates/`, rebuild:

```bash
node build.mjs
```

Needs Node 18 or newer and nothing else. The build rewrites the `.html` files
in `docs/`, then checks every local link, image and `#anchor` and fails loudly
if one is broken. Files in `docs/assets/` are edited in place and not generated.

## Project order

Projects appear in the order they are listed in `content/projects.json`, and
the "next project" link at the bottom of each case study follows the same order.
The current order is: Nittany Rocket Labs, self-built drones, the M.A.R.V.
capstone, Safran, the XRP robot (line race and black box), SARAH, Roomly, school projects.
To reorder, move an entry up or down and rebuild.

## Common jobs

**Change contact details.** Edit `content/site.json` and rebuild. Leave `phone`
empty to keep it off the site.

**Replace the résumé.** Overwrite `docs/Youssef_Kartah_Resume.pdf` with the new
file. Nothing needs rebuilding.

**Edit a project card.** Each entry in `projects.json` has `title`, `headline`,
`kind`, `status`, `desc`, `myPart`, `team`, `tools`, `media` and `result`.
`glance` fills "The short version" at the top of the case study: `problem`,
`approach` (a list), `result`, and `fixes`, a list of `[what went wrong, the fix,
optional label]`; `fixTitle` renames that block. `card` holds the two short lines
(`result`, `fix`) shown on the Projects list. The
same entry feeds the Projects list, the header of the case study and the
next-project link. `status.kind` is `progress` or `done`. `media` picks what
shows beside the description: a `video` (plays on hover), an `image`, or a
`figure` (an SVG from `content/figures/`).

**Tag a number with where it came from.** In any page write `{{ev measured}}`,
`{{ev tested}}`, `{{ev simulated}}`, `{{ev calculated}}`, `{{ev cad}}`,
`{{ev reported}}` or `{{ev estimate}}`. Add a custom label with
`{{ev measured "Flight logs"}}`.

**Add or replace a photo.**

1. Put the `.jpg` in `media-src/`.
2. Run `python3 tools/optimize_images.py` (needs `pip install pillow`). It writes
   WebP copies into `docs/assets/media/` and updates `content/media.json`.
3. Use it in a page: `{{pic src="my-photo.jpg" alt="What the photo shows"}}`.
4. Rebuild.

To wrap a photo in the site's figure style:

```html
<figure class="fig">
  <div class="plate">{{pic src="my-photo.jpg" alt="What the photo shows"}}</div>
  <figcaption class="plate-cap"><span>Fig. 1</span><span>Caption.</span><span>Photo</span></figcaption>
</figure>
```

**Add a project.**

1. Add an entry to `content/projects.json` with a new `slug`, in the position it should appear.
2. Copy `content/pages/work/safran.html` to `content/pages/work/<slug>.html` and rewrite it. Keep `{{case-head}}` at the top and `{{case-next}}` at the bottom.
3. Rebuild, then `node tools/make_og_images.cjs` for its link-preview card.

**Refresh the link-preview images.** `node tools/make_og_images.cjs` redraws the
cards shown when a link is pasted into LinkedIn or a chat. It needs Playwright
(`npm i -D playwright && npx playwright install chromium`).

## Publish

This repository is named `youssefkartah-hub.github.io`, which GitHub publishes
as the account's own site at **https://youssefkartah-hub.github.io/**.

In **Settings → Pages**, set **Source** to **Deploy from a branch**, **Branch**
to `main` and the folder to **`/docs`**. After that, every push to `main`
updates the site within a minute or two.

The site's address is set in `content/site.json` (`url`). It is used for link
previews; everything else uses relative links.

## Motion

Page transitions, the cover animation and scroll reveals are in
`docs/assets/js/site.js` and `site.css`. All of it switches off for visitors who
ask their device for reduced motion, and every page reads correctly with
JavaScript turned off.

## Credits

Type: Archivo, self-hosted under the SIL Open Font License. The licence text is
in `docs/assets/fonts/`.

3D viewer: three.js 0.160.0 (MIT licence, text in `docs/assets/vendor/three/`).
Only the capstone page loads it, and only when a reader presses "Open the 3D
model". The four example modules beside it have their imports pointed at the
local copy. The model file is the payload STEP converted to glTF, merged to one
mesh per part (Y up, metres) so the parts can be moved by name.
