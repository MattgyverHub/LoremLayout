# Design Document: Random Sprout Editorial Layout Cycler

## Overview

The Random Sprout Editorial Layout Cycler is a vanilla JavaScript application that demonstrates editorial design flexibility by animating 14 content components through 7 distinct layout compositions. The system uses the FLIP animation technique (First, Last, Invert, Play) to create smooth, performant transitions between layouts while maintaining a responsive grid system across desktop (7-column), tablet (5-column), and mobile (2-column) breakpoints.

### Core Design Principles

1. **Zero Build Complexity**: Three files (HTML, CSS, JS) that run directly in browsers without compilation
2. **Animation Performance**: FLIP technique minimizes layout thrashing and uses GPU-accelerated transforms
3. **Progressive Enhancement**: Desktop-first grid that gracefully degrades to mobile stacking
4. **Semantic Structure**: CSS Grid for layout, native HTML elements for accessibility
5. **State Simplicity**: Single source of truth (current layout number) drives all visual changes

### Key Technical Decisions

- **CSS Grid over Flexbox**: Grid's named areas provide declarative layout definitions that map cleanly to the 7 layout compositions
- **FLIP over CSS Transitions**: FLIP gives precise control over element lifecycle (appearing, moving, disappearing) with independent timing
- **Class-based Layout Switching**: Each layout is a CSS class (`.layout-1` through `.layout-7`) that redefines grid-area assignments
- **Ghost Elements for Exits**: Cloning disappearing elements allows them to animate independently while the real element is hidden
- **Media Query Breakpoints**: 1024px and 600px thresholds align with common device categories and grid column reductions

## Architecture

### System Diagram

```mermaid
graph TB
    subgraph "User Interface Layer"
        HTML[index.html<br/>14 Content Components]
        CSS[style.css<br/>Grid + Layout Classes]
        CycleBtn[Cycle Button]
        HamBtn[Hamburger Button]
    end
    
    subgraph "JavaScript Layer"
        LC[LayoutCycler Module]
        FLIP[FLIP Engine]
        Nav[Navigation Controller]
        State[Layout State]
    end
    
    subgraph "Browser APIs"
        DOM[DOM Manipulation]
        CSSOM[CSSOM - getBoundingClientRect]
        RAF[requestAnimationFrame]
    end
    
    CycleBtn -->|click| LC
    HamBtn -->|click| Nav
    LC -->|update state| State
    LC -->|trigger| FLIP
    FLIP -->|measure| CSSOM
    FLIP -->|animate| RAF
    FLIP -->|manipulate| DOM
    State -->|apply class| CSS
    CSS -->|render| HTML
    Nav -->|toggle| DOM
```

### Module Responsibilities

#### LayoutCycler Module
- **Purpose**: Orchestrates layout transitions and maintains current state
- **Responsibilities**:
  - Track current layout number (1-7)
  - Handle cycle button clicks with transition locking
  - Apply layout class to grid container
  - Update dynamic text content (hero title, accent callout)
  - Update layout indicator display
  - Trigger FLIP animation sequence
- **State**: `currentLayout` (integer 1-7), `isTransitioning` (boolean)

#### FLIP Engine
- **Purpose**: Implements smooth animations using First, Last, Invert, Play technique
- **Responsibilities**:
  - **First**: Record initial positions/dimensions of all visible components
  - **Last**: Apply new layout class and record final positions
  - **Invert**: Calculate deltas and apply inverse transforms
  - **Play**: Remove transforms with CSS transitions
  - Handle three animation types: repositioning, appearing, disappearing
  - Create and manage ghost elements for exits
  - Apply z-index layering during animations
  - Clean up animation classes and ghost elements
- **State**: Transient (position maps, ghost element references)

#### Navigation Controller
- **Purpose**: Manages responsive navigation overlay on mobile/tablet
- **Responsibilities**:
  - Toggle hamburger button animation (bars → X)
  - Show/hide navigation overlay with slide-in animation
  - Manage backdrop element
  - Lock/unlock body scroll
  - Handle close triggers (close button, backdrop click, Escape key)
  - Update ARIA attributes for accessibility
- **State**: `isNavOpen` (boolean)

### Data Flow

1. **User clicks cycle button** → LayoutCycler receives event
2. **LayoutCycler checks lock** → If transitioning, ignore; else proceed
3. **LayoutCycler increments state** → `currentLayout = (currentLayout % 7) + 1`
4. **LayoutCycler triggers FLIP** → Pass old and new layout numbers
5. **FLIP measures First** → `getBoundingClientRect()` on all visible components
6. **LayoutCycler applies new class** → Grid container gets `.layout-N`
7. **FLIP measures Last** → `getBoundingClientRect()` on all now-visible components
8. **FLIP calculates Invert** → Delta for each component: `deltaX = first.left - last.left`
9. **FLIP applies transforms** → `transform: translate(deltaX, deltaY) scale(scaleX, scaleY)`
10. **FLIP triggers Play** → `requestAnimationFrame` → remove transforms with transition
11. **FLIP handles exits** → Clone disappearing elements as ghosts, animate opacity/scale
12. **FLIP handles entries** → Apply `.flip-entering` class, animate opacity/scale
13. **LayoutCycler updates text** → Set hero title and accent callout from layout config
14. **LayoutCycler releases lock** → After 800ms, allow next transition

