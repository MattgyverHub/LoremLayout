/**
 * Random Sprout Editorial Layout Cycler
 * A vanilla JavaScript application for cycling through editorial layouts with FLIP animations
 */

/**
 * LayoutCycler Module
 * Orchestrates layout transitions and maintains current state
 */
const LayoutCycler = {
  // State
  currentLayout: 1,
  isTransitioning: false,
  
  // DOM references
  gridContainer: null,
  cycleBtn: null,
  layoutIndicator: null,
  
  // Layout-specific text content
  layoutContent: {
    1: { 
      hero: "Exploring the Boundaries of Editorial Design", 
      callout: "Seven Layouts, One Story" 
    },
    2: { 
      hero: "The Art of Visual Storytelling", 
      callout: "Form Follows Function" 
    },
    3: { 
      hero: "Typography in Motion", 
      callout: "Rhythm and Balance" 
    },
    4: { 
      hero: "Grid Systems Unleashed", 
      callout: "Structure and Freedom" 
    },
    5: { 
      hero: "Editorial Composition", 
      callout: "Content First" 
    },
    6: { 
      hero: "Design Flexibility", 
      callout: "Adaptive Layouts" 
    },
    7: { 
      hero: "Visual Hierarchy", 
      callout: "Guiding the Eye" 
    }
  },
  
  /**
   * Initialize the LayoutCycler module
   * Caches DOM references and attaches event listeners
   */
  init() {
    // Cache DOM references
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
    
    this.layoutIndicator = document.querySelector('.layout-indicator');
    if (!this.layoutIndicator) {
      console.error('Layout indicator not found. Layout cycling disabled.');
      return;
    }
    
    // Attach click event listener to cycle button
    this.cycleBtn.addEventListener('click', () => this.cycleLayout());
  },
  
  /**
   * Cycle to the next layout with FLIP animation
   * Handles transition locking and content updates
   */
  cycleLayout() {
    // Check transition lock
    if (this.isTransitioning) {
      return;
    }
    
    // Set transition lock
    this.isTransitioning = true;
    
    // Calculate next layout (1-7, wrapping from 7 to 1)
    const nextLayout = (this.currentLayout % 7) + 1;
    
    // Trigger animation sequence
    FLIPEngine.animate(this.currentLayout, nextLayout, () => {
      // Apply new layout class after fade out completes
      this.gridContainer.className = `page-grid layout-${nextLayout}`;
      
      // Update current layout
      this.currentLayout = nextLayout;
      
      // Update layout indicator
      this.layoutIndicator.textContent = this.currentLayout;
    }, () => {
      // Update dynamic text content after layout is applied and before fade in
      this.updateContent();
    });
    
    // Release transition lock after 500ms
    setTimeout(() => {
      this.isTransitioning = false;
    }, 500);
  },
  
  /**
   * Update dynamic text content for the current layout
   * Updates hero title and accent callout text
   */
  updateContent() {
    const content = this.layoutContent[this.currentLayout];
    
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
      heroTitle.textContent = content.hero;
    }
    
    const calloutTitle = document.querySelector('.callout-title');
    if (calloutTitle) {
      calloutTitle.textContent = content.callout;
    }
  }
};

/**
 * FLIP Engine Module
 * Implements First, Last, Invert, Play animation technique for smooth transitions
 */
