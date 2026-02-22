# Product Requirements Document
## Random Sprout — Editorial Layout Cycler

**Version:** 1.0  
**Status:** Implemented  
**Stack:** Vanilla HTML / CSS / JavaScript (no build toolchain)  
**Deliverables:** `index.html`, `style.css`, `script.js`

---

## 1. Overview

Random Sprout is an interactive editorial layout demonstration tool. It renders a single page of magazine-style content — headlines, body copy, pull quotes, feature cards, profile details, and colour blocks — and allows a user to cycle through seven distinct layout compositions by clicking a circular logo button at the top of the page. When a new layout is selected, all page elements animate to their new positions rather than the page reloading or fading.

The primary purpose is to showcase how the same set of content components can be arranged in fundamentally different editorial compositions within a consistent grid system, with the transition between layouts being itself a design statement.

---

## 2. Source Material

Seven PDF layout references (`Lorem_Layout_1.pdf` through `Lorem_Layout_7.pdf`) were provided as design references. Each PDF shows the same set of content blocks — hero title, body text columns, pull quote, profile card, feature cards, teal colour panels, and dark image blocks — arranged differently across a shared five-column grid. All body copy in the reference files is lorem ipsum placeholder text.

The implementation was derived by:
- Identifying all recurring content components across the seven layouts
- Abstracting them into a single set of HTML elements, each with a unique `id`
- Defining per-layout CSS `grid-area` rules that reposition those elements to match each reference composition
- Preserving the shared design language: teal/dark palette, serif display type, monospaced labels

---

## 3. Content Components

The page contains the following named content blocks, all rendered as direct children of the main CSS grid container:

| ID | Element | Description |
|----|---------|-------------|
| `leftNav` | `<nav>` | Vertical navigation list (LOREM / IPSUM / DOLOR / SIT / AMET) |
| `labelTop` | `<div>` | Rotated vertical text label, upper side column |
| `labelBottom` | `<div>` | Rotated vertical text label, lower side column |
| `heroArea` | `<div>` | Hero title (`<h1>`) and primary CTA button ("Random Sprout") |
| `heroImage` | `<div>` | Teal colour block used as a hero image placeholder |
| `profileCard` | `<div>` | Thumbnail square, uppercase title, and webpage link |
| `bodyColumns` | `<div>` | Unified body text block; splits into 1 or 2 balanced CSS columns depending on layout |
| `bodyTertiary` | `<div>` | A third, independent body text column used in select layouts |
| `pullQuote` | `<div>` | Teal-background blockquote with attribution |
| `wideText` | `<div>` | Full-width single-paragraph text band |
| `accentCallout` | `<h2>` | Large teal-coloured secondary headline |
| `featureCards` | `<div>` | Grid of 2 or 3 feature cards, each with a circular icon, title, and short copy |
| `quotePanel` | `<div>` | Teal-background panel with italic quote and attribution |
| `darkSquare` | `<div>` | Dark navy square used as a decorative image or visual anchor |

Each layout shows a subset of these components; elements not used in a given layout are set to `display: none`.

---

## 4. Grid System

### Desktop (> 1024px)

The main grid uses **7 explicit columns**: one narrow side column on each edge (80px fixed) and five equal content columns in between.

```
[side-L 80px] [col-1] [col-2] [col-3] [col-4] [col-5] [side-R 80px]
```

The side columns host the rotated vertical labels. The left nav occupies the left side column and spans multiple rows. All primary content occupies columns 2–6. Column and row gaps are `24px`.

### Tablet (≤ 1024px)

The side columns are dropped. The grid becomes **5 equal content columns** with `18px` gaps. The left nav and rotated labels are hidden. All per-layout grid-area assignments are remapped to the 5-column coordinate space.

### Mobile (≤ 600px)

The grid collapses to **2 equal columns** with `14px` gaps. All per-layout grid-area specificity is overridden with a single universal stacking order applied via `[class*="layout-"]` selectors. Body text renders as a single column. Feature cards stack to one column.

---

## 5. Layout Definitions

Each of the seven layouts is activated by adding a class (`layout-1` through `layout-7`) to the `.page-grid` container. Each class overrides the `grid-area` of every participating component. Hero title text and accent callout text also change per layout to reflect the unique heading from each source PDF.

### Layout 1
Hero title spans columns 2–5 with no background. Teal image block occupies the far right column. Profile card sits below the hero. Body text occupies a single column at left, with a large teal pull quote panel spanning the remaining columns alongside it. Three-column feature cards appear at the bottom. Accent callout appears above the feature cards.

### Layout 2
Hero spans the full width of all five content columns with a teal background, title and CTA contained within. Body columns (2-col balanced flow) sit below the hero alongside a tertiary text column. Accent callout spans full width below. Feature cards and a dark square accent appear in the lower right.