## Components and Interfaces

### HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Random Sprout</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@400;500&display=swap">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- Hamburger button (mobile/tablet only) -->
  <button class="hamburger-btn" aria-label="Open menu" aria-expanded="false">
    <span class="bar"></span>
    <span class="bar"></span>
    <span class="bar"></span>
  </button>

  <!-- Navigation overlay (mobile/tablet) -->
  <div class="nav-backdrop" aria-hidden="true"></div>
  <nav class="nav-overlay" aria-hidden="true">
    <button class="nav-close" aria-label="Close menu">×</button>
    <ul class="nav-list">
      <li><a href="#home">Home</a></li>
      <li><a href="#about">About</a></li>
      <li><a href="#work">Work</a></li>
      <li><a href="#contact">Contact</a></li>
    </ul>
  </nav>

  <!-- Main grid container -->
  <div class="page-grid layout-1">
    <!-- Side column navigation (desktop only) -->
    <nav class="left-nav">
      <ul class="nav-list">
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#work">Work</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>

    <!-- Rotated labels (desktop only) -->
    <div class="left-label">RANDOM SPROUT</div>
    <div class="right-label">EDITORIAL LAYOUTS</div>

    <!-- 14 Content Components -->
    <div class="hero-area">
      <h1 class="hero-title">Exploring the Boundaries of Editorial Design</h1>
    </div>

    <div class="hero-image"></div>

    <div class="body-columns">
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit...</p>
      <!-- Multiple paragraphs -->
    </div>

    <div class="pull-quote">
      <blockquote>"Design is not just what it looks like. Design is how it works."</blockquote>
    </div>

    <div class="profile-card">
      <div class="profile-thumb"></div>
      <h3>Jane Designer</h3>
      <p>Creative Director</p>
    </div>

    <div class="accent-callout">
      <h2 class="callout-title">Seven Layouts, One Story</h2>
    </div>

    <div class="feature-card-1">
      <h4>Feature One</h4>
      <p>Description text...</p>
    </div>

    <div class="feature-card-2">
      <h4>Feature Two</h4>
      <p>Description text...</p>
    </div>

    <div class="feature-card-3">
      <h4>Feature Three</h4>
      <p>Description text...</p>
    </div>

    <div class="tall-quote-panel">
      <blockquote>"Typography is the craft of endowing human language with a durable visual form."</blockquote>
    </div>

    <div class="dark-square"></div>

    <div class="small-caption">
      <p>Image caption or metadata</p>
    </div>

    <div class="footer-credits">
      <p>© 2024 Random Sprout. All rights reserved.</p>
    </div>

    <!-- Cycle button -->
    <button class="cycle-btn" aria-label="Cycle layout" title="Cycle layout">
      <svg><!-- Logo SVG --></svg>
      <span class="layout-indicator">1</span>
    </button>
  </div>

  <script src="script.js"></script>
</body>
</html>
```

### CSS Architecture

#### Grid System

The grid system uses CSS Grid with named template areas. Each layout class redefines the `grid-template-areas` property to reposition components.

**Desktop Grid (> 1024px)**:
```css
.page-grid {
  display: grid;
  grid-template-columns: 80px 1fr 1fr 1fr 1fr 1fr 80px;
  grid-template-rows: auto;
  gap: 24px;
  /* Columns: [left-side] [content-1] [content-2] [content-3] [content-4] [content-5] [right-side] */
}
```

**Tablet Grid (601px - 1024px)**:
```css
@media (max-width: 1024px) {
  .page-grid {
    grid-template-columns: repeat(5, 1fr);
    gap: 18px;
    /* Side columns removed, content remapped to 5 columns */
  }
}
```

**Mobile Grid (≤ 600px)**:
```css
@media (max-width: 600px) {
  .page-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    /* All components stacked, overrides layout classes */
  }
}
```

#### Layout Classes

Each layout class defines grid-area assignments for all 14 components:

```css
.layout-1 .hero-area { grid-area: 1 / 2 / 2 / 6; }
.layout-1 .hero-image { grid-area: 1 / 6 / 3 / 7; }
.layout-1 .profile-card { grid-area: 2 / 2 / 3 / 4; }
/* ... etc for all components */

.layout-2 .hero-area { grid-area: 1 / 2 / 2 / 7; }
.layout-2 .body-columns { grid-area: 2 / 2 / 3 / 5; }
/* ... etc */

/* Layouts 3-7 follow same pattern */
```

Components not used in a layout are hidden:
```css
.layout-1 .tall-quote-panel { display: none; }
.layout-2 .feature-card-3 { display: none; }
```

#### Animation Classes

```css
/* FLIP repositioning animation */
.flip-animating {
  transition: transform 600ms cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 2;
}

/* Appearing elements */
.flip-entering {
  animation: flip-enter 500ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
  z-index: 2;
}

