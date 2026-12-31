# Progress

## WEB-1: smooth hero scroll (2026-12-26)

### Changes
- `public/assets/js/main.js`
  - `--p` is gone. `paintHero()` writes transform/opacity to the tile rows, phone wrapper and headline block, and runs again after a grid switch.
  - `update()` reads all layout first, then writes. Hero work is skipped when the hero is off screen or progress is unchanged.
  - `#top.still` is set while scrolling (until 150 ms after) and when the hero is off screen.
  - At 640px and below only tiles that can be seen are created. Rebuilt on crossing 640px, and on a width change below it.
  - The header's `at-top` class moved into `update()`; `over-hero` is new.
- `public/index.html`
  - `.still` pauses bob, pop, pan, ring and doodle. The burst intro keeps running.
  - Tile mask replaced by a static `.tile-fade` gradient to `var(--bg)`. The tile wrapper now has `overflow: hidden`, because the mask was also clipping the tiles.
  - Solid header with no blur over the hero; no blur on the grid switch.
  - `will-change` on rows and phone, plus the headline block (not in the request).
  - Lighter tile shadow at 640px and below. Row scale-on-scroll and the `.12s` transitions removed.

### Behaviour differences
- With reduced motion on, the scroll drift and headline fade are now off (before, they still ran).
- Rows no longer grow while scrolling.
- The fade now covers the background glow and doodles outside the ellipse instead of letting them show through. Hard to see in screenshots.
- On phones the intro burst has fewer tiles, because never-visible ones are not created (36 to 20 masonry, 55 to 32 squares at 390px).

### Scroll trace
Headless Edge on the dev PC (Intel Iris Xe), motion forced on, wheel-driven scroll 1000px down and up, five runs, median. No CPU throttling.

| | Mobile 390px before | after | Desktop 1440px before | after |
|---|---|---|---|---|
| p95 frame gap (ms) | 66.8 | 17.0 | 66.7 | 33.4 |
| Frames over 20 ms | 55 | 12 | 51 | 31 |
| Style recalc (ms per second) | 258 | 37 | 217 | 29 |
| Script (ms per second) | 267 | 46 | 222 | 34 |
| Layerize (ms per second) | 43 | 106 | 118 | 250 |

Layerize rose: more frames are produced and there are more separate layers.

A 4x CPU throttle run (three runs) was much noisier and slow both ways: median frame gap 150 to 83 ms mobile, 301 to 200 ms desktop.

### Checked
No console errors; `.still`, pause states, header states, grid switch, resize across 640px, reduced motion; before/after screenshots in both themes and grids; culled against unculled phone layout (identical at 390, 430 and 640px once grid transitions had finished).

### Not verified
- No real phone, Safari/iOS or Firefox. Touch scrolling could not be simulated (headless touch gestures did not scroll).
- Arabic and Bangla layouts were not screenshotted.
- There is no "UI task checklist" section in `CLAUDE.md`.

### Phone testing
`npx wrangler dev --ip 0.0.0.0`, then open `http://<PC IP address>:8787` on a phone on the same Wi-Fi. Turn the phone's reduce-motion setting off to see the drift.

## Logo refresh (2026-12-26)
- The wordmark image is replaced by the icon mark plus "Petto" in Fraunces (header and footer, all 11 pages). Shared styles: `public/assets/css/brand.css`.
- Mark: `public/assets/logo/petto-mark.png`, cropped from `02_android_adaptive_foreground_1024x1024.png`. Favicon now uses it on coral.
- Landing page: faint static marks behind offer, feed, inside-the-app, vets and the sign-up card; app icon in the hero phone.
- The old `petto-logo-*.svg` files are no longer referenced by the pages but are kept.
- Not verified: real phones, Safari, Firefox. The mark is a PNG; an SVG original would be sharper on very large, high-density screens.

## "Scroll through Petto" on phones (2026-12-26)

