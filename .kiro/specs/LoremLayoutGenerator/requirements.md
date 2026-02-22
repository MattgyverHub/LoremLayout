# Requirements Document

## Introduction

Random Sprout is an interactive editorial layout demonstration tool that renders magazine-style content and allows users to cycle through seven distinct layout compositions with animated transitions. The system showcases how the same set of content components can be arranged in fundamentally different editorial compositions within a consistent grid system, using vanilla HTML/CSS/JavaScript without any build toolchain.

## Glossary

- **Layout_Cycler**: The JavaScript module responsible for transitioning between layout compositions
- **FLIP_Engine**: The animation system that implements First, Last, Invert, Play technique for smooth transitions
- **Grid_Container**: The main CSS grid element (`.page-grid`) that contains all content components
- **Content_Component**: Any of the 14 named HTML elements that reposition across layouts (heroArea, bodyColumns, pullQuote, etc.)
- **Layout_Class**: A CSS class (`layout-1` through `layout-7`) that defines grid-area positioning for all components
- **Cycle_Button**: The circular logo button that triggers layout transitions
- **Ghost_Element**: A fixed-position DOM clone created to animate disappearing elements
- **Navigation_Overlay**: The slide-in navigation panel displayed on tablet and mobile devices
- **Hamburger_Button**: The three-bar menu button that opens the Navigation_Overlay
- **Viewport_Breakpoint**: Screen width thresholds that trigger responsive layout changes (1024px, 600px)

## Requirements

### Requirement 1: Layout Cycling

**User Story:** As a user, I want to cycle through different editorial layouts by clicking a button, so that I can see how the same content can be arranged in multiple compositions.

#### Acceptance Criteria

1. WHEN the Cycle_Button is clicked, THE Layout_Cycler SHALL advance to the next layout in sequence (1→2→3→4→5→6→7→1)
2. WHEN layout 7 is active AND the Cycle_Button is clicked, THE Layout_Cycler SHALL transition to layout 1
3. WHILE a layout transition is in progress, THE Layout_Cycler SHALL ignore additional Cycle_Button clicks
4. THE Layout_Cycler SHALL release the transition lock after 800 milliseconds
5. WHEN a new layout is activated, THE Layout_Cycler SHALL update the layout indicator text to show the current layout number

### Requirement 2: FLIP Animation for Repositioning Elements

**User Story:** As a user, I want smooth animated transitions when layouts change, so that I can visually track how content moves between compositions.

#### Acceptance Criteria

1. WHEN a layout transition begins, THE FLIP_Engine SHALL record the current position and dimensions of all visible Content_Components using getBoundingClientRect
2. WHEN the new Layout_Class is applied, THE FLIP_Engine SHALL calculate the position and dimension delta for each Content_Component
3. THE FLIP_Engine SHALL apply an inverted transform to each Content_Component to visually restore its previous position
4. WHEN the inverted transform is removed, THE FLIP_Engine SHALL animate each Content_Component to its new position over 600 milliseconds
5. WHILE animating, THE FLIP_Engine SHALL apply z-index 2 to all transitioning elements

### Requirement 3: Appearing Element Animation

**User Story:** As a user, I want elements that appear in the new layout to fade in smoothly, so that the transition feels polished and intentional.

#### Acceptance Criteria

1. WHEN a Content_Component is hidden in the current layout AND visible in the next layout, THE FLIP_Engine SHALL apply the flip-entering class
2. THE FLIP_Engine SHALL animate appearing elements from opacity 0 to opacity 1 over 500 milliseconds
3. THE FLIP_Engine SHALL animate appearing elements from scale 0.92 to scale 1.0 over 500 milliseconds
4. THE FLIP_Engine SHALL apply a stagger delay based on the element's position in the component list

### Requirement 4: Disappearing Element Animation

**User Story:** As a user, I want elements that disappear in the new layout to fade out smoothly, so that the transition doesn't feel abrupt.