@keyframes flip-enter {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Disappearing elements (ghost clones) */
.flip-exiting {
  position: fixed;
  animation: flip-exit 500ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
  z-index: 100;
  pointer-events: none;
}

@keyframes flip-exit {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.94);
  }
}
```

#### Z-Index Layering

```css
:root {
  --z-background: 0;      /* Image blocks, color panels */
  --z-content: 1;         /* Text-bearing containers */
  --z-animating: 2;       /* Elements mid-transition */
  --z-ghost: 100;         /* Exiting ghost elements */
  --z-hamburger: 200;     /* Hamburger button */
  --z-backdrop: 299;      /* Navigation backdrop */
  --z-nav-overlay: 300;   /* Navigation overlay */
}

.hero-image, .dark-square, .profile-thumb {
  z-index: var(--z-background);
}

.hero-area, .body-columns, .pull-quote, /* ... all text containers */ {
  z-index: var(--z-content);
}
```

### JavaScript API

#### LayoutCycler Module

```javascript
const LayoutCycler = {
  currentLayout: 1,
  isTransitioning: false,
  gridContainer: null,
  layoutIndicator: null,
  
  // Layout-specific text content
  layoutContent: {
    1: { hero: "Exploring the Boundaries of Editorial Design", callout: "Seven Layouts, One Story" },
    2: { hero: "The Art of Visual Storytelling", callout: "Form Follows Function" },
    3: { hero: "Typography in Motion", callout: "Rhythm and Balance" },
    4: { hero: "Grid Systems Unleashed", callout: "Structure and Freedom" },
    5: { hero: "Editorial Composition", callout: "Content First" },
    6: { hero: "Design Flexibility", callout: "Adaptive Layouts" },
    7: { hero: "Visual Hierarchy", callout: "Guiding the Eye" }
  },
  
  init() {
    // Cache DOM references
    // Attach event listener to cycle button
    // Initialize FLIP engine
  },
  
  cycleLayout() {
    if (this.isTransitioning) return;
    
    this.isTransitioning = true;
    const oldLayout = this.currentLayout;
    this.currentLayout = (this.currentLayout % 7) + 1;
    
    // Trigger FLIP animation
    FLIPEngine.animate(oldLayout, this.currentLayout);
    
    // Update layout class
    this.gridContainer.className = `page-grid layout-${this.currentLayout}`;
    
    // Update dynamic text
    this.updateContent();
    
    // Update indicator
    this.layoutIndicator.textContent = this.currentLayout;
    
    // Release lock after animation completes
    setTimeout(() => {
      this.isTransitioning = false;
    }, 800);
  },
  
  updateContent() {
    const content = this.layoutContent[this.currentLayout];
    document.querySelector('.hero-title').textContent = content.hero;
    document.querySelector('.callout-title').textContent = content.callout;
  }
};
```

#### FLIP Engine

```javascript
const FLIPEngine = {
  components: [
    'hero-area', 'hero-image', 'body-columns', 'pull-quote',
    'profile-card', 'accent-callout', 'feature-card-1',
    'feature-card-2', 'feature-card-3', 'tall-quote-panel',
    'dark-square', 'small-caption', 'footer-credits'
  ],
  
  animate(oldLayout, newLayout) {
    // FIRST: Record initial positions
    const firstPositions = this.recordPositions();
    
    // LAST: Apply new layout (done by LayoutCycler)
    // Wait for layout to apply
    requestAnimationFrame(() => {
      const lastPositions = this.recordPositions();
      
      // INVERT: Calculate deltas and apply inverse transforms
      this.invert(firstPositions, lastPositions);
      
      // PLAY: Remove transforms with transition
      requestAnimationFrame(() => {
        this.play();
      });
      
      // Handle appearing/disappearing elements
      this.handleAppearing(firstPositions, lastPositions);
      this.handleDisappearing(firstPositions, lastPositions);
    });
  },
  
  recordPositions() {
    const positions = new Map();
    this.components.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el && this.isVisible(el)) {
        positions.set(className, {
          rect: el.getBoundingClientRect(),
          element: el
        });
      }
    });
    return positions;
  },
  
  isVisible(el) {
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.opacity !== '0';
  },
  
  invert(first, last) {
    last.forEach((lastData, className) => {
      if (first.has(className)) {
        const firstData = first.get(className);
        const deltaX = firstData.rect.left - lastData.rect.left;
        const deltaY = firstData.rect.top - lastData.rect.top;
        const scaleX = firstData.rect.width / lastData.rect.width;
        const scaleY = firstData.rect.height / lastData.rect.height;
        
        lastData.element.style.transform = 
          `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`;
        lastData.element.style.transformOrigin = 'top left';
      }
    });
  },
  
  play() {
    this.components.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el && el.style.transform) {
        el.classList.add('flip-animating');
        el.style.transform = '';
        el.style.transformOrigin = '';
        
        // Clean up after animation
        setTimeout(() => {
          el.classList.remove('flip-animating');
        }, 600);
      }
    });
  },
  
  handleAppearing(first, last) {
    let staggerDelay = 0;
    last.forEach((lastData, className) => {
      if (!first.has(className)) {
        lastData.element.classList.add('flip-entering');
        lastData.element.style.animationDelay = `${staggerDelay}ms`;
        staggerDelay += 50;
        
        setTimeout(() => {
          lastData.element.classList.remove('flip-entering');
          lastData.element.style.animationDelay = '';
        }, 500 + staggerDelay);
      }
    });
  },
  
  handleDisappearing(first, last) {
    first.forEach((firstData, className) => {
      if (!last.has(className)) {
        // Create ghost element
        const ghost = firstData.element.cloneNode(true);
        ghost.classList.add('flip-exiting');
        ghost.style.position = 'fixed';
        ghost.style.left = `${firstData.rect.left}px`;
        ghost.style.top = `${firstData.rect.top}px`;
        ghost.style.width = `${firstData.rect.width}px`;
        ghost.style.height = `${firstData.rect.height}px`;
        
        document.body.appendChild(ghost);
        
        // Remove ghost after animation
        setTimeout(() => {
          ghost.remove();
        }, 500);
      }
    });
  }
};
```

#### Navigation Controller

```javascript
const NavigationController = {
  isNavOpen: false,
  hamburgerBtn: null,
  navOverlay: null,
  navBackdrop: null,
  closeBtn: null,
  
  init() {
    // Cache DOM references
    // Attach event listeners
    this.hamburgerBtn.addEventListener('click', () => this.toggle());
    this.closeBtn.addEventListener('click', () => this.close());
    this.navBackdrop.addEventListener('click', () => this.close());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isNavOpen) this.close();
    });
  },
  
  toggle() {
    this.isNavOpen ? this.close() : this.open();
  },
  
  open() {
    this.isNavOpen = true;
    this.hamburgerBtn.classList.add('open');
    this.hamburgerBtn.setAttribute('aria-expanded', 'true');
    this.navOverlay.classList.add('open');
    this.navOverlay.setAttribute('aria-hidden', 'false');
    this.navBackdrop.classList.add('visible');
    document.body.style.overflow = 'hidden';
  },
  
  close() {
    this.isNavOpen = false;
    this.hamburgerBtn.classList.remove('open');
    this.hamburgerBtn.setAttribute('aria-expanded', 'false');
    this.navOverlay.classList.remove('open');
    this.navOverlay.setAttribute('aria-hidden', 'true');
    this.navBackdrop.classList.remove('visible');
    document.body.style.overflow = 'auto';
  }
};
```

## Data Models

### Layout State

```javascript
{
  currentLayout: 1,           // Integer 1-7
  isTransitioning: false      // Boolean lock
}
```

### Layout Content Configuration

```javascript
{
  1: {
    hero: "Exploring the Boundaries of Editorial Design",
    callout: "Seven Layouts, One Story"
  },
  2: {
    hero: "The Art of Visual Storytelling",
    callout: "Form Follows Function"
  },
  // ... layouts 3-7
}
```

### Component Position Data (Transient)

```javascript
Map {
  'hero-area' => {
    rect: DOMRect {
      left: 120,
      top: 24,
      width: 800,
      height: 200,
      right: 920,
      bottom: 224
    },
    element: HTMLDivElement
  },
  'hero-image' => { /* ... */ },
  // ... other components
}
```

### Grid Layout Definitions

Each layout is defined by CSS grid-area assignments. The data structure is implicit in CSS but can be conceptualized as:

```javascript
{
  layout1: {
    'hero-area': { row: '1 / 2', col: '2 / 6' },
    'hero-image': { row: '1 / 3', col: '6 / 7' },
    'profile-card': { row: '2 / 3', col: '2 / 4' },
    'body-columns': { row: '2 / 3', col: '4 / 6' },
    'pull-quote': { row: '3 / 4', col: '2 / 4' },
    'accent-callout': { row: '3 / 4', col: '4 / 7' },
    'feature-card-1': { row: '4 / 5', col: '2 / 3' },
    'feature-card-2': { row: '4 / 5', col: '3 / 4' },
    'feature-card-3': { row: '4 / 5', col: '4 / 5' },
    'small-caption': { row: '4 / 5', col: '5 / 6' },
    'footer-credits': { row: '5 / 6', col: '2 / 7' },
    'dark-square': { display: 'none' },
    'tall-quote-panel': { display: 'none' }
  },
  layout2: {
    'hero-area': { row: '1 / 2', col: '2 / 7' },
    'body-columns': { row: '2 / 3', col: '2 / 5' },
    'profile-card': { row: '2 / 3', col: '5 / 7' },
    'pull-quote': { row: '3 / 4', col: '2 / 4' },
    'accent-callout': { row: '3 / 4', col: '4 / 7' },
    'feature-card-1': { row: '4 / 5', col: '2 / 4' },
    'feature-card-2': { row: '4 / 5', col: '4 / 6' },
    'small-caption': { row: '4 / 5', col: '6 / 7' },
    'footer-credits': { row: '5 / 6', col: '2 / 7' },
    'hero-image': { display: 'none' },
    'feature-card-3': { display: 'none' },
    'dark-square': { display: 'none' },
    'tall-quote-panel': { display: 'none' }
  }
  // ... layouts 3-7 follow same pattern
}
```

### Responsive Grid Remapping

**Desktop (7 columns)**: Direct mapping as defined above

**Tablet (5 columns)**: Content columns 2-6 map to columns 1-5
```javascript
// Desktop column 2 → Tablet column 1
// Desktop column 3 → Tablet column 2
// Desktop column 4 → Tablet column 3
// Desktop column 5 → Tablet column 4
// Desktop column 6 → Tablet column 5
```

**Mobile (2 columns)**: All components stack in reading order, layout classes overridden
```javascript
// All components: grid-column: 1 / -1 (span both columns)
// Vertical stacking determined by source order in HTML
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Layout Cycling Sequence