const FLIPEngine = {
  // Array of all component class names
  components: [
    'hero-block', 'hero-area', 'hero-image', 'body-columns', 
    'pull-quote-block', 'pull-quote', 'profile-card', 
    'accent-callout-block', 'accent-callout', 'feature-card-1',
    'feature-card-2', 'feature-card-3', 'tall-quote-block',
    'tall-quote-panel', 'dark-square', 'small-caption', 'footer-credits'
  ],
  
  // Text-heavy components that should fade instead of FLIP animate
  textComponents: [
    'hero-area', 'body-columns', 'pull-quote', 'profile-card',
    'accent-callout', 'feature-card-1', 'feature-card-2',
    'feature-card-3', 'tall-quote-panel', 'small-caption', 'footer-credits'
  ],
  
  // Visual components that should use FLIP animation
  visualComponents: [
    'hero-block', 'hero-image', 'pull-quote-block', 
    'accent-callout-block', 'tall-quote-block', 'dark-square'
  ],
  
  /**
   * Check if an element is visible
   * @param {HTMLElement} el - The element to check
   * @returns {boolean} - True if element is visible
   */
  isVisible(el) {
    const style = window.getComputedStyle(el);
    return style.display !== 'none';
  },
  
  /**
   * Record positions and dimensions of all visible components
   * @returns {Map} - Map of component class names to position data
   */
  recordPositions() {
    const positions = new Map();
    this.components.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el && this.isVisible(el)) {
        const rect = el.getBoundingClientRect();
        // Validate rect has non-zero dimensions
        if (rect.width > 0 && rect.height > 0) {
          positions.set(className, {
            rect: rect,
            element: el
          });
        }
      }
    });
    return positions;
  },
  
  /**
   * Check if a component is a text component
   * @param {string} className - The component class name
   * @returns {boolean} - True if component is text-based
   */
  isTextComponent(className) {
    return this.textComponents.includes(className);
  },
  
  /**
   * Orchestrate the animation sequence
   * @param {number} oldLayout - The previous layout number
   * @param {number} newLayout - The new layout number
   * @param {Function} onLayoutChange - Callback to apply layout class change
   * @param {Function} onBeforeFadeIn - Callback to update text content before fade in
   */
  animate(oldLayout, newLayout, onLayoutChange, onBeforeFadeIn) {
    // FIRST: Record initial positions before layout change
    const firstPositions = this.recordPositions();
    
    // Fade out text components immediately with CSS transition
    this.textComponents.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el && firstPositions.has(className)) {
        el.style.transition = 'opacity 150ms ease-out';
        el.style.opacity = '0';
      }
    });
    
    // Wait for text fade out to complete (150ms), then apply layout change
    setTimeout(() => {
      // Hide text completely and set opacity to 0
      this.textComponents.forEach(className => {
        const el = document.querySelector(`.${className}`);
        if (el) {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
        }
      });
      
      // Apply the layout class change
      onLayoutChange();
      
      // LAST: Wait for layout to reflow, then record final positions
      requestAnimationFrame(() => {
        // Update text content while still invisible
        onBeforeFadeIn();
        
        const lastPositions = this.recordPositions();
        
        // INVERT: Calculate deltas and apply inverse transforms (visual components only)
        this.invert(firstPositions, lastPositions);
        
        // PLAY: Remove transforms with transition on next frame
        requestAnimationFrame(() => {
          this.play();
          
          // Small delay to let visual blocks start moving, then fade in text
          setTimeout(() => {
            this.fadeInText(lastPositions);
          }, 50);
        });
        
        // Handle appearing and disappearing elements
        this.handleAppearing(firstPositions, lastPositions);
        this.handleDisappearing(firstPositions, lastPositions);
      });
    }, 150);
  },
  
  /**
   * Fade in text components
   * @param {Map} positions - Position map of visible components
   */
  fadeInText(positions) {
    console.log('fadeInText called, positions:', positions.size);
    
    // Clean up and fade in text components
    this.textComponents.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el) {
        // Only fade in if visible in new layout
        if (positions.has(className)) {
          console.log('Fading in:', className);
          
          // Start from invisible state
          el.style.transition = 'none';
          el.style.opacity = '0';
          el.style.visibility = 'visible';
          
          // Force reflow
          void el.offsetHeight;
          
          // Apply transition and fade in
          el.style.transition = 'opacity 200ms ease-in';
          
          // Use requestAnimationFrame to ensure transition applies
          requestAnimationFrame(() => {
            el.style.opacity = '1';
          });
          
          // Clean up after animation
          setTimeout(() => {
            el.style.transition = '';
            el.style.opacity = '';
            el.style.visibility = '';
          }, 250);
        } else {
          // Reset hidden elements
          el.style.transition = '';
          el.style.opacity = '';
          el.style.visibility = '';
        }
      }
    });
  },
  
  /**
   * Calculate deltas and apply inverse transforms (INVERT phase)
   * Only applies to visual components, not text components
   * @param {Map} first - First positions map
   * @param {Map} last - Last positions map
   */
  invert(first, last) {
    last.forEach((lastData, className) => {
      // Skip text components - they use fade animation instead
      if (this.isTextComponent(className)) {
        return;
      }
      
      // Only invert components that exist in both first and last
      if (first.has(className)) {
        const firstData = first.get(className);
        
        // Calculate position deltas
        const deltaX = firstData.rect.left - lastData.rect.left;
        const deltaY = firstData.rect.top - lastData.rect.top;
        
        // Calculate scale deltas
        const scaleX = firstData.rect.width / lastData.rect.width;
        const scaleY = firstData.rect.height / lastData.rect.height;
        
        // Apply inverse transform to visually restore previous position
        lastData.element.style.transform = 
          `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`;
        lastData.element.style.transformOrigin = 'top left';
      }
    });
  },
  
  /**
   * Remove transforms with transition to animate to final position (PLAY phase)
   * Only applies to visual components
   */
  play() {
    this.visualComponents.forEach(className => {
      const el = document.querySelector(`.${className}`);
      if (el && el.style.transform) {
        // Add animation class
        el.classList.add('flip-animating');
        
        // Remove transform and transform-origin to trigger transition
        el.style.transform = '';
        el.style.transformOrigin = '';
        
        // Clean up animation class after animation completes (250ms)
        setTimeout(() => {
          el.classList.remove('flip-animating');
        }, 250);
      }
    });
  },
  
  /**
   * Handle appearing elements (newly visible in new layout)
   * @param {Map} first - First positions map
   * @param {Map} last - Last positions map
   */
  handleAppearing(first, last) {
    let staggerDelay = 0;
    
    last.forEach((lastData, className) => {
      // Identify components not in first positions (newly appearing)
      if (!first.has(className)) {
        // Add entering animation class
        lastData.element.classList.add('flip-entering');
        
        // Apply stagger delay (increment by 50ms per element)
        lastData.element.style.animationDelay = `${staggerDelay}ms`;
        staggerDelay += 50;
        
        // Remove animation class after animation completes
        setTimeout(() => {
          lastData.element.classList.remove('flip-entering');
          lastData.element.style.animationDelay = '';
        }, 500 + staggerDelay);
      }
    });
  },
  
  /**
   * Handle disappearing elements (visible in old layout, hidden in new layout)
   * @param {Map} first - First positions map
   * @param {Map} last - Last positions map
   */
  handleDisappearing(first, last) {
    first.forEach((firstData, className) => {
      // Identify components not in last positions (disappearing)
      if (!last.has(className)) {
        // Clone the disappearing element
        const ghost = firstData.element.cloneNode(true);
        
        // Add exiting animation class
        ghost.classList.add('flip-exiting');
        
        // Set position: fixed with exact dimensions from rect
        ghost.style.position = 'fixed';
        ghost.style.left = `${firstData.rect.left}px`;
        ghost.style.top = `${firstData.rect.top}px`;
        ghost.style.width = `${firstData.rect.width}px`;
        ghost.style.height = `${firstData.rect.height}px`;
        
        // Add unique identifier for cleanup
        ghost.dataset.ghostId = `ghost-${Date.now()}-${Math.random()}`;
        
        // Append ghost to document body
        document.body.appendChild(ghost);
        
        // Remove ghost after animation completes (500ms)
        setTimeout(() => {
          if (ghost.parentNode) {
            ghost.remove();
          }
        }, 500);
        
        // Backup cleanup timeout at 1000ms
        setTimeout(() => {
          const staleGhost = document.querySelector(`[data-ghost-id="${ghost.dataset.ghostId}"]`);
          if (staleGhost) {
            staleGhost.remove();
          }
        }, 1000);
      }
    });
  }
};