- Up to 640px wide only (tablets and desktop unchanged): the title sits at the top of the pinned area, the steps at the bottom, and the phone mockup is scaled to the room between them (`fitAppPhone()` in main.js sets `--ps` and `--ph`).
- Screen name is 32px (was 22px).
- The mockup frame is shortened to as little as 500px (of 580) before scaling; no screen content is clipped.
- Phone mockup width, before to after: 390x844 224 to 320, 430x932 224 to 369, 390x664 224 to 219, 360x640 224 to 206, 320x568 224 to 165. On the short sizes the old layout ran off the bottom of the screen; it now fits.
- Checked in headless Edge: en/bn/ar, console errors, resize between desktop and mobile. Not checked: real phones, Safari, landscape.

## WEB-2: new "Everything pets need" card images (2026-12-27)

Files (public/assets/img/): `offer-{profiles,vets,lost-found,adopt-help}-{desktop,phone}.webp`, sources in `petto-website-source/offer/`.
- Desktop 2560x1170, 238-278 KB, copied unchanged. Phone 1080x1480, 89-93 KB, re-encoded at quality 80 (sources were 150-161 KB). No cropping in the exports.
- `<picture>` switches at 640px. Alt text updated in en, bn, ar. The four old JPGs were deleted (only the cards used them).
- object-position: cards 1 and 3 `0% 50%`, cards 2 and 4 `100% 50%`, phones `50% 0%`.

Changes beyond the brief:
- Card 2 text is now at the bottom on phones (approved in chat: the new image has the vet and cat at the top).
- 641-1200px: bottom fade instead of side fade, because the text sits over the image there.
- Arabic above 1200px: cards 2 and 4 text block narrowed to 440px so it stays off the characters.

Known limits:
- Phones: card 4's sleeping dog sits behind the card label, and card 3's small cat under the street lamp is hidden behind the text.
- 641-1200px: the text and fade cover paws and lower bodies; faces stay clear.
- Not checked: real phones, Safari, Firefox. No "UI task checklist" section exists in CLAUDE.md.

Checked in headless Edge at 390, 768, 1024, 1101, 1201, 1280, 1366, 1920 px (1366 and 390 also in ar and bn): correct file loads, no console errors, no broken images, no sideways overflow in ar/bn.

## Feature cards: dark text, no dark fade (2026-12-27)

Replaces the fade and text placement notes in the WEB-2 section above.
- The `.offer-shade` overlays are removed. Each card has its own `--paper`, `--ink`, `--ink2` colours.
- Above 1000px the text sits on the empty side of the artwork (narrower column up to 1200px; card 3 is lifted to clear the lamp and cat).
- At 1000px and below the artwork is on top and the text below it on the card colour; cards are taller than before and stick a little higher on the screen.
- Not checked: real phones, Safari, Firefox.

## WEB-3: animated screen in the hero phone (2026-12-27)

### Changes
- `public/index.html`: hero `.phone` content replaced by the `.pa-screen` markup; `pa-` CSS copied unchanged from `petto-website-source/phone/petto-phone-screen.html`; screen radius 37px; new aria-label (English only, this label was never translated).
- Pausing uses WEB-1's `#top.still` (scrolling until 150ms after, and hero off screen), plus `#top.tab-hidden`, set in `public/assets/js/main.js` on `visibilitychange`.
- Reduced motion: the source rule holds every `pa-` animation on its first frame.

### Checked (headless Edge)
- 1440px dark/light/ar and 390px en/ar: screen 266x566 sits exactly inside the 7px frame, artwork not mirrored, no console errors.
- All 35 animations pause while scrolling, off screen and in a hidden tab (hidden state simulated), and resume from the held time.
- Reduced motion: held at time 0, screen looks complete.
- Blur on `.pa-shade`, no CPU throttle: median frame gap 16.7ms with and without it (390px, one run each; frames over 20ms while scrolling 5 with, 2 without). No sign of a problem. 4x throttle runs were too noisy to compare, and repeat runs stalled.

### Found, not changed
- Arabic at 390px: the hero phone sits against the left edge instead of centred. The committed version does the same.
- `.app-icon` styles in `brand.css` now have no user in the hero.

### Not verified
- No real phone, Safari/iOS or Firefox.
- No "UI task checklist" section exists in `CLAUDE.md`.

## WEB-4: new version of the hero phone animation (2026-12-27)