*For any* current layout number (1-7), when the cycle button is clicked and no transition is in progress, the system should advance to the next layout in sequence, wrapping from 7 to 1.

**Validates: Requirements 1.1, 1.2**

### Property 2: Transition Lock Prevents Concurrent Cycles

*For any* layout state, when a transition is in progress (isTransitioning = true), clicking the cycle button should not change the current layout number.

**Validates: Requirements 1.3**

### Property 3: Transition Lock Release Timing

*For any* layout transition, the isTransitioning flag should be set to false exactly 800 milliseconds after the transition begins.

**Validates: Requirements 1.4**

### Property 4: Layout Indicator Consistency

*For any* layout transition, the layout indicator text should always match the current layout number after the transition completes.

**Validates: Requirements 1.5**

### Property 5: FLIP First Phase Position Recording

*For any* layout transition, the FLIP engine should record getBoundingClientRect data for all visible content components before applying the new layout class.

**Validates: Requirements 2.1**

### Property 6: FLIP Delta Calculation Correctness

*For any* two recorded positions (first and last), the calculated delta should equal `deltaX = first.left - last.left` and `deltaY = first.top - last.top`, and scale should equal `scaleX = first.width / last.width` and `scaleY = first.height / last.height`.

**Validates: Requirements 2.2**