### Layout 3
Full-width teal hero with title inside. Below, a profile card sits left and an accent callout spans the remaining columns. Body columns (2-col) occupy the left and centre area, with a tertiary column at the far right. Three-column feature cards fill the bottom row. A dark square anchors the right of the second row.

### Layout 4
Full-width teal hero. Accent callout and a tall teal quote panel divide the second row, with the quote panel spanning down into the body text row. Body columns (2-col balanced) sit below the callout. Two-column feature cards span the full width at the bottom.

### Layout 5
Hero and image block sit side by side, with no teal background on the hero itself. Profile card and accent callout divide the second row. Body text occupies a single column at left. Feature cards are stacked vertically in a single column at right with a horizontal card layout (icon + text inline). A quote panel and dark square block occupy the lower right.

### Layout 6
Hero spans four columns with a teal background; a dark square occupies the fifth column at the same row, aligned to full height. Profile card anchors the far right of the second row. Body columns (2-col) fill the left four columns below the hero. Accent callout spans the same four columns beneath. Two feature cards appear at lower left; a tall quote panel anchors the lower right.

### Layout 7
A narrower teal hero spans the left three columns; a profile card fills the right two columns in the same row. Accent callout sits below the hero. Body columns (2-col) span the centre left. A small quote panel occupies the far right alongside the body text. Feature cards (2-col) and a teal decorative block fill the bottom two rows.

---

## 6. Layout Cycling Interaction

### Trigger
Clicking the circular logo button (`.logo-circle`, `#cycleBtn`) in the page header advances to the next layout in sequence. After layout 7, the cycle wraps back to layout 1.

### Animation — FLIP Technique
Layout transitions use the **FLIP animation technique** (First, Last, Invert, Play) to animate all elements to their new grid positions:

1. **First** — `getBoundingClientRect()` is called on every animated element to record its current pixel position and dimensions.
2. **Last** — The new layout class is applied to the grid container, causing an instant reflow to the new composition.
3. **Invert** — The delta between each element's old and new position is calculated (`dx`, `dy`, `scaleX`, `scaleY`). A `transform: translate() scale()` is applied to warp each element back to its previous visual position with `transition: none`, then a forced reflow is triggered with `void el.offsetHeight`.
4. **Play** — The inverted transform is removed (set to `translate(0,0) scale(1,1)`) and a CSS transition is added, causing each element to animate smoothly to its true new position.

### Appearing Elements
Elements that are hidden in the current layout but visible in the next one receive a `flip-entering` class, triggering a keyframe animation: `opacity: 0 → 1`, `scale: 0.92 → 1`, with a small stagger delay based on their position in the component list.

### Disappearing Elements
Elements that are visible in the current layout but hidden in the next one are handled by creating a fixed-position DOM clone ("ghost") overlaid at the element's last known coordinates. The ghost receives a `flip-exiting` keyframe animation (`opacity: 1 → 0`, `scale: 1 → 0.94`) and removes itself from the DOM when the animation ends.

### Locking
A boolean `isTransitioning` flag blocks re-entry while an animation cycle is in progress. The lock releases after 800ms.

---

## 7. Typography

| Role | Font | Weights |
|------|------|---------|
| Display / headings | Playfair Display (Google Fonts) | 400, 700, 400 italic |
| Body / UI | DM Sans (Google Fonts) | 300, 400, 500 |
| Labels / monospace | DM Mono (Google Fonts) | 400, 500 |

Hero title font size is fluid: `clamp(28px, 3.5vw, 48px)`. Callout title is `clamp(20px, 2.5vw, 32px)` on desktop, reduced to `clamp(18px, 5vw, 26px)` on mobile.

---

## 8. Colour System

All colours are defined as CSS custom properties on `:root`:

| Variable | Value | Usage |
|----------|-------|-------|
| `--teal` | `#c8ddd8` | Background panels, hero areas, pull quotes |
| `--teal-dark` | `#4a7c74` | Accent text (callouts, links, labels) |
| `--dark` | `#1a1f2e` | Primary text, dark image blocks, buttons |
| `--dark-mid` | `#2c3344` | Blockquote text |
| `--text` | `#222` | Default body text |
| `--text-muted` | `#555` | Secondary body copy |
| `--bg` | `#f9f8f5` | Page background |

---

## 9. Z-Index Layering

To ensure text always renders above colour/image blocks — particularly in layouts where grid areas overlap — all elements are explicitly layered:

