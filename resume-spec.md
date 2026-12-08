# Build spec: "Download Resume" screen

## Goal
Build a single-screen, responsive website that matches the attached design (`Resume_Screen_1.png`). Attach that image along with this file. Use **React** (with Vite, JavaScript), plain CSS and **GSAP** (`gsap` and `@gsap/react`) for all blob animation.

## Assets
I will put all images inside a folder called **`Ui assets`**.
- Use these images for the blobs. Do not redraw or replace them.
- Check the folder for the actual file names before coding. Do not invent names.
- The folder lives at `src/Ui assets/`. Import the files so Vite bundles them (for example `import blob from './Ui assets/<file name>'`).
- If an asset or the resume file is missing, tell me.

## Visual design
Reference canvas: 1440 × 1024. Colours are estimates from the design.
- Background: lime green, about `#91E93A`
- Button: black `#000000`, fully rounded pill, about 1069 × 134, centred horizontally, centre at about y = 500
- Button text: "Download Resume", about `#F0DFF5`
- Download icon: pink, about `#E383A4`, left of the text (use the asset if provided, otherwise inline SVG)
- Font: **Martian Mono** (Google Fonts), regular weight. Adjust size and width to match the design.

## Layers (back to front)
1. Background colour
2. Faded blobs, in a band behind and just above the button
3. Solid blobs, across the bottom area
4. Button, always on top and clickable

Blobs must use `pointer-events: none`. Match their positions, sizes and rotation to the design.

## Animation

### Solid blobs (front)
- Endless gentle float: move 10–20px vertically and a few px sideways
- Slow rotation of about ±10°
- Each blob gets its own duration (3–6s), delay and direction so they never move in sync
- Use `sine.inOut` easing with `yoyo: true` and `repeat: -1`

### Faded blobs (depth layer)
- Same movement at about one third of the speed, with very little rotation
- Soft blur (2–3px)
- Opacity "breathes" slowly between about 0.1 and 0.35, each on its own timing
- Keep the fade towards the button, as in the design

### Click burst
- On button click, solid blobs shoot upward and outward with some spin, then ease back to their places (about 1.2s total)
- The download starts immediately and does not wait for the animation
- Rapid clicks must not stack or leave blobs out of place
- Resume the idle float afterwards

## React implementation
- Use the `useGSAP` hook with a scoped container ref, so animations are cleaned up on unmount and do not double up in Strict Mode
- Wrap the click burst in `contextSafe`
- Target blobs with refs or scoped class names; do not drive animation frames through React state
- Keep blob positions, sizes and timings in one data array and map over it
- Use `gsap.matchMedia()` for reduced motion and phone layouts

## Button behaviour
- Real link with the `download` attribute, using the imported URL of `src/Ui assets/resume.pdf` (`import resumeUrl from './Ui assets/resume.pdf'`), saved as `resume.pdf`
- Subtle hover and press scale
- Visible keyboard focus state

## Quality requirements
- Responsive from 360px wide upward: scale the button and text, and show fewer or smaller blobs on phones
- No horizontal scrolling
- Animate only transforms and opacity; keep blur static
- Respect `prefers-reduced-motion`: show blobs still, with no float or burst

## Structure
- `src/App.jsx`
- `src/components/BlobField.jsx` (both blob layers and their animation)
- `src/components/DownloadButton.jsx`
- `src/data/blobs.js`
- `src/index.css`
- `src/Ui assets/`