### Property 7: FLIP Invert Transform Application

*For any* component with calculated deltas, the applied transform should be `translate(deltaX, deltaY) scale(scaleX, scaleY)` with transform-origin set to top left.

**Validates: Requirements 2.3**

### Property 8: FLIP Play Animation Timing

*For any* component with an inverted transform, when the transform is removed, the flip-animating class should be applied for exactly 600 milliseconds.

**Validates: Requirements 2.4**

### Property 9: Animating Element Z-Index Layering

*For any* component that is animating (repositioning or appearing), the element should have z-index 2 applied during the animation phase.

**Validates: Requirements 2.5, 14.3**

### Property 10: Appearing Element Class Application

*For any* component that is hidden in the current layout and visible in the next layout, the flip-entering class should be applied to that element.

**Validates: Requirements 3.1**

### Property 11: Appearing Element Stagger Delay

*For any* set of appearing elements, each element should have an animation-delay that is 50ms greater than the previous element in the component list.

**Validates: Requirements 3.4**

### Property 12: Ghost Element Creation for Disappearing Components

*For any* component that is visible in the current layout and hidden in the next layout, a ghost element (clone) should be created at the component's last known position with position: fixed.

**Validates: Requirements 4.1**

### Property 13: Ghost Element Z-Index and Cleanup

*For any* ghost element created, it should have z-index 100 applied and should be removed from the DOM after 500 milliseconds.

**Validates: Requirements 4.2, 4.5, 14.4**

### Property 14: Layout Class Grid Positioning

*For any* layout class applied to the grid container, each visible content component should have grid-area values that match the layout's defined positioning.

**Validates: Requirements 8.1**

### Property 15: Unused Component Visibility

*For any* layout, components that are not used in that layout should have display: none applied.

**Validates: Requirements 8.2**

### Property 16: Dynamic Content Text Updates

*For any* layout transition, both the hero title and accent callout text should be updated to match the layout's configured content strings.

**Validates: Requirements 9.1, 9.2**

### Property 17: Multi-Column Layout Activation

*For any* bodyColumns element, when it spans multiple grid columns (width sufficient for 2 columns), the CSS column-count should be 2; when it occupies a single grid column width, column-count should be 1.

**Validates: Requirements 10.1, 10.5**

### Property 18: Column Gap Consistency

*For any* bodyColumns element with multi-column layout active, the column-gap value should equal the grid container's gap value.

**Validates: Requirements 10.3**

### Property 19: Navigation Overlay Open Behavior

*For any* click on the hamburger button when the navigation is closed, the navigation overlay should slide in (transform: translateX(0)), the backdrop should become visible, and document body overflow should be set to hidden.

**Validates: Requirements 12.3, 12.4, 12.5**

### Property 20: Navigation Overlay Close Triggers

*For any* of the three close triggers (close button click, backdrop click, or Escape key press), the navigation overlay should slide out, the backdrop should hide, and document body overflow should be restored to auto.

**Validates: Requirements 12.6, 12.7**

### Property 21: Hamburger Button Animation State

*For any* navigation state change, when the overlay opens, the hamburger button's first bar should rotate to +45deg, second bar should fade to opacity 0, and third bar should rotate to -45deg; when the overlay closes, all bars should return to their original state (0deg rotation, opacity 1).

**Validates: Requirements 13.1, 13.2, 13.3, 13.4**

### Property 22: Text Container Z-Index Layering

*For any* content component that contains text, the element should have z-index 1 applied to ensure text renders above background elements (which have z-index 0).

**Validates: Requirements 14.2**

### Property 23: Typography Font Family Application

*For any* heading element (h1, h2, h3, h4), the computed font-family should include "Playfair Display"; for any body text element, the computed font-family should include "DM Sans"; for any label element, the computed font-family should include "DM Mono".