- `public/index.html`: `pa-` CSS and `.pa-screen` markup replaced with the new `petto-website-source/phone/petto-phone-screen.html`.
- Differences from WEB-3: stronger colours, shorter animation durations, larger sparks, adjusted blob sizes and logo shadow (blur 5.5px to 6px).
- Kept: 37px radius, pausing (`.still`, `.tab-hidden`), reduced motion, frame and movement. aria-label unchanged (same content, English only).
- Only transform and opacity are animated. One filter (the logo shadow blur, as before). Nothing external.
- Code check only: new CSS and markup appear once each, no duplicate or unused `pa-` keyframes. Not tested in a browser or for performance (as asked).
- No "UI task checklist" section exists in `CLAUDE.md`.

## Hero grid toggle removed (2026-12-27)
- The Masonry/Squares switch is gone from `public/index.html` and `main.js`; tiles are always Masonry. The Squares layout code and the `grid*` strings remain, unused.
- Code check only, no browser test by Claude.

## WEB-5: "See the app" instead of early access (2026-12-27)

- Home page: nav and menu buttons say "See the app" and link to `/app/`; footer right column is "Coming soon to Android" with one button. Email form, its handler and the `eaP`, `email`, `notify` strings removed; `soonH`, `soonP` added (en/bn/ar).
- The menu closes when its button is used.
- Code check only, no browser test by Claude. Layout in themes, Arabic and phone width not looked at.

### Other early access / sign-up wording (not changed)
- "Get early access" buttons to `/#join` in the header of: 404, app, child-safety, delete-account, features, guidelines, help, privacy, terms, vets. The one on `/app/` now sends people in a circle.
- "Download now" / "Download Petto" buttons lead to `#join` (home hero and vets section; bottom of 404, app, features, help, vets), where there is nothing to download.
- `/help/`: "How do I sign up? Download the app..." and "Choose Vet when you sign up" (describe the app, not yet downloadable).
- Vet steps "Sign up as a vet" (`vs1t`); `/app/` lead "from your first sign-up"; privacy page mentions sign-up codes.
- Seen while searching: home Q&A answer `a4` shows the placeholder "[ANSWER: Android first; iPhone plans to confirm]" in all three languages, on the live site too.

## WEB-6: screen tour slider on /app/ (2026-12-27)

- `public/app/index.html`: the tour is a slider with previous/next buttons (48px; beside the heading, below the slider up to 640px), progress bar, hidden scrollbar, `scroll-padding` so the first phone lines up with the heading. "Scroll sideways" text removed.
- `public/assets/js/inner.js`: button states, progress, arrow keys, mouse drag (snap off until the release glide stops), no smooth motion with reduced motion. Touch is native. No libraries.
- "Download Petto" buttons are now the plain label "Coming soon to Android": 404, app, features, help, vets (hero and footer), and the home vets section (translated; `vCta` removed).
- Not changed: the home hero "Download now" button (same problem, different label), "Get early access" header buttons on inner pages, the "01 Download Petto" step heading.
- Code check only; not tried in a browser. No "UI task checklist" section exists in `CLAUDE.md`.
- Committed after approval.

## WEB-7: real app screenshots in the phone screens (2026-12-31)