#### Acceptance Criteria

1. WHEN a Content_Component is visible in the current layout AND hidden in the next layout, THE FLIP_Engine SHALL create a Ghost_Element at the component's last known position
2. THE FLIP_Engine SHALL apply z-index 100 to each Ghost_Element
3. THE FLIP_Engine SHALL animate each Ghost_Element from opacity 1 to opacity 0 over 500 milliseconds
4. THE FLIP_Engine SHALL animate each Ghost_Element from scale 1.0 to scale 0.94 over 500 milliseconds
5. WHEN the exit animation completes, THE FLIP_Engine SHALL remove the Ghost_Element from the DOM

### Requirement 5: Grid System - Desktop Layout

**User Story:** As a user viewing on desktop, I want content arranged in a seven-column grid with side columns for navigation and labels, so that I can see the full editorial layout composition.

#### Acceptance Criteria

1. WHEN the viewport width exceeds 1024 pixels, THE Grid_Container SHALL use a seven-column grid with two 80-pixel fixed side columns and five equal content columns
2. THE Grid_Container SHALL apply 24-pixel gaps between columns and rows
3. THE Grid_Container SHALL display the left navigation in the left side column
4. THE Grid_Container SHALL display rotated vertical labels in both side columns
5. THE Grid_Container SHALL position all primary content in columns 2 through 6

### Requirement 6: Grid System - Tablet Layout

**User Story:** As a user viewing on tablet, I want content arranged in a five-column grid without side columns, so that the layout adapts to the available screen width.

#### Acceptance Criteria

1. WHEN the viewport width is 1024 pixels or less AND greater than 600 pixels, THE Grid_Container SHALL use a five-column grid with equal column widths
2. THE Grid_Container SHALL apply 18-pixel gaps between columns and rows
3. THE Grid_Container SHALL hide the left navigation, rotated labels, and side columns
4. THE Grid_Container SHALL remap all Layout_Class grid-area assignments to the five-column coordinate space

### Requirement 7: Grid System - Mobile Layout

**User Story:** As a user viewing on mobile, I want content stacked in a simple two-column layout, so that the content is readable on small screens.

#### Acceptance Criteria

1. WHEN the viewport width is 600 pixels or less, THE Grid_Container SHALL use a two-column grid with equal column widths
2. THE Grid_Container SHALL apply 14-pixel gaps between columns and rows
3. THE Grid_Container SHALL override all Layout_Class specificity with a universal stacking order
4. THE Grid_Container SHALL render body text as a single column
5. THE Grid_Container SHALL stack feature cards to one column

### Requirement 8: Layout-Specific Positioning

**User Story:** As a developer, I want each layout to define unique grid positions for all content components, so that each composition matches the design reference.

#### Acceptance Criteria

1. WHEN a Layout_Class is applied to the Grid_Container, THE Grid_Container SHALL position each Content_Component according to the layout's grid-area definitions
2. WHEN a Content_Component is not used in a layout, THE Grid_Container SHALL set that component to display none
3. WHEN layout 1 is active, THE Grid_Container SHALL position the hero title in columns 2-5, the teal image block in column 6, and the profile card below the hero
4. WHEN layout 2 is active, THE Grid_Container SHALL position the hero spanning all five content columns with a teal background
5. WHEN layout 3 is active, THE Grid_Container SHALL position a full-width teal hero with the profile card at left and accent callout spanning remaining columns below
6. WHEN layout 4 is active, THE Grid_Container SHALL position a full-width teal hero with the accent callout and tall quote panel dividing the second row
7. WHEN layout 5 is active, THE Grid_Container SHALL position the hero and image block side by side with feature cards stacked vertically in a single column
8. WHEN layout 6 is active, THE Grid_Container SHALL position the hero spanning four columns with a dark square in the fifth column at full height
9. WHEN layout 7 is active, THE Grid_Container SHALL position a narrower teal hero spanning three columns with the profile card filling two columns in the same row