**Validates: Requirements 15.2, 15.3, 15.4**

### Property 24: Color System Consistency

*For any* element designated as teal background, the background-color should be #c8ddd8; for any teal-dark text element, the color should be #4a7c74; for any dark element, the color or background-color should be #1a1f2e.

**Validates: Requirements 16.2, 16.3, 16.4**

### Property 25: ARIA Attribute State Synchronization

*For any* navigation state change, the hamburger button's aria-expanded attribute should match the navigation open state (true when open, false when closed), and the navigation overlay's aria-hidden attribute should be the inverse (false when open, true when closed).

**Validates: Requirements 17.1, 17.2**

### Property 26: Layout Indicator Text Content

*For any* layout state, the layout indicator element should contain the current layout number as visible text content (not just aria-label).

**Validates: Requirements 17.4**

### Property 27: Interactive Element Keyboard Accessibility

*For any* interactive element (cycle button, hamburger button, navigation links, close button), the element should be a native button or anchor element that is keyboard focusable by default.

**Validates: Requirements 17.5**



## Error Handling

### Graceful Degradation Strategy

The application is designed to fail gracefully when browser features are unavailable or when unexpected states occur.

#### Missing DOM Elements

**Scenario**: Required DOM elements are not found during initialization.

**Handling**:
```javascript
init() {
  this.gridContainer = document.querySelector('.page-grid');
  if (!this.gridContainer) {
    console.error('Grid container not found. Layout cycling disabled.');
    return;
  }
  
  this.cycleBtn = document.querySelector('.cycle-btn');
  if (!this.cycleBtn) {
    console.error('Cycle button not found. Layout cycling disabled.');
    return;
  }
  
  // Continue initialization...
}
```

**Impact**: Layout cycling will not function, but static content remains visible.

#### getBoundingClientRect Failures

**Scenario**: getBoundingClientRect returns invalid or zero-dimension rectangles.

**Handling**:
```javascript
recordPositions() {
  const positions = new Map();
  this.components.forEach(className => {
    const el = document.querySelector(`.${className}`);
    if (el && this.isVisible(el)) {
      const rect = el.getBoundingClientRect();
      // Validate rect has non-zero dimensions
      if (rect.width > 0 && rect.height > 0) {
        positions.set(className, { rect, element: el });
      }
    }
  });
  return positions;
}
```

**Impact**: Components with invalid dimensions will not animate but will still reposition via CSS Grid.

#### Animation Frame Timing Issues

**Scenario**: requestAnimationFrame is not available or callbacks are delayed.

**Handling**:
```javascript
play() {
  // Fallback to setTimeout if requestAnimationFrame is unavailable
  const raf = window.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
  
  raf(() => {
    this.components.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el && el.style.transform) {
        el.classList.add('flip-animating');
        el.style.transform = '';
        // ...
      }
    });
  });
}
```

**Impact**: Animations may be less smooth but will still complete.

#### Ghost Element Cleanup Failures

**Scenario**: Ghost elements are not removed due to timing issues or exceptions.

**Handling**:
```javascript
handleDisappearing(first, last) {
  first.forEach((firstData, className) => {
    if (!last.has(className)) {
      const ghost = firstData.element.cloneNode(true);
      ghost.classList.add('flip-exiting');
      ghost.dataset.ghostId = `ghost-${Date.now()}-${Math.random()}`;
      
      // ... positioning code ...
      
      document.body.appendChild(ghost);
      
      // Primary cleanup
      setTimeout(() => {
        if (ghost.parentNode) {
          ghost.remove();
        }
      }, 500);
      
      // Backup cleanup in case primary fails
      setTimeout(() => {
        const staleGhost = document.querySelector(`[data-ghost-id="${ghost.dataset.ghostId}"]`);
        if (staleGhost) {
          staleGhost.remove();
        }
      }, 1000);
    }
  });
}
```

**Impact**: Prevents ghost element accumulation in the DOM.

#### Rapid Click Protection

**Scenario**: User clicks cycle button multiple times rapidly.

**Handling**:
```javascript
cycleLayout() {
  if (this.isTransitioning) {
    return; // Silently ignore
  }
  
  this.isTransitioning = true;
  // ... transition logic ...
  
  // Ensure lock is always released even if errors occur
  setTimeout(() => {
    this.isTransitioning = false;
  }, 800);
}
```

**Impact**: Prevents animation conflicts and state corruption.

#### CSS Grid Not Supported

**Scenario**: Browser does not support CSS Grid (legacy browsers).

**Handling**:
- No JavaScript fallback provided (per Requirement 20.5)
- CSS includes basic fallback for unsupported browsers:

```css
.page-grid {
  /* Fallback for non-grid browsers */
  display: block;
  max-width: 1200px;
  margin: 0 auto;
}

/* Grid layout (overrides fallback in supporting browsers) */
@supports (display: grid) {
  .page-grid {
    display: grid;
    grid-template-columns: 80px 1fr 1fr 1fr 1fr 1fr 80px;
    /* ... */
  }
}
```

**Impact**: Content stacks vertically in legacy browsers without grid layout.

#### Navigation Overlay Scroll Lock Issues

**Scenario**: Body scroll lock interferes with overlay scrolling or is not restored.