### Changes
- `public/assets/img/screens/`: nine WebP files, 720px wide, quality 82, 28-78 KB.
- `public/assets/css/brand.css`: shared `.phone.shot` / `.shot-img` (frame takes the screenshot's shape).
- `public/app/index.html`: all 9 tour screens.
- `public/index.html`: Home, Pet profiles and Find a vet steps. `#appPhone` is 590px tall (was 580).
- `public/features/index.html`: profiles (03), vets (07), feed (05), adopt (08).
- `public/assets/js/main.js`: the phone is scaled, never shortened (`--ph` removed); hidden screens get `aria-hidden`.
- `public/assets/js/petto-text.js`: alt text in en/bn/ar. `/app/` and `/features/` are English only.
- `screens-source/` is in `.gitignore` and staged for removal from tracking.

### Left code-drawn
- Home phone steps 4 (Vet profiles) and 5 (Messages): no screenshot shows them.
- Features "Lost & Found": screenshot 05 could serve, but it is already used for The feed on the same page.
- Features "Help": no screenshot shows a help request.
- Hero animation: not touched.

### Text that the screenshots do not show (not changed)
| Where | Text | Screenshot |
|---|---|---|
| /app/ Welcome | Choose pet owner or vet | Create account / log in only |
| /app/ Home; home step 1 | vets nearby | Recent posts, a Find a vet button, no vets |
| /app/ Pet profile; home step 2 | vaccines, allergies, private health notes | Photo, breed, age, gender, bio |
| /app/ Add a pet | basics, photos, health | Step 1 (Basics) of 3 only |
| /app/ The feed | from your district; "Moments" | "Posts from everywhere"; filter is "Activity" |
| /app/ Find a vet; home step 3; features | by district (and area) | Distance radius, Nearby / All vets |
| /app/ Library | saved and liked | Liked only |
| /features/ Pet profiles | main pet, vaccines, primary vet, privacy | Not visible |
| /features/ Adoption | vaccines, neutering, temperament | Not visible |

### Other
- The screenshots have no status bar and no bottom tab bar, only blank space at the top. Nothing is cropped from them.
- Screenshots are light theme and English, also on the dark, Bangla and Arabic pages.
- `screens-source/` was committed and pushed in `8b49176`, before this task's instruction. The repository is public; removing it from tracking does not remove it from history.

### Checked (headless Edge, `wrangler dev`)
390x844, 360x640, 1440x900; home also in Arabic. No console errors, broken images or sideways overflow; screen ratio 0.462 everywhere.

### Not verified
Real phone, Safari/iOS, Firefox, light theme, Bangla layout, touch and mouse dragging of the tour. No "UI task checklist" section exists in `CLAUDE.md`.

## WEB-7C and WEB-7D: light/dark screens, missing screens, new offer slides (2026-12-31)

Committed and pushed on the user's instruction in chat.

### App screens
- 24 WebP files in `public/assets/img/screens/` (720px, quality 82, `-dark` pairs). Each phone holds a light and a dark `<img>`; `brand.css` shows the one matching `data-theme`. Both are lazy, so the hidden one is not downloaded until the theme is switched.
- Added vet profile, messages and chat: `/app/` tour (after Find a vet) and home "Scroll through Petto" (now six steps, section 4000px).
- Messages (1080x2460) and chat (1080x2400) are taller than the others: same frame height, slightly narrower, so the tab bar and message box are not cut.
- Replaced the drawn vet cards on the home vets section and `/vets/`. Features: Lost & Found uses 05 (same image as The feed), Help uses 06.
- "Coming soon" removed from Messages; `/features/` "Coming next" now lists vet bookings only.

### Offer slides
- 16 WebP files: desktop 162-268KB, phone 101-119KB (quality 85-88). URLs carry `?v=2`.
- `--paper`, `--ink`, `--ink2` moved from inline styles to CSS, per theme (and phone width). Lowest measured text contrast 4.9:1.
- Card 4 alt text rewritten in en, bn, ar.
- Layout changes: card 3 on phones puts the text below the whole picture; card 3 at 1001-1200px shifts the image and lifts the text; cards 1 and 3 narrow the text above 1200px; card 1 heading is 60px at 1201-1300px.

### Not changed
- Hero animation; the home feed demo (`#feed`), which is an interactive component, not an app screenshot.
- Privacy and delete-account pages still say messages can include photos and files (legal disclosure).
- Earlier list of page text the screenshots do not show (owner/vet choice, vets nearby, health details, district search).

### Known limits
- Card 1: the right-hand polaroids are partly cropped on some widths (about 1001-1280px) and at 768px.
- Card 3 at 641-1000px: the lamp, cat and house are cropped out.
- Right after a theme switch, the other image downloads, so a phone or card can be briefly blank on a slow connection.

### Checked (headless Edge, `wrangler dev`)
Both themes; screens at 360, 390, 1440; offer cards at 360-1920 (11 widths), plus ar and bn. No console errors or sideways overflow; only the current theme's images load; switching needs no reload.

### Not verified
Real phone, Safari/iOS, Firefox, touch. Banding and blur were judged on scaled screenshots only. No "UI task checklist" section exists in `CLAUDE.md`.