### Requirement 9: Dynamic Content Text

**User Story:** As a user, I want the hero title and accent callout text to change with each layout, so that each composition feels unique and matches the design reference.

#### Acceptance Criteria

1. WHEN a layout transition occurs, THE Layout_Cycler SHALL update the hero title text to match the layout's designated heading
2. WHEN a layout transition occurs, THE Layout_Cycler SHALL update the accent callout text to match the layout's designated subheading

### Requirement 10: Linked Column Text Flow

**User Story:** As a user, I want body text to flow naturally between two columns with balanced heights, so that the text is easy to read and visually balanced.

#### Acceptance Criteria

1. WHEN the bodyColumns element spans multiple grid columns, THE Grid_Container SHALL apply CSS multi-column layout with column-count 2
2. THE Grid_Container SHALL balance text distribution so both columns reach approximately the same height
3. THE Grid_Container SHALL apply column-gap equal to the grid column gap
4. THE Grid_Container SHALL prevent paragraph breaks within columns using break-inside avoid
5. WHEN the bodyColumns element occupies a single grid column width, THE Grid_Container SHALL set column-count to 1

### Requirement 11: Responsive Navigation - Desktop

**User Story:** As a user viewing on desktop, I want to see a persistent vertical navigation list in the left sidebar, so that I can access navigation without additional interaction.

#### Acceptance Criteria

1. WHEN the viewport width exceeds 1024 pixels, THE Grid_Container SHALL display the left navigation within the grid as a content block
2. THE Grid_Container SHALL position the left navigation in the left side column spanning multiple rows
3. THE Grid_Container SHALL hide the Hamburger_Button

### Requirement 12: Responsive Navigation - Mobile and Tablet

**User Story:** As a user viewing on mobile or tablet, I want to access navigation through a hamburger menu, so that navigation doesn't consume valuable screen space.

#### Acceptance Criteria

1. WHEN the viewport width is 1024 pixels or less, THE Grid_Container SHALL hide the in-grid left navigation
2. THE Grid_Container SHALL display the Hamburger_Button at a fixed position (top 16px, left 16px)
3. WHEN the Hamburger_Button is clicked, THE Navigation_Overlay SHALL slide in from the left using transform translateX
4. WHEN the Navigation_Overlay opens, THE Grid_Container SHALL set document body overflow to hidden
5. WHEN the Navigation_Overlay opens, THE Grid_Container SHALL display a backdrop element behind the overlay
6. WHEN the close button is clicked OR the backdrop is clicked OR the Escape key is pressed, THE Navigation_Overlay SHALL slide out and close
7. WHEN the Navigation_Overlay closes, THE Grid_Container SHALL restore document body overflow to auto

### Requirement 13: Hamburger Button Animation

**User Story:** As a user, I want the hamburger button to animate into an X when the menu is open, so that I understand the button will close the menu.

#### Acceptance Criteria

1. WHEN the Navigation_Overlay opens, THE Hamburger_Button SHALL rotate the first bar to +45 degrees
2. WHEN the Navigation_Overlay opens, THE Hamburger_Button SHALL fade out the second bar to opacity 0
3. WHEN the Navigation_Overlay opens, THE Hamburger_Button SHALL rotate the third bar to -45 degrees
4. WHEN the Navigation_Overlay closes, THE Hamburger_Button SHALL restore all bars to their original horizontal positions and opacity

### Requirement 14: Z-Index Layering

**User Story:** As a developer, I want explicit z-index layering for all elements, so that text always renders above color blocks and animations composite correctly.

#### Acceptance Criteria

1. THE Grid_Container SHALL apply z-index 0 to image and color blocks with no text content (hero-image, dark-square, profile-thumb)
2. THE Grid_Container SHALL apply z-index 1 to all text-bearing containers
3. WHILE a Content_Component is animating, THE FLIP_Engine SHALL apply z-index 2 to that element
4. THE FLIP_Engine SHALL apply z-index 100 to all Ghost_Elements
5. THE Grid_Container SHALL apply z-index 200 to the Hamburger_Button
6. THE Grid_Container SHALL apply z-index 299 to the navigation backdrop and z-index 300 to the Navigation_Overlay