**Handling**:
```javascript
open() {
  this.isNavOpen = true;
  // Store original overflow value
  this.originalOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  // ...
}

close() {
  this.isNavOpen = false;
  // Restore original overflow value
  document.body.style.overflow = this.originalOverflow || 'auto';
  // ...
}
```

**Impact**: Ensures scroll state is always restored correctly.

### Error Logging Strategy

All error conditions should log to console with descriptive messages:

```javascript
// Initialization errors
console.error('Grid container not found. Layout cycling disabled.');

// Runtime errors
console.warn('Component not found during FLIP animation:', className);

// Validation errors
console.warn('Invalid rect dimensions for component:', className, rect);
```

Production deployment may replace console logging with analytics tracking:

```javascript
function logError(message, context) {
  if (window.analytics) {
    window.analytics.track('Error', { message, context });
  } else {
    console.error(message, context);
  }
}
```

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to achieve comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, error conditions, and integration points
- **Property-based tests**: Verify universal properties across randomized inputs

Both approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property-based tests verify general correctness across a wide input space.

### Property-Based Testing Configuration

**Library Selection**: [fast-check](https://github.com/dubzzz/fast-check) for JavaScript property-based testing

**Test Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: random-sprout-layout-cycler, Property {number}: {property_text}`

**Example Property Test Structure**:

```javascript
import fc from 'fast-check';

describe('Layout Cycling', () => {
  test('Property 1: Layout Cycling Sequence', () => {
    // Feature: random-sprout-layout-cycler, Property 1: Layout Cycling Sequence
    
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }), // Random starting layout
        (currentLayout) => {
          const cycler = new LayoutCycler();
          cycler.currentLayout = currentLayout;
          cycler.isTransitioning = false;
          
          const expectedNext = (currentLayout % 7) + 1;
          cycler.cycleLayout();
          
          expect(cycler.currentLayout).toBe(expectedNext);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Testing Strategy

#### Component Initialization Tests

```javascript
describe('LayoutCycler Initialization', () => {
  test('should cache DOM references on init', () => {
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <button class="cycle-btn"></button>
        <span class="layout-indicator">1</span>
      </div>
    `;
    
    const cycler = new LayoutCycler();
    cycler.init();
    
    expect(cycler.gridContainer).toBeTruthy();
    expect(cycler.cycleBtn).toBeTruthy();
    expect(cycler.layoutIndicator).toBeTruthy();
  });
  
  test('should handle missing DOM elements gracefully', () => {
    document.body.innerHTML = '';
    
    const cycler = new LayoutCycler();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    
    cycler.init();
    
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('Grid container not found')
    );
  });
});
```

#### FLIP Animation Tests

```javascript
describe('FLIP Engine', () => {
  test('should record positions for visible components', () => {
    // Setup DOM with visible components
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <div class="hero-area" style="display: block;">Hero</div>
        <div class="hero-image" style="display: none;">Image</div>
      </div>
    `;
    
    const positions = FLIPEngine.recordPositions();
    
    expect(positions.has('hero-area')).toBe(true);
    expect(positions.has('hero-image')).toBe(false);
  });
  
  test('should calculate correct deltas', () => {
    const first = { left: 100, top: 50, width: 200, height: 100 };
    const last = { left: 150, top: 75, width: 250, height: 150 };
    
    const deltaX = first.left - last.left; // -50
    const deltaY = first.top - last.top;   // -25
    const scaleX = first.width / last.width;   // 0.8
    const scaleY = first.height / last.height; // 0.667
    
    expect(deltaX).toBe(-50);
    expect(deltaY).toBe(-25);
    expect(scaleX).toBeCloseTo(0.8);
    expect(scaleY).toBeCloseTo(0.667);
  });
  
  test('should create ghost elements for disappearing components', () => {
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <div class="tall-quote-panel">Quote</div>
      </div>
    `;
    
    const el = document.querySelector('.tall-quote-panel');
    const rect = el.getBoundingClientRect();
    
    const first = new Map([
      ['tall-quote-panel', { rect, element: el }]
    ]);
    const last = new Map(); // Component disappears
    
    FLIPEngine.handleDisappearing(first, last);
    
    const ghost = document.querySelector('.flip-exiting');
    expect(ghost).toBeTruthy();
    expect(ghost.style.position).toBe('fixed');
  });
});
```

#### Navigation Tests

```javascript
describe('Navigation Controller', () => {
  test('should open navigation on hamburger click', () => {
    document.body.innerHTML = `
      <button class="hamburger-btn"></button>
      <nav class="nav-overlay"></nav>
      <div class="nav-backdrop"></div>
    `;
    
    const nav = new NavigationController();
    nav.init();
    
    nav.hamburgerBtn.click();
    
    expect(nav.isNavOpen).toBe(true);
    expect(nav.navOverlay.classList.contains('open')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
  });
  
  test('should close navigation on Escape key', () => {
    const nav = new NavigationController();
    nav.init();
    nav.open();
    
    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
    document.dispatchEvent(escapeEvent);
    
    expect(nav.isNavOpen).toBe(false);
    expect(document.body.style.overflow).toBe('auto');
  });
});
```

#### Responsive Grid Tests

```javascript
describe('Responsive Grid System', () => {
  test('should apply 7-column grid at desktop breakpoint', () => {
    // Mock viewport width > 1024px
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1400
    });
    
    document.body.innerHTML = `
      <div class="page-grid layout-1"></div>
    `;
    
    const grid = document.querySelector('.page-grid');
    const computedStyle = window.getComputedStyle(grid);
    
    expect(computedStyle.gridTemplateColumns).toContain('80px');
  });
  
  test('should hide left navigation at tablet breakpoint', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 800
    });
    
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <nav class="left-nav"></nav>
      </div>
    `;
    
    const leftNav = document.querySelector('.left-nav');
    const computedStyle = window.getComputedStyle(leftNav);
    
    expect(computedStyle.display).toBe('none');
  });
});
```

