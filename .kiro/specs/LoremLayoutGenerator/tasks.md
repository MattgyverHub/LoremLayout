# Implementation Plan: Random Sprout Editorial Layout Cycler

## Overview

This implementation plan breaks down the Random Sprout editorial layout cycler into sequential, manageable tasks. The project is a vanilla HTML/CSS/JavaScript application with no build toolchain, featuring 14 content components that reposition across 7 layouts using FLIP animations, a responsive grid system (7-col desktop, 5-col tablet, 2-col mobile), and hamburger navigation for mobile/tablet.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create index.html with complete semantic structure
  - Include 14 content components with proper class names
  - Add hamburger button, navigation overlay, and cycle button
  - Link Google Fonts (Playfair Display, DM Sans, DM Mono)
  - Add meta viewport tag for responsive behavior
  - _Requirements: 19.1, 19.2_

- [x] 2. Implement CSS foundation and color system
  - [x] 2.1 Create style.css with CSS custom properties for colors
    - Define color variables: teal (#c8ddd8), teal-dark (#4a7c74), dark (#1a1f2e), background (#f9f8f5)
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_
  
  - [x] 2.2 Implement typography system
    - Apply Playfair Display to headings (h1, h2, h3, h4)
    - Apply DM Sans to body text and UI elements
    - Apply DM Mono to labels
    - Implement responsive font scaling with clamp() for hero title and callout
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_
  
  - [x] 2.3 Implement z-index layering system
    - Define z-index CSS custom properties (background: 0, content: 1, animating: 2, ghost: 100, hamburger: 200, backdrop: 299, nav-overlay: 300)
    - Apply z-index to image blocks and color panels (z-index: 0)
    - Apply z-index to text-bearing containers (z-index: 1)
    - _Requirements: 14.1, 14.2, 14.5, 14.6_

- [x] 3. Implement desktop grid system (7-column)
  - [x] 3.1 Create base grid structure
    - Define 7-column grid: 80px, 1fr, 1fr, 1fr, 1fr, 1fr, 80px
    - Set 24px gap between columns and rows
    - _Requirements: 5.1, 5.2_
  
  - [x] 3.2 Position desktop-only elements
    - Position left navigation in left side column
    - Position rotated vertical labels in side columns
    - _Requirements: 5.3, 5.4, 11.1, 11.2_
  
  - [x] 3.3 Implement multi-column text flow
    - Apply CSS column-count: 2 to body-columns when spanning multiple grid columns
    - Set column-gap equal to grid gap
    - Apply break-inside: avoid to paragraphs
    - Apply orphans: 3 and widows: 3
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 18.1, 18.2_

- [x] 4. Implement all 7 layout classes with grid positioning
  - [x] 4.1 Implement layout-1 class
    - Define grid-area for all 14 components
    - Set display: none for unused components (tall-quote-panel)
    - _Requirements: 8.1, 8.2, 8.3_
  
  - [x] 4.2 Implement layout-2 class
    - Define grid-area for all components
    - Set display: none for unused components
    - _Requirements: 8.1, 8.2, 8.4_
  
  - [x] 4.3 Implement layout-3 class
    - Define grid-area for all components
    - Set display: none for unused components
    - _Requirements: 8.1, 8.2, 8.5_
  
  - [x] 4.4 Implement layout-4 class
    - Define grid-area for all components
    - Set display: none for unused components
    - _Requirements: 8.1, 8.2, 8.6_
  
  - [x] 4.5 Implement layout-5 class
    - Define grid-area for all components
    - Set display: none for unused components
    - _Requirements: 8.1, 8.2, 8.7_
  
  - [x] 4.6 Implement layout-6 class
    - Define grid-area for all components
    - Set display: none for unused components
    - _Requirements: 8.1, 8.2, 8.8_
  
  - [x] 4.7 Implement layout-7 class
    - Define grid-area for all components
    - Set display: none for unused components
    - _Requirements: 8.1, 8.2, 8.9_

- [x] 5. Implement responsive breakpoints
  - [x] 5.1 Implement tablet breakpoint (≤1024px)
    - Convert grid to 5 columns with equal widths
    - Set 18px gap
    - Hide left navigation, rotated labels, and side columns
    - Remap all layout class grid-areas to 5-column coordinate space
    - Display hamburger button
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 12.1, 12.2_
  
  - [x] 5.2 Implement mobile breakpoint (≤600px)
    - Convert grid to 2 columns with equal widths
    - Set 14px gap
    - Override layout classes with universal stacking order
    - Set body-columns to single column (column-count: 1)
    - Adjust callout title font size with mobile clamp()
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 10.5, 15.7_

- [x] 6. Implement FLIP animation CSS
  - [x] 6.1 Create flip-animating class
    - Add transition: transform 600ms cubic-bezier(0.4, 0, 0.2, 1)
    - Apply z-index: var(--z-animating)
    - _Requirements: 2.4, 2.5, 14.3_
  
  - [x] 6.2 Create flip-entering animation
    - Define @keyframes flip-enter (opacity 0→1, scale 0.92→1)
    - Apply animation: flip-enter 500ms cubic-bezier(0.4, 0, 0.2, 1) forwards
    - Apply z-index: var(--z-animating)
    - _Requirements: 3.1, 3.2, 3.3_
  
  - [x] 6.3 Create flip-exiting animation
    - Define @keyframes flip-exit (opacity 1→0, scale 1→0.94)
    - Apply animation: flip-exit 500ms cubic-bezier(0.4, 0, 0.2, 1) forwards
    - Apply position: fixed, z-index: var(--z-ghost), pointer-events: none
    - _Requirements: 4.3, 4.4, 14.4_

- [x] 7. Implement navigation overlay and hamburger button styles
  - [x] 7.1 Style hamburger button
    - Position fixed at top 16px, left 16px
    - Create three bar elements with proper spacing
    - Apply z-index: var(--z-hamburger)
    - Hide on desktop (>1024px)
    - _Requirements: 11.3, 12.2, 14.5_
  
  - [x] 7.2 Style navigation overlay
    - Position fixed, full height, slide from left
    - Apply transform: translateX(-100%) when closed
    - Apply transform: translateX(0) when open with transition
    - Apply z-index: var(--z-nav-overlay)
    - _Requirements: 12.3_
  
  - [x] 7.3 Style navigation backdrop
    - Position fixed, full screen
    - Apply background with semi-transparent overlay
    - Apply z-index: var(--z-backdrop)
    - Hide by default, show when nav is open
    - _Requirements: 12.5_
  
  - [x] 7.4 Implement hamburger button animation states
    - Create .open class that rotates first bar +45deg
    - Create .open class that fades second bar to opacity 0
    - Create .open class that rotates third bar -45deg
    - Add transitions for smooth animation
    - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [x] 8. Implement LayoutCycler module
  - [x] 8.1 Create LayoutCycler module structure
    - Define currentLayout state (default: 1)
    - Define isTransitioning lock (default: false)
    - Cache DOM references (gridContainer, cycleBtn, layoutIndicator)
    - Define layoutContent configuration object with text for all 7 layouts
    - _Requirements: 1.1, 1.3_
  
  - [x] 8.2 Implement init() method
    - Query and cache DOM elements
    - Attach click event listener to cycle button
    - Handle missing DOM elements gracefully with console errors
    - _Requirements: 1.1_
  
  - [x] 8.3 Implement cycleLayout() method
    - Check isTransitioning lock, return early if true
    - Set isTransitioning to true
    - Calculate next layout: (currentLayout % 7) + 1
    - Trigger FLIP animation (call FLIPEngine.animate)
    - Apply new layout class to grid container
    - Call updateContent() to change text
    - Update layout indicator text
    - Release lock after 800ms
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  
  - [x] 8.4 Implement updateContent() method
    - Get content from layoutContent configuration
    - Update hero title text content
    - Update accent callout text content
    - _Requirements: 9.1, 9.2_

- [x] 9. Implement FLIP Engine module
  - [x] 9.1 Create FLIP Engine module structure
    - Define components array with all 14 component class names
    - Define recordPositions() method
    - Define isVisible() helper method
    - _Requirements: 2.1_
  
  - [x] 9.2 Implement recordPositions() method
    - Create Map to store position data
    - Loop through all components
    - Query each element and check visibility
    - Call getBoundingClientRect() for visible elements
    - Store rect and element reference in Map
    - _Requirements: 2.1_
  
  - [x] 9.3 Implement animate() method orchestration
    - Accept oldLayout and newLayout parameters
    - Call recordPositions() to capture First state
    - Use requestAnimationFrame to wait for layout class application
    - Call recordPositions() again to capture Last state
    - Call invert() with first and last positions
    - Use requestAnimationFrame to trigger play()
    - Call handleAppearing() and handleDisappearing()
    - _Requirements: 2.1, 2.2_
  
  - [x] 9.4 Implement invert() method
    - Loop through last positions Map
    - For each component that exists in both first and last
    - Calculate deltaX = first.left - last.left
    - Calculate deltaY = first.top - last.top
    - Calculate scaleX = first.width / last.width
    - Calculate scaleY = first.height / last.height
    - Apply transform: translate(deltaX, deltaY) scale(scaleX, scaleY)
    - Set transform-origin: top left
    - _Requirements: 2.2, 2.3_
  
  - [x] 9.5 Implement play() method
    - Loop through all components
    - Add flip-animating class
    - Remove transform and transform-origin styles
    - Set timeout to remove flip-animating class after 600ms
    - _Requirements: 2.4, 2.5_
  
  - [x] 9.6 Implement handleAppearing() method
    - Loop through last positions Map
    - Identify components not in first positions (newly appearing)
    - Add flip-entering class to each appearing element
    - Apply stagger delay (increment by 50ms per element)
    - Set timeout to remove flip-entering class after animation completes
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [x] 9.7 Implement handleDisappearing() method
    - Loop through first positions Map
    - Identify components not in last positions (disappearing)
    - Clone each disappearing element
    - Add flip-exiting class to ghost
    - Set position: fixed with exact left, top, width, height from rect
    - Append ghost to document.body
    - Set timeout to remove ghost after 500ms
    - Add backup cleanup timeout at 1000ms
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 10. Implement Navigation Controller module
  - [x] 10.1 Create Navigation Controller module structure
    - Define isNavOpen state (default: false)
    - Cache DOM references (hamburgerBtn, navOverlay, navBackdrop, closeBtn)
    - _Requirements: 12.3_
  
  - [x] 10.2 Implement init() method
    - Query and cache DOM elements
    - Attach click listener to hamburger button (calls toggle)
    - Attach click listener to close button (calls close)
    - Attach click listener to backdrop (calls close)
    - Attach keydown listener to document for Escape key (calls close if open)
    - _Requirements: 12.3, 12.6_
  
  - [x] 10.3 Implement open() method
    - Set isNavOpen to true
    - Add 'open' class to hamburger button
    - Set hamburger button aria-expanded to 'true'
    - Add 'open' class to nav overlay
    - Set nav overlay aria-hidden to 'false'
    - Add 'visible' class to backdrop
    - Set document.body.style.overflow to 'hidden'
    - _Requirements: 12.3, 12.4, 12.5, 17.1, 17.2_
  
  - [x] 10.4 Implement close() method
    - Set isNavOpen to false
    - Remove 'open' class from hamburger button
    - Set hamburger button aria-expanded to 'false'
    - Remove 'open' class from nav overlay
    - Set nav overlay aria-hidden to 'true'
    - Remove 'visible' class from backdrop
    - Restore document.body.style.overflow to 'auto'
    - _Requirements: 12.6, 12.7, 17.1, 17.2_
  
  - [x] 10.5 Implement toggle() method
    - Check isNavOpen state
    - Call open() if closed, call close() if open
    - _Requirements: 12.3_

- [x] 11. Wire modules together and initialize application
  - [x] 11.1 Create main initialization function
    - Call LayoutCycler.init()
    - Call NavigationController.init()
    - Add DOMContentLoaded event listener to ensure DOM is ready
    - _Requirements: 1.1, 12.3_
  
  - [x] 11.2 Add accessibility attributes to HTML
    - Add aria-label="Open menu" to hamburger button
    - Add aria-expanded="false" to hamburger button
    - Add aria-hidden="true" to nav overlay
    - Add aria-label="Cycle layout" and title="Cycle layout" to cycle button
    - Ensure all interactive elements are native button or anchor elements
    - _Requirements: 17.1, 17.2, 17.3, 17.5_

- [x] 12. Checkpoint - Test core functionality
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Write property-based tests for layout cycling
  - [x] 13.1 Write property test for layout cycling sequence
    - **Property 1: Layout Cycling Sequence**
    - **Validates: Requirements 1.1, 1.2**
  
  - [x] 13.2 Write property test for transition lock
    - **Property 2: Transition Lock Prevents Concurrent Cycles**
    - **Validates: Requirements 1.3**
  
  - [x] 13.3 Write property test for transition lock timing
    - **Property 3: Transition Lock Release Timing**
    - **Validates: Requirements 1.4**
  
  - [x] 13.4 Write property test for layout indicator consistency
    - **Property 4: Layout Indicator Consistency**
    - **Validates: Requirements 1.5**

- [x] 14. Write property-based tests for FLIP animation
  - [x] 14.1 Write property test for FLIP First phase
    - **Property 5: FLIP First Phase Position Recording**
    - **Validates: Requirements 2.1**
  
  - [x] 14.2 Write property test for FLIP delta calculation
    - **Property 6: FLIP Delta Calculation Correctness**
    - **Validates: Requirements 2.2**
  
  - [x] 14.3 Write property test for FLIP invert transform
    - **Property 7: FLIP Invert Transform Application**
    - **Validates: Requirements 2.3**
  
  - [x] 14.4 Write property test for FLIP play timing
    - **Property 8: FLIP Play Animation Timing**
    - **Validates: Requirements 2.4**
  
  - [x] 14.5 Write property test for animating element z-index
    - **Property 9: Animating Element Z-Index Layering**
    - **Validates: Requirements 2.5, 14.3**

- [x] 15. Write property-based tests for appearing/disappearing elements
  - [x] 15.1 Write property test for appearing element class
    - **Property 10: Appearing Element Class Application**
    - **Validates: Requirements 3.1**
  
  - [x] 15.2 Write property test for appearing element stagger
    - **Property 11: Appearing Element Stagger Delay**
    - **Validates: Requirements 3.4**
  
  - [x] 15.3 Write property test for ghost element creation
    - **Property 12: Ghost Element Creation for Disappearing Components**
    - **Validates: Requirements 4.1**
  
  - [x] 15.4 Write property test for ghost element z-index and cleanup
    - **Property 13: Ghost Element Z-Index and Cleanup**
    - **Validates: Requirements 4.2, 4.5, 14.4**

- [ ]* 16. Write property-based tests for layout and content
  - [ ]* 16.1 Write property test for layout class grid positioning
    - **Property 14: Layout Class Grid Positioning**
    - **Validates: Requirements 8.1**
  
  - [ ]* 16.2 Write property test for unused component visibility
    - **Property 15: Unused Component Visibility**
    - **Validates: Requirements 8.2**
  
  - [ ]* 16.3 Write property test for dynamic content updates
    - **Property 16: Dynamic Content Text Updates**
    - **Validates: Requirements 9.1, 9.2**
  
  - [ ]* 16.4 Write property test for multi-column layout activation
    - **Property 17: Multi-Column Layout Activation**
    - **Validates: Requirements 10.1, 10.5**
  
  - [ ]* 16.5 Write property test for column gap consistency
    - **Property 18: Column Gap Consistency**
    - **Validates: Requirements 10.3**

- [ ]* 17. Write property-based tests for navigation
  - [ ]* 17.1 Write property test for navigation overlay open behavior
    - **Property 19: Navigation Overlay Open Behavior**
    - **Validates: Requirements 12.3, 12.4, 12.5**
  
  - [ ]* 17.2 Write property test for navigation overlay close triggers
    - **Property 20: Navigation Overlay Close Triggers**
    - **Validates: Requirements 12.6, 12.7**
  
  - [ ]* 17.3 Write property test for hamburger button animation state
    - **Property 21: Hamburger Button Animation State**
    - **Validates: Requirements 13.1, 13.2, 13.3, 13.4**

- [ ]* 18. Write property-based tests for styling systems
  - [ ]* 18.1 Write property test for text container z-index
    - **Property 22: Text Container Z-Index Layering**
    - **Validates: Requirements 14.2**
  
  - [ ]* 18.2 Write property test for typography font families
    - **Property 23: Typography Font Family Application**
    - **Validates: Requirements 15.2, 15.3, 15.4**
  
  - [ ]* 18.3 Write property test for color system consistency
    - **Property 24: Color System Consistency**
    - **Validates: Requirements 16.2, 16.3, 16.4**
  
  - [ ]* 18.4 Write property test for ARIA attribute synchronization
    - **Property 25: ARIA Attribute State Synchronization**
    - **Validates: Requirements 17.1, 17.2**
  
  - [ ]* 18.5 Write property test for layout indicator text
    - **Property 26: Layout Indicator Text Content**
    - **Validates: Requirements 17.4**
  
  - [ ]* 18.6 Write property test for keyboard accessibility
    - **Property 27: Interactive Element Keyboard Accessibility**
    - **Validates: Requirements 17.5**

- [ ]* 19. Write unit tests for LayoutCycler module
  - [ ]* 19.1 Write unit tests for initialization
    - Test DOM reference caching
    - Test graceful handling of missing elements
  
  - [ ]* 19.2 Write unit tests for cycleLayout method
    - Test layout number increment
    - Test wrap from 7 to 1
    - Test transition lock behavior
  
  - [ ]* 19.3 Write unit tests for updateContent method
    - Test hero title updates
    - Test accent callout updates

- [ ]* 20. Write unit tests for FLIP Engine module
  - [ ]* 20.1 Write unit tests for recordPositions
    - Test position recording for visible elements
    - Test exclusion of hidden elements
    - Test handling of invalid rect dimensions
  
  - [ ]* 20.2 Write unit tests for delta calculations
    - Test deltaX and deltaY calculations
    - Test scaleX and scaleY calculations
  
  - [ ]* 20.3 Write unit tests for ghost element handling
    - Test ghost creation for disappearing elements
    - Test ghost positioning and styling
    - Test ghost cleanup after animation

- [ ]* 21. Write unit tests for Navigation Controller module
  - [ ]* 21.1 Write unit tests for open/close behavior
    - Test navigation opens on hamburger click
    - Test navigation closes on close button click
    - Test navigation closes on backdrop click
    - Test navigation closes on Escape key
  
  - [ ]* 21.2 Write unit tests for ARIA attributes
    - Test aria-expanded updates on hamburger button
    - Test aria-hidden updates on nav overlay
  
  - [ ]* 21.3 Write unit tests for body scroll lock
    - Test overflow: hidden applied when open
    - Test overflow restored when closed

- [ ]* 22. Write integration tests
  - [ ]* 22.1 Write integration test for complete layout cycle
    - Test full cycle from layout 1 through 7 and back to 1
    - Test transition lock prevents concurrent cycles
    - Test layout indicator updates correctly
  
  - [ ]* 22.2 Write integration test for FLIP animation flow
    - Test First, Last, Invert, Play sequence
    - Test appearing and disappearing elements
    - Test ghost element creation and cleanup
  
  - [ ]* 22.3 Write integration test for responsive navigation
    - Test hamburger button shows/hides at breakpoints
    - Test navigation overlay functionality
    - Test backdrop interaction

- [ ] 23. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (27 total)
- Unit tests validate specific examples and edge cases
- Integration tests validate end-to-end workflows
- The project uses vanilla JavaScript with no build toolchain
- All code runs directly in browsers without compilation