### Requirement 15: Typography System

**User Story:** As a user, I want consistent, readable typography that scales appropriately across devices, so that the content is legible and visually appealing.

#### Acceptance Criteria

1. THE Grid_Container SHALL load Playfair Display, DM Sans, and DM Mono fonts from Google Fonts
2. THE Grid_Container SHALL apply Playfair Display to display headings and titles
3. THE Grid_Container SHALL apply DM Sans to body text and UI elements
4. THE Grid_Container SHALL apply DM Mono to labels and monospace text
5. THE Grid_Container SHALL scale hero title font size using clamp(28px, 3.5vw, 48px)
6. THE Grid_Container SHALL scale callout title font size using clamp(20px, 2.5vw, 32px) on desktop
7. WHEN the viewport width is 600 pixels or less, THE Grid_Container SHALL scale callout title font size using clamp(18px, 5vw, 26px)

### Requirement 16: Color System

**User Story:** As a user, I want a consistent teal and dark color palette applied throughout the interface, so that the design feels cohesive.

#### Acceptance Criteria

1. THE Grid_Container SHALL define all colors as CSS custom properties on the root element
2. THE Grid_Container SHALL use #c8ddd8 for teal background panels, hero areas, and pull quotes
3. THE Grid_Container SHALL use #4a7c74 for teal-dark accent text, callouts, links, and labels
4. THE Grid_Container SHALL use #1a1f2e for dark primary text, dark image blocks, and buttons
5. THE Grid_Container SHALL use #f9f8f5 for the page background

### Requirement 17: Accessibility - Keyboard and Screen Reader Support

**User Story:** As a user relying on assistive technology, I want all interactive elements to be keyboard accessible and properly labeled, so that I can navigate and use the interface.

#### Acceptance Criteria

1. THE Hamburger_Button SHALL include aria-label "Open menu" and aria-expanded attribute toggled by JavaScript
2. THE Navigation_Overlay SHALL include aria-hidden attribute toggled between true and false when opened or closed
3. THE Cycle_Button SHALL include aria-label "Cycle layout" and a visible title tooltip
4. THE Grid_Container SHALL display the current layout number as plain text in the layout indicator
5. THE Grid_Container SHALL implement all interactive elements as native button elements that are keyboard focusable by default

### Requirement 18: Typography Quality - Orphans and Widows

**User Story:** As a user, I want body text to avoid poor line breaks, so that the text is easy to read and professionally typeset.

#### Acceptance Criteria

1. WHEN body text flows across multiple columns, THE Grid_Container SHALL apply orphans 3 to prevent fewer than 3 lines at the bottom of a column
2. WHEN body text flows across multiple columns, THE Grid_Container SHALL apply widows 3 to prevent fewer than 3 lines at the top of a column

### Requirement 19: No Build Toolchain

**User Story:** As a developer, I want the project to run without any build step or dependencies, so that I can deploy it directly to any static file server.

#### Acceptance Criteria

1. THE project SHALL consist of exactly three files: index.html, style.css, and script.js
2. THE project SHALL load all external dependencies (Google Fonts) via link tags in the HTML head
3. THE project SHALL run directly from the filesystem or any static file server without compilation or bundling

### Requirement 20: Browser Compatibility

**User Story:** As a developer, I want the project to target modern evergreen browsers, so that I can use current web standards without legacy polyfills.

#### Acceptance Criteria

1. THE project SHALL use CSS Grid for layout
2. THE project SHALL use CSS custom properties for theming
3. THE project SHALL use CSS multi-column layout for text flow
4. THE project SHALL use getBoundingClientRect for position calculations
5. THE project SHALL not support Internet Explorer or other legacy browsers