#### Accessibility Tests

```javascript
describe('Accessibility', () => {
  test('should update ARIA attributes on navigation toggle', () => {
    document.body.innerHTML = `
      <button class="hamburger-btn" aria-expanded="false"></button>
      <nav class="nav-overlay" aria-hidden="true"></nav>
    `;
    
    const nav = new NavigationController();
    nav.init();
    nav.open();
    
    expect(nav.hamburgerBtn.getAttribute('aria-expanded')).toBe('true');
    expect(nav.navOverlay.getAttribute('aria-hidden')).toBe('false');
  });
  
  test('should use native button elements for interactive controls', () => {
    document.body.innerHTML = `
      <button class="cycle-btn"></button>
      <button class="hamburger-btn"></button>
    `;
    
    const cycleBtn = document.querySelector('.cycle-btn');
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    
    expect(cycleBtn.tagName).toBe('BUTTON');
    expect(hamburgerBtn.tagName).toBe('BUTTON');
  });
});
```

### Integration Testing

Integration tests verify that modules work together correctly:

```javascript
describe('Layout Cycling Integration', () => {
  test('should complete full layout cycle with animations', async () => {
    // Setup complete DOM
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <div class="hero-area">Hero</div>
        <div class="hero-image"></div>
        <button class="cycle-btn"></button>
        <span class="layout-indicator">1</span>
      </div>
    `;
    
    const cycler = new LayoutCycler();
    cycler.init();
    
    // Trigger cycle
    cycler.cycleBtn.click();
    
    // Verify transition lock
    expect(cycler.isTransitioning).toBe(true);
    
    // Verify layout class updated
    expect(cycler.gridContainer.classList.contains('layout-2')).toBe(true);
    
    // Wait for animation to complete
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Verify lock released
    expect(cycler.isTransitioning).toBe(false);
    
    // Verify indicator updated
    expect(cycler.layoutIndicator.textContent).toBe('2');
  });
});
```

### Visual Regression Testing

While not automated in the initial implementation, visual regression testing should be considered for:

- Layout positioning accuracy across all 7 layouts
- Responsive breakpoint transitions
- Animation smoothness and timing
- Typography rendering and scaling

Recommended tools:
- **Percy** or **Chromatic** for automated visual diffs
- **Playwright** for cross-browser screenshot comparison

### Performance Testing

Key performance metrics to monitor:

1. **FLIP Animation Frame Rate**: Should maintain 60fps during transitions
2. **Layout Calculation Time**: getBoundingClientRect calls should complete in <16ms
3. **Memory Usage**: Ghost elements should not accumulate
4. **Paint Performance**: Layout changes should not trigger excessive repaints

```javascript
describe('Performance', () => {
  test('should complete FLIP animation within performance budget', () => {
    const startTime = performance.now();
    
    FLIPEngine.animate(1, 2);
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    // FLIP calculation should complete in <50ms
    expect(duration).toBeLessThan(50);
  });
});
```

### Test Coverage Goals

- **Unit Test Coverage**: Minimum 80% code coverage
- **Property Test Coverage**: All 27 correctness properties implemented
- **Integration Test Coverage**: All user workflows (cycle layouts, open/close navigation)
- **Accessibility Test Coverage**: All ARIA attributes and keyboard interactions

### Continuous Integration

Tests should run on:
- Every commit (pre-commit hook)
- Every pull request (CI pipeline)
- Before deployment (release gate)

Recommended CI configuration:
```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

---

## Implementation Notes

### Development Workflow

1. **Phase 1**: Implement HTML structure and CSS grid system
2. **Phase 2**: Implement layout classes and responsive breakpoints
3. **Phase 3**: Implement LayoutCycler module (without animations)
4. **Phase 4**: Implement FLIP Engine with full animation support
5. **Phase 5**: Implement Navigation Controller
6. **Phase 6**: Polish typography, colors, and accessibility
7. **Phase 7**: Write unit tests and property-based tests

### Browser Testing Matrix

Test in the following browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

Mobile testing:
- iOS Safari (latest)
- Chrome Android (latest)

### Deployment Checklist

- [ ] All 27 correctness properties pass
- [ ] Unit test coverage ≥ 80%
- [ ] No console errors in production build
- [ ] Accessibility audit passes (Lighthouse score ≥ 90)
- [ ] Performance audit passes (Lighthouse score ≥ 90)
- [ ] Visual regression tests pass
- [ ] Cross-browser testing complete
- [ ] Mobile responsive testing complete