- **z-index: 0** — Image/colour blocks with no text content: `.hero-image`, `.dark-square`, `.profile-thumb`
- **z-index: 1** — All text-bearing containers: `.hero-area`, `.profile-card`, `.body-text`, `.pull-quote`, `.quote-panel`, `.accent-callout`, `.feature-cards`, `.wide-text`, `.left-nav`, `.side-label`
- **z-index: 2** — Elements actively undergoing FLIP animation (`.flip-animating`), ensuring they composite above all static siblings during movement
- **z-index: 100** — Ghost clones created during disappear animations, overlaid on top of the entire page
- **z-index: 200** — Hamburger button (fixed, above all page content)
- **z-index: 299–300** — Navigation backdrop and overlay panel

All elements using z-index carry `position: relative` to establish a stacking context.

---

## 10. Linked Column Text Flow

Body text across the two primary content columns is managed by a single unified element (`#bodyColumns`) rather than two independent divs. CSS multi-column layout is used to flow text between the visual columns:

```css
.body-columns {
  column-count: 2;
  column-gap: var(--col-gap);
  column-fill: balance;
  orphans: 3;
  widows: 3;
}
.body-columns p {
  break-inside: avoid;
}
```

The `column-fill: balance` directive causes the browser to distribute paragraphs evenly so both columns reach the same height. `column-count` is set to `1` in layouts where the block occupies only a single grid column width (layouts 1 and 5) and in all responsive breakpoints below desktop.

---

## 11. Responsive Navigation

### Desktop (> 1024px)
The left nav (`#leftNav`) is positioned within the CSS grid as a content block, occupying the left side column and spanning multiple rows. It is visible at all times.

### Tablet and Mobile (≤ 1024px)
The in-grid left nav is hidden (`display: none`). A fixed-position hamburger button appears at top-left. Tapping it opens a slide-in navigation overlay panel.

#### Hamburger Button
- Fixed at `top: 16px; left: 16px`, `z-index: 200`
- Three `<span>` bars animate on open: bar 1 rotates to `+45°`, bar 2 fades out, bar 3 rotates to `–45°`, producing an ✕
- Hidden on desktop via `display: none`; shown on tablet/mobile via `display: flex`

#### Navigation Overlay
- `position: fixed`, `width: 240px`, slides in from the left via `transform: translateX(-100%)` → `translateX(0)`
- `z-index: 300`, dark navy background (`var(--dark)`)
- Contains the same five nav items as the desktop sidebar, styled in white DM Mono
- A backdrop (`#navBackdrop`) at `z-index: 299` dims the page behind the panel

#### Dismiss Behaviour
The overlay closes on: ✕ button click, backdrop click, or `Escape` key. `document.body.style.overflow = 'hidden'` prevents background scroll while open.

---

## 12. Footer

The footer is a three-column CSS grid: small-print text at left, brand name centred, social icons at right. On mobile it collapses to a single-column vertical stack. The footer is outside the main `.page-grid` and is not part of the layout cycling system.

---

## 13. Accessibility Notes

- The hamburger button carries `aria-label="Open menu"` and `aria-expanded` toggled by JS
- The nav overlay carries `aria-hidden="true"` toggled to `"false"` when open
- The cycle button carries `aria-label="Cycle layout"` and a visible `title` tooltip
- The layout indicator (`#layoutIndicator`) displays the current layout number as plain text (e.g. "Layout 3 / 7")
- All interactive elements are native `<button>` elements, keyboard focusable by default
- `orphans: 3` and `widows: 3` on `.body-columns` prevents typographically poor line breaks

---

## 14. File Structure

```
/
├── index.html      # All markup; one HTML file, no templates
├── style.css       # All styles: base, components, 7 layout definitions, responsive
└── script.js       # FLIP engine, layout cycling, hamburger nav
```

No build step, no dependencies, no package manager. Google Fonts are loaded via `<link>` in the document `<head>`. The project runs directly from the filesystem or any static file server.

---

## 15. Known Constraints and Out of Scope

- **Content is placeholder only.** All text is lorem ipsum. No CMS integration, data binding, or dynamic content loading is in scope.
- **Images are colour blocks.** All image placeholders are CSS background-colour divs. No actual image assets are used.
- **No persistent state.** The current layout is not saved to `localStorage` or any other storage. Reloading the page always returns to layout 1.
- **No back/forward navigation.** The URL does not update when cycling layouts; browser history is unaffected.
- **Seven layouts fixed.** The number of layouts is hardcoded. Adding or removing a layout requires changes to CSS (new `.layout-N` ruleset), JS (`TOTAL_LAYOUTS` constant and content arrays), and HTML if new component IDs are introduced.
- **No IE/legacy browser support.** The implementation uses CSS Grid, CSS custom properties, CSS multi-column layout, `getBoundingClientRect`, and `requestAnimationFrame`-adjacent patterns. Modern evergreen browsers only.