/**
 * Navigation Controller Module
 * Manages responsive navigation overlay on mobile/tablet
 */
const NavigationController = {
  // State
  isNavOpen: false,
  
  // DOM references
  hamburgerBtn: null,
  navOverlay: null,
  navBackdrop: null,
  closeBtn: null,

  /**
   * Initialize the Navigation Controller module
   * Caches DOM references and attaches event listeners
   */
  init() {
    // Query and cache DOM elements
    this.hamburgerBtn = document.querySelector('.hamburger-btn');
    this.navOverlay = document.querySelector('.nav-overlay');
    this.navBackdrop = document.querySelector('.nav-backdrop');
    this.closeBtn = document.querySelector('.nav-close');
    
    // Validate required elements exist
    if (!this.hamburgerBtn || !this.navOverlay || !this.navBackdrop || !this.closeBtn) {
      console.error('Navigation elements not found. Navigation disabled.');
      return;
    }
    
    // Attach click listener to hamburger button
    this.hamburgerBtn.addEventListener('click', () => this.toggle());
    
    // Attach click listener to close button
    this.closeBtn.addEventListener('click', () => this.close());
    
    // Attach click listener to backdrop
    this.navBackdrop.addEventListener('click', () => this.close());
    
    // Attach keydown listener to document for Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isNavOpen) {
        this.close();
      }
    });
  },

  /**
   * Open the navigation overlay
   * Updates state, classes, ARIA attributes, and locks body scroll
   */
  open() {
    // Set state to open
    this.isNavOpen = true;
    
    // Add 'open' class to hamburger button
    this.hamburgerBtn.classList.add('open');
    
    // Set hamburger button aria-expanded to 'true'
    this.hamburgerBtn.setAttribute('aria-expanded', 'true');
    
    // Add 'open' class to nav overlay
    this.navOverlay.classList.add('open');
    
    // Set nav overlay aria-hidden to 'false'
    this.navOverlay.setAttribute('aria-hidden', 'false');
    
    // Add 'visible' class to backdrop
    this.navBackdrop.classList.add('visible');
    
    // Lock body scroll
    document.body.style.overflow = 'hidden';
  },

  /**
   * Close the navigation overlay
   * Updates state, classes, ARIA attributes, and restores body scroll
   */
  close() {
    // Set state to closed
    this.isNavOpen = false;
    
    // Remove 'open' class from hamburger button
    this.hamburgerBtn.classList.remove('open');
    
    // Set hamburger button aria-expanded to 'false'
    this.hamburgerBtn.setAttribute('aria-expanded', 'false');
    
    // Remove 'open' class from nav overlay
    this.navOverlay.classList.remove('open');
    
    // Set nav overlay aria-hidden to 'true'
    this.navOverlay.setAttribute('aria-hidden', 'true');
    
    // Remove 'visible' class from backdrop
    this.navBackdrop.classList.remove('visible');
    
    // Restore body scroll
    document.body.style.overflow = 'auto';
  },

  /**
   * Toggle the navigation overlay between open and closed states
   */
  toggle() {
    // Check current state and call appropriate method
    if (this.isNavOpen) {
      this.close();
    } else {
      this.open();
    }
  }
};

/**
 * Initialize application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  LayoutCycler.init();
  NavigationController.init();
});
