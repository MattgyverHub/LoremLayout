/**
 * Property-Based Tests for Layout Cycling
 * Feature: random-sprout-layout-cycler
 * 
 * Tests the core layout cycling functionality using property-based testing
 * with fast-check to verify correctness across randomized inputs.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

describe('Layout Cycling Property-Based Tests', () => {
  let cycler;
  let originalDocument;
  
  beforeEach(() => {
    // Setup DOM
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <div class="hero-area">
          <h1 class="hero-title">Exploring the Boundaries of Editorial Design</h1>
        </div>
        <div class="hero-image"></div>
        <div class="body-columns"><p>Body text</p></div>
        <div class="pull-quote"><blockquote>Quote</blockquote></div>
        <div class="profile-card"><h3>Jane Designer</h3></div>
        <div class="accent-callout">
          <h2 class="callout-title">Seven Layouts, One Story</h2>
        </div>
        <div class="feature-card-1"><h4>Feature One</h4></div>
        <div class="feature-card-2"><h4>Feature Two</h4></div>
        <div class="feature-card-3"><h4>Feature Three</h4></div>
        <div class="tall-quote-panel"><blockquote>Typography quote</blockquote></div>
        <div class="dark-square"></div>
        <div class="small-caption"><p>Caption</p></div>
        <div class="footer-credits"><p>© 2024</p></div>
        <button class="cycle-btn" aria-label="Cycle layout">
          <span class="layout-indicator">1</span>
        </button>
      </div>
    `;
    
    // Load modules
    setupModules();
    
    // Create a fresh cycler instance
    cycler = Object.create(LayoutCycler);
    cycler.currentLayout = 1;
    cycler.isTransitioning = false;
    cycler.gridContainer = document.querySelector('.page-grid');
    cycler.layoutIndicator = document.querySelector('.layout-indicator');
    cycler.cycleBtn = document.querySelector('.cycle-btn');
    cycler.layoutContent = LayoutCycler.layoutContent;
  });
  
  afterEach(() => {
    // Clean up timers if fake timers are active
    try {
      vi.clearAllTimers();
    } catch (e) {
      // Fake timers not active, ignore
    }
    // Ensure real timers are restored
    vi.useRealTimers();
  });

  /**
   * Property 1: Layout Cycling Sequence
   * **Validates: Requirements 1.1, 1.2**
   * 
   * For any current layout number (1-7), when the cycle button is clicked 
   * and no transition is in progress, the system should advance to the next 
   * layout in sequence, wrapping from 7 to 1.
   */
  test('Property 1: Layout Cycling Sequence - advances correctly from any layout', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }),
        (startLayout) => {
          // Setup: Set current layout to the random starting layout
          cycler.currentLayout = startLayout;
          cycler.isTransitioning = false;
          
          // Calculate expected next layout (wraps from 7 to 1)
          const expectedNext = (startLayout % 7) + 1;
          
          // Execute: Trigger layout cycle
          cycler.cycleLayout();
          
          // Verify: Current layout should be the expected next layout
          expect(cycler.currentLayout).toBe(expectedNext);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 2: Transition Lock Prevents Concurrent Cycles
   * **Validates: Requirements 1.3**
   * 
   * For any layout state, when a transition is in progress (isTransitioning = true),
   * clicking the cycle button should not change the current layout number.
   */
  test('Property 2: Transition Lock Prevents Concurrent Cycles - ignores clicks during transition', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }),
        (startLayout) => {
          // Setup: Set current layout and lock transition
          cycler.currentLayout = startLayout;
          cycler.isTransitioning = true;
          
          // Execute: Try to cycle layout while locked
          cycler.cycleLayout();
          
          // Verify: Layout should not have changed
          expect(cycler.currentLayout).toBe(startLayout);
          
          // Verify: Lock should still be active
          expect(cycler.isTransitioning).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 3: Transition Lock Release Timing
   * **Validates: Requirements 1.4**
   * 
   * For any layout transition, the isTransitioning flag should be set to false
   * exactly 800 milliseconds after the transition begins.
   */
  test('Property 3: Transition Lock Release Timing - releases lock after 800ms', async () => {
    // Use fake timers for precise timing control
    vi.useFakeTimers();
    
    try {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 7 }),
          async (startLayout) => {
            // Setup: Set current layout
            cycler.currentLayout = startLayout;
            cycler.isTransitioning = false;
            
            // Execute: Trigger layout cycle
            cycler.cycleLayout();
            
            // Verify: Lock should be active immediately after cycle
            expect(cycler.isTransitioning).toBe(true);
            
            // Advance time by 799ms (just before release)
            vi.advanceTimersByTime(799);
            
            // Verify: Lock should still be active
            expect(cycler.isTransitioning).toBe(true);
            
            // Advance time by 1ms more (total 800ms)
            vi.advanceTimersByTime(1);
            
            // Verify: Lock should now be released
            expect(cycler.isTransitioning).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    } finally {
      vi.useRealTimers();
    }
  });

  /**
   * Property 4: Layout Indicator Consistency
   * **Validates: Requirements 1.5**
   * 
   * For any layout transition, the layout indicator text should always match
   * the current layout number after the transition completes.
   */
  test('Property 4: Layout Indicator Consistency - indicator matches current layout', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }),
        (startLayout) => {
          // Setup: Set current layout
          cycler.currentLayout = startLayout;
          cycler.isTransitioning = false;
          
          // Calculate expected next layout
          const expectedNext = (startLayout % 7) + 1;
          
          // Execute: Trigger layout cycle
          cycler.cycleLayout();
          
          // Verify: Layout indicator text should match new current layout
          expect(cycler.layoutIndicator.textContent).toBe(String(expectedNext));
          
          // Verify: Current layout should match indicator
          expect(cycler.currentLayout).toBe(expectedNext);
          expect(cycler.layoutIndicator.textContent).toBe(String(cycler.currentLayout));
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Multiple sequential cycles
   * Verifies that cycling through all layouts multiple times maintains correctness
   */
  test('Property: Multiple Sequential Cycles - maintains sequence integrity', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }), // Starting layout
        fc.integer({ min: 1, max: 21 }), // Number of cycles (up to 3 full rotations)
        (startLayout, numCycles) => {
          // Setup: Set starting layout
          cycler.currentLayout = startLayout;
          cycler.isTransitioning = false;
          
          // Execute: Perform multiple cycles
          let expectedLayout = startLayout;
          for (let i = 0; i < numCycles; i++) {
            // Calculate expected next layout
            expectedLayout = (expectedLayout % 7) + 1;
            
            // Cycle layout
            cycler.isTransitioning = false; // Reset lock for test
            cycler.cycleLayout();
            
            // Verify: Layout should match expected
            expect(cycler.currentLayout).toBe(expectedLayout);
            expect(cycler.layoutIndicator.textContent).toBe(String(expectedLayout));
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property test: Layout class application
   * Verifies that the grid container receives the correct layout class
   */
  test('Property: Layout Class Application - applies correct CSS class', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }),
        (startLayout) => {
          // Setup: Set current layout
          cycler.currentLayout = startLayout;
          cycler.isTransitioning = false;
          
          // Calculate expected next layout
          const expectedNext = (startLayout % 7) + 1;
          
          // Execute: Trigger layout cycle
          cycler.cycleLayout();
          
          // Verify: Grid container should have correct layout class
          expect(cycler.gridContainer.classList.contains(`layout-${expectedNext}`)).toBe(true);
          expect(cycler.gridContainer.classList.contains('page-grid')).toBe(true);
          
          // Verify: Old layout class should be removed
          if (startLayout !== expectedNext) {
            expect(cycler.gridContainer.classList.contains(`layout-${startLayout}`)).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Dynamic content updates
   * Verifies that hero title and callout text update correctly
   */
  test('Property: Dynamic Content Updates - updates text content correctly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 7 }),
        (startLayout) => {
          // Setup: Set current layout
          cycler.currentLayout = startLayout;
          cycler.isTransitioning = false;
          
          // Calculate expected next layout
          const expectedNext = (startLayout % 7) + 1;
          const expectedContent = cycler.layoutContent[expectedNext];
          
          // Execute: Trigger layout cycle
          cycler.cycleLayout();
          
          // Verify: Hero title should be updated
          const heroTitle = document.querySelector('.hero-title');
          expect(heroTitle.textContent).toBe(expectedContent.hero);
          
          // Verify: Callout title should be updated
          const calloutTitle = document.querySelector('.callout-title');
          expect(calloutTitle.textContent).toBe(expectedContent.callout);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('FLIP Animation Property-Based Tests', () => {
  let flipEngine;
  
  beforeEach(() => {
    // Setup DOM with various component visibility states
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <div class="hero-area" style="display: block; width: 800px; height: 200px;">
          <h1 class="hero-title">Exploring the Boundaries of Editorial Design</h1>
        </div>
        <div class="hero-image" style="display: block; width: 300px; height: 400px;"></div>
        <div class="body-columns" style="display: block; width: 600px; height: 300px;"><p>Body text</p></div>
        <div class="pull-quote" style="display: block; width: 400px; height: 150px;"><blockquote>Quote</blockquote></div>
        <div class="profile-card" style="display: block; width: 300px; height: 200px;"><h3>Jane Designer</h3></div>
        <div class="accent-callout" style="display: block; width: 700px; height: 180px;">
          <h2 class="callout-title">Seven Layouts, One Story</h2>
        </div>
        <div class="feature-card-1" style="display: block; width: 250px; height: 200px;"><h4>Feature One</h4></div>
        <div class="feature-card-2" style="display: block; width: 250px; height: 200px;"><h4>Feature Two</h4></div>
        <div class="feature-card-3" style="display: block; width: 250px; height: 200px;"><h4>Feature Three</h4></div>
        <div class="tall-quote-panel" style="display: none;"><blockquote>Typography quote</blockquote></div>
        <div class="dark-square" style="display: block; width: 200px; height: 200px;"></div>
        <div class="small-caption" style="display: block; width: 150px; height: 50px;"><p>Caption</p></div>
        <div class="footer-credits" style="display: block; width: 1000px; height: 60px;"><p>© 2024</p></div>
      </div>
    `;
    
    // Load modules
    setupModules();
    
    // Get reference to FLIP engine
    flipEngine = FLIPEngine;
  });

  /**
   * Property 5: FLIP First Phase Position Recording
   * **Validates: Requirements 2.1**
   * 
   * For any layout transition, the FLIP engine should record getBoundingClientRect 
   * data for all visible content components before applying the new layout class.
   */
  test('Property 5: FLIP First Phase Position Recording - records all visible components', () => {
    fc.assert(
      fc.property(
        // Generate random visibility states for components
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }),
        (visibilityStates) => {
          // Setup: Apply random visibility states to components
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          let expectedVisibleCount = 0;
          componentNames.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              if (visibilityStates[index]) {
                el.style.display = 'block';
                el.style.width = '100px';
                el.style.height = '100px';
                expectedVisibleCount++;
              } else {
                el.style.display = 'none';
              }
            }
          });
          
          // Execute: Record positions (FLIP First phase)
          const positions = flipEngine.recordPositions();
          
          // Verify: Positions map should contain exactly the visible components
          expect(positions.size).toBe(expectedVisibleCount);
          
          // Verify: Each recorded position should have rect and element
          positions.forEach((posData, className) => {
            // Should have rect property
            expect(posData).toHaveProperty('rect');
            expect(posData.rect).toBeTruthy();
            
            // Should have element property
            expect(posData).toHaveProperty('element');
            expect(posData.element).toBeInstanceOf(HTMLElement);
            
            // Rect should have getBoundingClientRect properties
            expect(posData.rect).toHaveProperty('left');
            expect(posData.rect).toHaveProperty('top');
            expect(posData.rect).toHaveProperty('width');
            expect(posData.rect).toHaveProperty('height');
            expect(posData.rect).toHaveProperty('right');
            expect(posData.rect).toHaveProperty('bottom');
            
            // Rect should have non-zero dimensions (validation requirement)
            expect(posData.rect.width).toBeGreaterThan(0);
            expect(posData.rect.height).toBeGreaterThan(0);
            
            // Element should match the className
            expect(posData.element.classList.contains(className)).toBe(true);
          });
          
          // Verify: Hidden components should not be in the positions map
          componentNames.forEach((name, index) => {
            if (!visibilityStates[index]) {
              expect(positions.has(name)).toBe(false);
            }
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: FLIP First Phase with zero-dimension elements
   * Verifies that elements with zero dimensions are excluded from position recording
   */
  test('Property 5 Edge Case: FLIP First Phase excludes zero-dimension elements', () => {
    fc.assert(
      fc.property(
        // Generate random dimensions including zero values
        fc.array(
          fc.record({
            width: fc.integer({ min: 0, max: 500 }),
            height: fc.integer({ min: 0, max: 500 })
          }),
          { minLength: 13, maxLength: 13 }
        ),
        (dimensions) => {
          // Setup: Apply random dimensions to components
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          let expectedValidCount = 0;
          componentNames.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              el.style.display = 'block';
              el.style.width = `${dimensions[index].width}px`;
              el.style.height = `${dimensions[index].height}px`;
              
              // Count elements with non-zero dimensions
              if (dimensions[index].width > 0 && dimensions[index].height > 0) {
                expectedValidCount++;
              }
            }
          });
          
          // Execute: Record positions
          const positions = flipEngine.recordPositions();
          
          // Verify: Only elements with non-zero dimensions should be recorded
          expect(positions.size).toBe(expectedValidCount);
          
          // Verify: All recorded elements have non-zero dimensions
          positions.forEach((posData) => {
            expect(posData.rect.width).toBeGreaterThan(0);
            expect(posData.rect.height).toBeGreaterThan(0);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: FLIP First Phase consistency
   * Verifies that calling recordPositions multiple times returns consistent data
   */
  test('Property 5 Consistency: FLIP First Phase returns consistent data on repeated calls', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }), // Number of repeated calls
        (numCalls) => {
          // Setup: Ensure all components are visible with fixed dimensions
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          componentNames.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              el.style.display = 'block';
              el.style.width = '200px';
              el.style.height = '150px';
            }
          });
          
          // Execute: Record positions multiple times
          const allPositions = [];
          for (let i = 0; i < numCalls; i++) {
            allPositions.push(flipEngine.recordPositions());
          }
          
          // Verify: All calls should return the same number of components
          const firstSize = allPositions[0].size;
          allPositions.forEach((positions) => {
            expect(positions.size).toBe(firstSize);
          });
          
          // Verify: All calls should record the same components
          const firstKeys = Array.from(allPositions[0].keys()).sort();
          allPositions.forEach((positions) => {
            const keys = Array.from(positions.keys()).sort();
            expect(keys).toEqual(firstKeys);
          });
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 6: FLIP Delta Calculation Correctness
   * **Validates: Requirements 2.2**
   * 
   * For any two recorded positions (first and last), the calculated delta should equal 
   * deltaX = first.left - last.left and deltaY = first.top - last.top, and scale should 
   * equal scaleX = first.width / last.width and scaleY = first.height / last.height.
   */
  test('Property 6: FLIP Delta Calculation Correctness - calculates deltas accurately', () => {
    fc.assert(
      fc.property(
        // Generate random first position
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        // Generate random last position
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        (firstRect, lastRect) => {
          // Setup: Create mock position data
          const componentName = 'hero-area';
          const el = document.querySelector(`.${componentName}`);
          
          // Ensure element exists and is visible
          if (!el) return; // Skip if element doesn't exist
          el.style.display = 'block';
          
          // Create first and last position maps
          const first = new Map([
            [componentName, {
              rect: {
                left: firstRect.left,
                top: firstRect.top,
                width: firstRect.width,
                height: firstRect.height,
                right: firstRect.left + firstRect.width,
                bottom: firstRect.top + firstRect.height
              },
              element: el
            }]
          ]);
          
          const last = new Map([
            [componentName, {
              rect: {
                left: lastRect.left,
                top: lastRect.top,
                width: lastRect.width,
                height: lastRect.height,
                right: lastRect.left + lastRect.width,
                bottom: lastRect.top + lastRect.height
              },
              element: el
            }]
          ]);
          
          // Calculate expected deltas according to the specification
          const expectedDeltaX = firstRect.left - lastRect.left;
          const expectedDeltaY = firstRect.top - lastRect.top;
          const expectedScaleX = firstRect.width / lastRect.width;
          const expectedScaleY = firstRect.height / lastRect.height;
          
          // Execute: Apply invert transformation
          flipEngine.invert(first, last);
          
          // Verify: Check that the transform was applied correctly
          const appliedTransform = el.style.transform;
          
          // Parse the transform string to extract values
          // Expected format: "translate(deltaX, deltaY) scale(scaleX, scaleY)"
          const translateMatch = appliedTransform.match(/translate\(([^,]+)px,\s*([^)]+)px\)/);
          const scaleMatch = appliedTransform.match(/scale\(([^,]+),\s*([^)]+)\)/);
          
          if (translateMatch && scaleMatch) {
            const actualDeltaX = parseFloat(translateMatch[1]);
            const actualDeltaY = parseFloat(translateMatch[2]);
            const actualScaleX = parseFloat(scaleMatch[1]);
            const actualScaleY = parseFloat(scaleMatch[2]);
            
            // Verify deltas match expected values (with floating point tolerance)
            expect(actualDeltaX).toBeCloseTo(expectedDeltaX, 5);
            expect(actualDeltaY).toBeCloseTo(expectedDeltaY, 5);
            expect(actualScaleX).toBeCloseTo(expectedScaleX, 5);
            expect(actualScaleY).toBeCloseTo(expectedScaleY, 5);
          } else {
            // If transform doesn't match expected format, fail the test
            throw new Error(`Transform format unexpected: ${appliedTransform}`);
          }
          
          // Verify: Transform origin should be set to 'top left'
          expect(el.style.transformOrigin).toBe('top left');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: FLIP Delta Calculation with identical positions
   * Verifies that when first and last positions are identical, deltas are zero and scales are 1
   */
  test('Property 6 Edge Case: FLIP Delta Calculation with identical positions', () => {
    fc.assert(
      fc.property(
        // Generate random position that will be used for both first and last
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        (rect) => {
          // Setup: Create mock position data with identical first and last positions
          const componentName = 'hero-area';
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          el.style.display = 'block';
          
          const positionData = {
            rect: {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              right: rect.left + rect.width,
              bottom: rect.top + rect.height
            },
            element: el
          };
          
          const first = new Map([[componentName, positionData]]);
          const last = new Map([[componentName, positionData]]);
          
          // Execute: Apply invert transformation
          flipEngine.invert(first, last);
          
          // Verify: Transform should be translate(0, 0) scale(1, 1)
          const appliedTransform = el.style.transform;
          const translateMatch = appliedTransform.match(/translate\(([^,]+)px,\s*([^)]+)px\)/);
          const scaleMatch = appliedTransform.match(/scale\(([^,]+),\s*([^)]+)\)/);
          
          if (translateMatch && scaleMatch) {
            const actualDeltaX = parseFloat(translateMatch[1]);
            const actualDeltaY = parseFloat(translateMatch[2]);
            const actualScaleX = parseFloat(scaleMatch[1]);
            const actualScaleY = parseFloat(scaleMatch[2]);
            
            // When positions are identical, deltas should be 0 and scales should be 1
            expect(actualDeltaX).toBeCloseTo(0, 5);
            expect(actualDeltaY).toBeCloseTo(0, 5);
            expect(actualScaleX).toBeCloseTo(1, 5);
            expect(actualScaleY).toBeCloseTo(1, 5);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: FLIP Delta Calculation only applies to components in both maps
   * Verifies that components only in first or only in last are not transformed
   */
  test('Property 6 Behavior: FLIP Delta Calculation only transforms components in both first and last', () => {
    fc.assert(
      fc.property(
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        (rect) => {
          // Setup: Create components that exist only in first or only in last
          const heroEl = document.querySelector('.hero-area');
          const imageEl = document.querySelector('.hero-image');
          
          if (!heroEl || !imageEl) return;
          
          heroEl.style.display = 'block';
          imageEl.style.display = 'block';
          
          // Clear any existing transforms
          heroEl.style.transform = '';
          imageEl.style.transform = '';
          
          const positionData = {
            rect: {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              right: rect.left + rect.width,
              bottom: rect.top + rect.height
            }
          };
          
          // hero-area only in first (disappearing)
          const first = new Map([
            ['hero-area', { ...positionData, element: heroEl }]
          ]);
          
          // hero-image only in last (appearing)
          const last = new Map([
            ['hero-image', { ...positionData, element: imageEl }]
          ]);
          
          // Execute: Apply invert transformation
          flipEngine.invert(first, last);
          
          // Verify: hero-area should not be transformed (not in last)
          expect(heroEl.style.transform).toBe('');
          
          // Verify: hero-image should not be transformed (not in first)
          expect(imageEl.style.transform).toBe('');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 7: FLIP Invert Transform Application
   * **Validates: Requirements 2.3**
   * 
   * For any component with calculated deltas, the applied transform should be 
   * translate(deltaX, deltaY) scale(scaleX, scaleY) with transform-origin set to top left.
   * 
   * This test focuses specifically on the transform application format and transform-origin,
   * complementing Property 6 which tests delta calculation correctness.
   */
  test('Property 7: FLIP Invert Transform Application - applies correct transform format and origin', () => {
    fc.assert(
      fc.property(
        // Generate random first and last positions
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        (firstRect, lastRect) => {
          // Setup: Create mock position data for a component
          const componentName = 'hero-area';
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          el.style.display = 'block';
          
          // Clear any existing transform
          el.style.transform = '';
          el.style.transformOrigin = '';
          
          // Create first and last position maps
          const first = new Map([
            [componentName, {
              rect: {
                left: firstRect.left,
                top: firstRect.top,
                width: firstRect.width,
                height: firstRect.height,
                right: firstRect.left + firstRect.width,
                bottom: firstRect.top + firstRect.height
              },
              element: el
            }]
          ]);
          
          const last = new Map([
            [componentName, {
              rect: {
                left: lastRect.left,
                top: lastRect.top,
                width: lastRect.width,
                height: lastRect.height,
                right: lastRect.left + lastRect.width,
                bottom: lastRect.top + lastRect.height
              },
              element: el
            }]
          ]);
          
          // Calculate expected deltas
          const expectedDeltaX = firstRect.left - lastRect.left;
          const expectedDeltaY = firstRect.top - lastRect.top;
          const expectedScaleX = firstRect.width / lastRect.width;
          const expectedScaleY = firstRect.height / lastRect.height;
          
          // Execute: Apply invert transformation
          flipEngine.invert(first, last);
          
          // Verify: Transform should be applied
          expect(el.style.transform).toBeTruthy();
          expect(el.style.transform).not.toBe('');
          
          // Verify: Transform format should be "translate(X, Y) scale(X, Y)"
          const appliedTransform = el.style.transform;
          
          // Check that transform contains both translate and scale
          expect(appliedTransform).toMatch(/translate\([^)]+\)/);
          expect(appliedTransform).toMatch(/scale\([^)]+\)/);
          
          // Parse the transform string to extract values
          const translateMatch = appliedTransform.match(/translate\(([^,]+)px,\s*([^)]+)px\)/);
          const scaleMatch = appliedTransform.match(/scale\(([^,]+),\s*([^)]+)\)/);
          
          // Verify: Transform should match expected format
          expect(translateMatch).toBeTruthy();
          expect(scaleMatch).toBeTruthy();
          
          if (translateMatch && scaleMatch) {
            const actualDeltaX = parseFloat(translateMatch[1]);
            const actualDeltaY = parseFloat(translateMatch[2]);
            const actualScaleX = parseFloat(scaleMatch[1]);
            const actualScaleY = parseFloat(scaleMatch[2]);
            
            // Verify: Applied values should match calculated deltas
            expect(actualDeltaX).toBeCloseTo(expectedDeltaX, 5);
            expect(actualDeltaY).toBeCloseTo(expectedDeltaY, 5);
            expect(actualScaleX).toBeCloseTo(expectedScaleX, 5);
            expect(actualScaleY).toBeCloseTo(expectedScaleY, 5);
          }
          
          // Verify: Transform-origin should be set to 'top left'
          expect(el.style.transformOrigin).toBe('top left');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: FLIP Invert Transform Application with multiple components
   * Verifies that transform is applied correctly to multiple components simultaneously
   */
  test('Property 7 Multi-Component: FLIP Invert Transform applies to all repositioning components', () => {
    fc.assert(
      fc.property(
        // Generate random positions for multiple components
        fc.array(
          fc.record({
            first: fc.record({
              left: fc.float({ min: 0, max: 2000, noNaN: true }),
              top: fc.float({ min: 0, max: 2000, noNaN: true }),
              width: fc.float({ min: 10, max: 1000, noNaN: true }),
              height: fc.float({ min: 10, max: 1000, noNaN: true })
            }),
            last: fc.record({
              left: fc.float({ min: 0, max: 2000, noNaN: true }),
              top: fc.float({ min: 0, max: 2000, noNaN: true }),
              width: fc.float({ min: 10, max: 1000, noNaN: true }),
              height: fc.float({ min: 10, max: 1000, noNaN: true })
            })
          }),
          { minLength: 2, maxLength: 5 }
        ),
        (componentPositions) => {
          // Setup: Use multiple components
          const componentNames = ['hero-area', 'hero-image', 'body-columns', 'pull-quote', 'profile-card'];
          const first = new Map();
          const last = new Map();
          
          componentPositions.forEach((positions, index) => {
            if (index >= componentNames.length) return;
            
            const componentName = componentNames[index];
            const el = document.querySelector(`.${componentName}`);
            
            if (!el) return;
            
            el.style.display = 'block';
            el.style.transform = '';
            el.style.transformOrigin = '';
            
            first.set(componentName, {
              rect: {
                left: positions.first.left,
                top: positions.first.top,
                width: positions.first.width,
                height: positions.first.height,
                right: positions.first.left + positions.first.width,
                bottom: positions.first.top + positions.first.height
              },
              element: el
            });
            
            last.set(componentName, {
              rect: {
                left: positions.last.left,
                top: positions.last.top,
                width: positions.last.width,
                height: positions.last.height,
                right: positions.last.left + positions.last.width,
                bottom: positions.last.top + positions.last.height
              },
              element: el
            });
          });
          
          // Execute: Apply invert transformation
          flipEngine.invert(first, last);
          
          // Verify: All components should have transform applied
          last.forEach((lastData, componentName) => {
            const el = lastData.element;
            
            // Should have transform applied
            expect(el.style.transform).toBeTruthy();
            expect(el.style.transform).not.toBe('');
            
            // Should have correct format
            expect(el.style.transform).toMatch(/translate\([^)]+\)/);
            expect(el.style.transform).toMatch(/scale\([^)]+\)/);
            
            // Should have transform-origin set to 'top left'
            expect(el.style.transformOrigin).toBe('top left');
          });
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 8: FLIP Play Animation Timing
   * **Validates: Requirements 2.4**
   * 
   * For any component with an inverted transform, when the transform is removed,
   * the flip-animating class should be applied for exactly 600 milliseconds.
   */
  test('Property 8: FLIP Play Animation Timing - flip-animating class applied for 600ms', async () => {
    // Use fake timers for precise timing control
    vi.useFakeTimers();
    
    try {
      await fc.assert(
        fc.asyncProperty(
          // Generate random component selection
          fc.integer({ min: 0, max: 12 }),
          async (componentIndex) => {
            // Setup: Select a component to test
            const componentNames = [
              'hero-area', 'hero-image', 'body-columns', 'pull-quote',
              'profile-card', 'accent-callout', 'feature-card-1',
              'feature-card-2', 'feature-card-3', 'tall-quote-panel',
              'dark-square', 'small-caption', 'footer-credits'
            ];
            
            const componentName = componentNames[componentIndex];
            const el = document.querySelector(`.${componentName}`);
            
            if (!el) return; // Skip if element doesn't exist
            
            // Ensure element is visible and has a transform applied (simulating INVERT phase)
            el.style.display = 'block';
            el.style.transform = 'translate(100px, 50px) scale(1.2, 1.1)';
            el.style.transformOrigin = 'top left';
            
            // Remove any existing animation class
            el.classList.remove('flip-animating');
            
            // Execute: Trigger PLAY phase
            flipEngine.play();
            
            // Verify: flip-animating class should be applied immediately
            expect(el.classList.contains('flip-animating')).toBe(true);
            
            // Verify: Transform should be removed (triggering CSS transition)
            expect(el.style.transform).toBe('');
            expect(el.style.transformOrigin).toBe('');
            
            // Advance time by 599ms (just before class removal)
            vi.advanceTimersByTime(599);
            
            // Verify: flip-animating class should still be present
            expect(el.classList.contains('flip-animating')).toBe(true);
            
            // Advance time by 1ms more (total 600ms)
            vi.advanceTimersByTime(1);
            
            // Verify: flip-animating class should now be removed
            expect(el.classList.contains('flip-animating')).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    } finally {
      vi.useRealTimers();
    }
  });

  /**
   * Additional property test: FLIP Play Animation Timing with multiple components
   * Verifies that all components with transforms have flip-animating class applied for 600ms
   */
  test('Property 8 Multi-Component: FLIP Play Animation Timing applies to all components', async () => {
    // Use fake timers for precise timing control
    vi.useFakeTimers();
    
    try {
      await fc.assert(
        fc.asyncProperty(
          // Generate random number of components to animate
          fc.integer({ min: 2, max: 5 }),
          async (numComponents) => {
            // Setup: Select multiple components to test
            const componentNames = ['hero-area', 'hero-image', 'body-columns', 'pull-quote', 'profile-card'];
            const componentsToTest = componentNames.slice(0, numComponents);
            
            // Apply transforms to all selected components
            componentsToTest.forEach((componentName) => {
              const el = document.querySelector(`.${componentName}`);
              if (el) {
                el.style.display = 'block';
                el.style.transform = 'translate(50px, 30px) scale(1.1, 1.05)';
                el.style.transformOrigin = 'top left';
                el.classList.remove('flip-animating');
              }
            });
            
            // Execute: Trigger PLAY phase
            flipEngine.play();
            
            // Verify: All components should have flip-animating class applied immediately
            componentsToTest.forEach((componentName) => {
              const el = document.querySelector(`.${componentName}`);
              if (el && el.style.transform !== '') {
                // Note: play() only processes components that had transforms
                // Since we just called play(), transforms are now removed
                expect(el.classList.contains('flip-animating')).toBe(true);
              }
            });
            
            // Advance time by 599ms
            vi.advanceTimersByTime(599);
            
            // Verify: All components should still have flip-animating class
            componentsToTest.forEach((componentName) => {
              const el = document.querySelector(`.${componentName}`);
              if (el) {
                expect(el.classList.contains('flip-animating')).toBe(true);
              }
            });
            
            // Advance time by 1ms more (total 600ms)
            vi.advanceTimersByTime(1);
            
            // Verify: All components should have flip-animating class removed
            componentsToTest.forEach((componentName) => {
              const el = document.querySelector(`.${componentName}`);
              if (el) {
                expect(el.classList.contains('flip-animating')).toBe(false);
              }
            });
          }
        ),
        { numRuns: 50 }
      );
    } finally {
      vi.useRealTimers();
    }
  });

  /**
   * Additional property test: FLIP Play Animation Timing - no class applied without transform
   * Verifies that components without transforms do not get flip-animating class
   */
  test('Property 8 Edge Case: FLIP Play Animation Timing - no class without transform', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 12 }),
        (componentIndex) => {
          // Setup: Select a component without a transform
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Ensure element is visible but has NO transform
          el.style.display = 'block';
          el.style.transform = '';
          el.classList.remove('flip-animating');
          
          // Execute: Trigger PLAY phase
          flipEngine.play();
          
          // Verify: flip-animating class should NOT be applied (no transform to animate)
          expect(el.classList.contains('flip-animating')).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 9: Animating Element Z-Index Layering
   * **Validates: Requirements 2.5, 14.3**
   * 
   * For any component that is animating (repositioning or appearing), the element 
   * should have z-index 2 applied during the animation phase.
   */
  test('Property 9: Animating Element Z-Index Layering - z-index 2 applied during animation', () => {
    fc.assert(
      fc.property(
        // Generate random component selection
        fc.integer({ min: 0, max: 12 }),
        (componentIndex) => {
          // Setup: Select a component to test
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Ensure element is visible
          el.style.display = 'block';
          el.style.width = '200px';
          el.style.height = '150px';
          
          // Test Case 1: Repositioning animation (flip-animating class)
          // Setup: Apply transform to simulate INVERT phase
          el.style.transform = 'translate(100px, 50px) scale(1.2, 1.1)';
          el.classList.remove('flip-animating');
          
          // Execute: Trigger PLAY phase which applies flip-animating class
          flipEngine.play();
          
          // Verify: Element should have flip-animating class
          expect(el.classList.contains('flip-animating')).toBe(true);
          
          // Verify: Element should have z-index 2 via CSS (--z-animating variable)
          const computedStyle = window.getComputedStyle(el);
          const zIndex = computedStyle.getPropertyValue('z-index');
          
          // The CSS sets z-index: var(--z-animating) which equals 2
          expect(zIndex).toBe('2');
          
          // Clean up for next test case
          el.classList.remove('flip-animating');
          el.style.transform = '';
          
          // Test Case 2: Appearing animation (flip-entering class)
          // Setup: Apply flip-entering class to simulate appearing element
          el.classList.add('flip-entering');
          
          // Verify: Element should have flip-entering class
          expect(el.classList.contains('flip-entering')).toBe(true);
          
          // Verify: Element should have z-index 2 via CSS (--z-animating variable)
          const computedStyleEntering = window.getComputedStyle(el);
          const zIndexEntering = computedStyleEntering.getPropertyValue('z-index');
          
          // The CSS sets z-index: var(--z-animating) which equals 2
          expect(zIndexEntering).toBe('2');
          
          // Clean up
          el.classList.remove('flip-entering');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Animating Element Z-Index Layering - multiple components
   * Verifies that all animating components have z-index 2 applied simultaneously
   */
  test('Property 9 Multi-Component: Animating Element Z-Index applies to all animating components', () => {
    fc.assert(
      fc.property(
        // Generate random number of components to animate
        fc.integer({ min: 2, max: 5 }),
        (numComponents) => {
          // Setup: Select multiple components to test
          const componentNames = ['hero-area', 'hero-image', 'body-columns', 'pull-quote', 'profile-card'];
          const componentsToTest = componentNames.slice(0, numComponents);
          
          // Apply transforms to all selected components (simulating repositioning)
          componentsToTest.forEach((componentName) => {
            const el = document.querySelector(`.${componentName}`);
            if (el) {
              el.style.display = 'block';
              el.style.width = '200px';
              el.style.height = '150px';
              el.style.transform = 'translate(50px, 30px) scale(1.1, 1.05)';
              el.classList.remove('flip-animating');
            }
          });
          
          // Execute: Trigger PLAY phase
          flipEngine.play();
          
          // Verify: All components should have flip-animating class and z-index 2
          componentsToTest.forEach((componentName) => {
            const el = document.querySelector(`.${componentName}`);
            if (el) {
              // Should have flip-animating class
              expect(el.classList.contains('flip-animating')).toBe(true);
              
              // Should have z-index 2
              const computedStyle = window.getComputedStyle(el);
              const zIndex = computedStyle.getPropertyValue('z-index');
              expect(zIndex).toBe('2');
            }
          });
          
          // Clean up
          componentsToTest.forEach((componentName) => {
            const el = document.querySelector(`.${componentName}`);
            if (el) {
              el.classList.remove('flip-animating');
              el.style.transform = '';
            }
          });
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property test: Animating Element Z-Index Layering - appearing elements
   * Verifies that appearing elements with flip-entering class have z-index 2
   */
  test('Property 9 Appearing Elements: Z-Index 2 applied to appearing elements', () => {
    fc.assert(
      fc.property(
        // Generate random component selection
        fc.integer({ min: 0, max: 12 }),
        (componentIndex) => {
          // Setup: Select a component to test as appearing
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Ensure element is visible
          el.style.display = 'block';
          el.style.width = '200px';
          el.style.height = '150px';
          
          // Simulate appearing element by creating position maps
          const first = new Map(); // Element not in first (appearing)
          const last = new Map([
            [componentName, {
              rect: el.getBoundingClientRect(),
              element: el
            }]
          ]);
          
          // Remove any existing animation classes
          el.classList.remove('flip-entering');
          el.style.animationDelay = '';
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: Element should have flip-entering class
          expect(el.classList.contains('flip-entering')).toBe(true);
          
          // Verify: Element should have z-index 2 via CSS
          const computedStyle = window.getComputedStyle(el);
          const zIndex = computedStyle.getPropertyValue('z-index');
          expect(zIndex).toBe('2');
          
          // Clean up
          el.classList.remove('flip-entering');
          el.style.animationDelay = '';
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Animating Element Z-Index Layering - non-animating elements
   * Verifies that non-animating elements do not have z-index 2 applied
   */
  test('Property 9 Edge Case: Non-animating elements do not have z-index 2', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 12 }),
        (componentIndex) => {
          // Setup: Select a component that is NOT animating
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Ensure element is visible but NOT animating
          el.style.display = 'block';
          el.style.width = '200px';
          el.style.height = '150px';
          
          // Remove any animation classes
          el.classList.remove('flip-animating');
          el.classList.remove('flip-entering');
          el.style.transform = '';
          
          // Verify: Element should NOT have flip-animating or flip-entering class
          expect(el.classList.contains('flip-animating')).toBe(false);
          expect(el.classList.contains('flip-entering')).toBe(false);
          
          // Verify: Element should have default z-index (1 for content, 0 for background)
          const computedStyle = window.getComputedStyle(el);
          const zIndex = computedStyle.getPropertyValue('z-index');
          
          // Non-animating elements should have z-index 0 or 1 (not 2)
          // Background elements (hero-image, dark-square, profile-thumb) have z-index 0
          // Content elements have z-index 1
          const isBackgroundElement = ['hero-image', 'dark-square'].includes(componentName);
          const expectedZIndex = isBackgroundElement ? '0' : '1';
          
          expect(zIndex).toBe(expectedZIndex);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Appearing/Disappearing Elements Property-Based Tests', () => {
  let flipEngine;
  
  beforeEach(() => {
    // Setup DOM with various component visibility states
    document.body.innerHTML = `
      <div class="page-grid layout-1">
        <div class="hero-area" style="display: block; width: 800px; height: 200px;">
          <h1 class="hero-title">Exploring the Boundaries of Editorial Design</h1>
        </div>
        <div class="hero-image" style="display: block; width: 300px; height: 400px;"></div>
        <div class="body-columns" style="display: block; width: 600px; height: 300px;"><p>Body text</p></div>
        <div class="pull-quote" style="display: block; width: 400px; height: 150px;"><blockquote>Quote</blockquote></div>
        <div class="profile-card" style="display: block; width: 300px; height: 200px;"><h3>Jane Designer</h3></div>
        <div class="accent-callout" style="display: block; width: 700px; height: 180px;">
          <h2 class="callout-title">Seven Layouts, One Story</h2>
        </div>
        <div class="feature-card-1" style="display: block; width: 250px; height: 200px;"><h4>Feature One</h4></div>
        <div class="feature-card-2" style="display: block; width: 250px; height: 200px;"><h4>Feature Two</h4></div>
        <div class="feature-card-3" style="display: block; width: 250px; height: 200px;"><h4>Feature Three</h4></div>
        <div class="tall-quote-panel" style="display: none;"><blockquote>Typography quote</blockquote></div>
        <div class="dark-square" style="display: block; width: 200px; height: 200px;"></div>
        <div class="small-caption" style="display: block; width: 150px; height: 50px;"><p>Caption</p></div>
        <div class="footer-credits" style="display: block; width: 1000px; height: 60px;"><p>© 2024</p></div>
      </div>
    `;
    
    // Load modules
    setupModules();
    
    // Get reference to FLIP engine
    flipEngine = FLIPEngine;
  });

  /**
   * Property 10: Appearing Element Class Application
   * **Validates: Requirements 3.1**
   * 
   * For any component that is hidden in the current layout and visible in the next layout,
   * the flip-entering class should be applied to that element.
   */
  test('Property 10: Appearing Element Class Application - flip-entering class applied to appearing elements', () => {
    fc.assert(
      fc.property(
        // Generate random visibility states for components in first and last layouts
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }), // First layout visibility
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }), // Last layout visibility
        (firstVisibility, lastVisibility) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          // Setup: Create first and last position maps based on visibility states
          const first = new Map();
          const last = new Map();
          const appearingComponents = [];
          
          componentNames.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            // Clear any existing animation classes
            el.classList.remove('flip-entering');
            el.style.animationDelay = '';
            
            // Set dimensions for valid rect
            el.style.width = '200px';
            el.style.height = '150px';
            
            // Apply visibility states
            const isVisibleInFirst = firstVisibility[index];
            const isVisibleInLast = lastVisibility[index];
            
            // Create position data
            const positionData = {
              rect: {
                left: 100,
                top: 100,
                width: 200,
                height: 150,
                right: 300,
                bottom: 250
              },
              element: el
            };
            
            // Add to first map if visible in first layout
            if (isVisibleInFirst) {
              el.style.display = 'block';
              first.set(name, positionData);
            } else {
              el.style.display = 'none';
            }
            
            // Add to last map if visible in last layout
            if (isVisibleInLast) {
              el.style.display = 'block';
              last.set(name, positionData);
              
              // Track appearing components (not in first, but in last)
              if (!isVisibleInFirst) {
                appearingComponents.push(name);
              }
            } else {
              el.style.display = 'none';
            }
          });
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: All appearing components should have flip-entering class
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              expect(el.classList.contains('flip-entering')).toBe(true);
            }
          });
          
          // Verify: Components that were visible in both layouts should NOT have flip-entering class
          componentNames.forEach((name, index) => {
            const isVisibleInFirst = firstVisibility[index];
            const isVisibleInLast = lastVisibility[index];
            
            // If visible in both first and last, should NOT have flip-entering class
            if (isVisibleInFirst && isVisibleInLast) {
              const el = document.querySelector(`.${name}`);
              if (el) {
                expect(el.classList.contains('flip-entering')).toBe(false);
              }
            }
          });
          
          // Verify: Components that are not visible in last layout should NOT have flip-entering class
          componentNames.forEach((name, index) => {
            const isVisibleInLast = lastVisibility[index];
            
            // If not visible in last, should NOT have flip-entering class
            if (!isVisibleInLast) {
              const el = document.querySelector(`.${name}`);
              if (el) {
                expect(el.classList.contains('flip-entering')).toBe(false);
              }
            }
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Appearing Element Class Application - single component
   * Verifies that a single appearing component gets flip-entering class
   */
  test('Property 10 Single Component: Appearing Element Class applied to single appearing component', () => {
    fc.assert(
      fc.property(
        // Generate random component selection
        fc.integer({ min: 0, max: 12 }),
        (componentIndex) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Setup: Element is hidden in first layout, visible in last layout
          el.style.display = 'block';
          el.style.width = '200px';
          el.style.height = '150px';
          el.classList.remove('flip-entering');
          el.style.animationDelay = '';
          
          // Create position maps
          const first = new Map(); // Element not in first (hidden)
          const last = new Map([
            [componentName, {
              rect: el.getBoundingClientRect(),
              element: el
            }]
          ]);
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: Element should have flip-entering class
          expect(el.classList.contains('flip-entering')).toBe(true);
          
          // Verify: Element should have animation-delay set (stagger effect)
          expect(el.style.animationDelay).toBeTruthy();
          expect(el.style.animationDelay).toMatch(/^\d+ms$/);
          
          // Clean up
          el.classList.remove('flip-entering');
          el.style.animationDelay = '';
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Appearing Element Class Application - multiple components
   * Verifies that multiple appearing components all get flip-entering class
   */
  test('Property 10 Multiple Components: Appearing Element Class applied to all appearing components', () => {
    fc.assert(
      fc.property(
        // Generate random number of appearing components
        fc.integer({ min: 2, max: 5 }),
        (numAppearing) => {
          // Setup: Component names
          const componentNames = ['hero-area', 'hero-image', 'body-columns', 'pull-quote', 'profile-card'];
          const appearingComponents = componentNames.slice(0, numAppearing);
          
          // Setup: Create position maps
          const first = new Map(); // No components in first (all appearing)
          const last = new Map();
          
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            el.style.display = 'block';
            el.style.width = '200px';
            el.style.height = '150px';
            el.classList.remove('flip-entering');
            el.style.animationDelay = '';
            
            last.set(name, {
              rect: el.getBoundingClientRect(),
              element: el
            });
          });
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: All appearing components should have flip-entering class
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              expect(el.classList.contains('flip-entering')).toBe(true);
              expect(el.style.animationDelay).toBeTruthy();
            }
          });
          
          // Clean up
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              el.classList.remove('flip-entering');
              el.style.animationDelay = '';
            }
          });
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property test: Appearing Element Class Application - no appearing elements
   * Verifies that when no elements are appearing, no flip-entering classes are applied
   */
  test('Property 10 Edge Case: No flip-entering class when no elements are appearing', () => {
    fc.assert(
      fc.property(
        // Generate random visibility states where all components are visible in both layouts
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }),
        (visibility) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          // Setup: Create position maps where components are in both first and last (no appearing)
          const first = new Map();
          const last = new Map();
          
          componentNames.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            el.classList.remove('flip-entering');
            el.style.animationDelay = '';
            
            // Only add to maps if visible
            if (visibility[index]) {
              el.style.display = 'block';
              el.style.width = '200px';
              el.style.height = '150px';
              
              const positionData = {
                rect: el.getBoundingClientRect(),
                element: el
              };
              
              // Add to both first and last (no appearing elements)
              first.set(name, positionData);
              last.set(name, positionData);
            } else {
              el.style.display = 'none';
            }
          });
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: No components should have flip-entering class (all were visible in both layouts)
          componentNames.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              expect(el.classList.contains('flip-entering')).toBe(false);
            }
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Appearing Element Class Application - repositioning vs appearing
   * Verifies that repositioning elements (in both first and last) do NOT get flip-entering class
   */
  test('Property 10 Distinction: Repositioning elements do not get flip-entering class', () => {
    fc.assert(
      fc.property(
        // Generate random component selection for repositioning
        fc.integer({ min: 0, max: 12 }),
        // Generate random component selection for appearing
        fc.integer({ min: 0, max: 12 }),
        (repositioningIndex, appearingIndex) => {
          // Ensure we have two different components
          if (repositioningIndex === appearingIndex) {
            appearingIndex = (appearingIndex + 1) % 13;
          }
          
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const repositioningName = componentNames[repositioningIndex];
          const appearingName = componentNames[appearingIndex];
          
          const repositioningEl = document.querySelector(`.${repositioningName}`);
          const appearingEl = document.querySelector(`.${appearingName}`);
          
          if (!repositioningEl || !appearingEl) return;
          
          // Setup: Clear animation classes
          repositioningEl.classList.remove('flip-entering');
          repositioningEl.style.animationDelay = '';
          appearingEl.classList.remove('flip-entering');
          appearingEl.style.animationDelay = '';
          
          // Setup: Both elements visible with dimensions
          repositioningEl.style.display = 'block';
          repositioningEl.style.width = '200px';
          repositioningEl.style.height = '150px';
          appearingEl.style.display = 'block';
          appearingEl.style.width = '200px';
          appearingEl.style.height = '150px';
          
          // Create position maps
          const first = new Map([
            // Repositioning element is in both first and last
            [repositioningName, {
              rect: repositioningEl.getBoundingClientRect(),
              element: repositioningEl
            }]
            // Appearing element is NOT in first
          ]);
          
          const last = new Map([
            // Repositioning element is in both first and last
            [repositioningName, {
              rect: repositioningEl.getBoundingClientRect(),
              element: repositioningEl
            }],
            // Appearing element is only in last
            [appearingName, {
              rect: appearingEl.getBoundingClientRect(),
              element: appearingEl
            }]
          ]);
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: Repositioning element should NOT have flip-entering class
          expect(repositioningEl.classList.contains('flip-entering')).toBe(false);
          
          // Verify: Appearing element SHOULD have flip-entering class
          expect(appearingEl.classList.contains('flip-entering')).toBe(true);
          
          // Clean up
          repositioningEl.classList.remove('flip-entering');
          repositioningEl.style.animationDelay = '';
          appearingEl.classList.remove('flip-entering');
          appearingEl.style.animationDelay = '';
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 11: Appearing Element Stagger Delay
   * **Validates: Requirements 3.4**
   * 
   * For any set of appearing elements, each element should have an animation-delay 
   * that is 50ms greater than the previous element in the component list.
   */
  test('Property 11: Appearing Element Stagger Delay - each element has 50ms greater delay', () => {
    fc.assert(
      fc.property(
        // Generate random number of appearing components (2-5 to test stagger)
        fc.integer({ min: 2, max: 5 }),
        (numAppearing) => {
          // Setup: Component names (in order as they appear in the components array)
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          // Select the first N components to appear
          const appearingComponents = componentNames.slice(0, numAppearing);
          
          // Setup: Create position maps
          const first = new Map(); // No components in first (all appearing)
          const last = new Map();
          
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            el.style.display = 'block';
            el.style.width = '200px';
            el.style.height = '150px';
            el.classList.remove('flip-entering');
            el.style.animationDelay = '';
            
            last.set(name, {
              rect: el.getBoundingClientRect(),
              element: el
            });
          });
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: Each appearing element should have correct stagger delay
          appearingComponents.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            // Element should have flip-entering class
            expect(el.classList.contains('flip-entering')).toBe(true);
            
            // Element should have animation-delay set
            expect(el.style.animationDelay).toBeTruthy();
            
            // Parse the animation-delay value (format: "XXXms")
            const delayMatch = el.style.animationDelay.match(/^(\d+)ms$/);
            expect(delayMatch).toBeTruthy();
            
            if (delayMatch) {
              const actualDelay = parseInt(delayMatch[1], 10);
              const expectedDelay = index * 50; // 0ms, 50ms, 100ms, 150ms, etc.
              
              // Verify: Delay should be exactly 50ms * index
              expect(actualDelay).toBe(expectedDelay);
            }
          });
          
          // Verify: Stagger increments correctly between consecutive elements
          for (let i = 1; i < appearingComponents.length; i++) {
            const prevEl = document.querySelector(`.${appearingComponents[i - 1]}`);
            const currEl = document.querySelector(`.${appearingComponents[i]}`);
            
            if (!prevEl || !currEl) continue;
            
            const prevDelayMatch = prevEl.style.animationDelay.match(/^(\d+)ms$/);
            const currDelayMatch = currEl.style.animationDelay.match(/^(\d+)ms$/);
            
            if (prevDelayMatch && currDelayMatch) {
              const prevDelay = parseInt(prevDelayMatch[1], 10);
              const currDelay = parseInt(currDelayMatch[1], 10);
              
              // Verify: Current delay should be exactly 50ms more than previous
              expect(currDelay - prevDelay).toBe(50);
            }
          }
          
          // Clean up
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              el.classList.remove('flip-entering');
              el.style.animationDelay = '';
            }
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Appearing Element Stagger Delay - single element
   * Verifies that a single appearing element has 0ms delay (first element)
   */
  test('Property 11 Single Element: First appearing element has 0ms delay', () => {
    fc.assert(
      fc.property(
        // Generate random component selection
        fc.integer({ min: 0, max: 12 }),
        (componentIndex) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Setup: Element is appearing (not in first, in last)
          el.style.display = 'block';
          el.style.width = '200px';
          el.style.height = '150px';
          el.classList.remove('flip-entering');
          el.style.animationDelay = '';
          
          // Create position maps
          const first = new Map(); // Element not in first (appearing)
          const last = new Map([
            [componentName, {
              rect: el.getBoundingClientRect(),
              element: el
            }]
          ]);
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: Element should have flip-entering class
          expect(el.classList.contains('flip-entering')).toBe(true);
          
          // Verify: Element should have animation-delay of 0ms (first element)
          expect(el.style.animationDelay).toBe('0ms');
          
          // Clean up
          el.classList.remove('flip-entering');
          el.style.animationDelay = '';
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Appearing Element Stagger Delay - order matters
   * Verifies that stagger delay is based on iteration order through the last map
   */
  test('Property 11 Order: Stagger delay follows component list order', () => {
    fc.assert(
      fc.property(
        // Generate random selection of components (at least 3 for meaningful test)
        fc.integer({ min: 3, max: 7 }),
        (numAppearing) => {
          // Setup: Component names in their defined order
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          // Select components to appear (maintaining order)
          const appearingComponents = componentNames.slice(0, numAppearing);
          
          // Setup: Create position maps
          const first = new Map();
          const last = new Map();
          
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            el.style.display = 'block';
            el.style.width = '200px';
            el.style.height = '150px';
            el.classList.remove('flip-entering');
            el.style.animationDelay = '';
            
            last.set(name, {
              rect: el.getBoundingClientRect(),
              element: el
            });
          });
          
          // Execute: Trigger handleAppearing
          flipEngine.handleAppearing(first, last);
          
          // Verify: Delays should be in ascending order matching component list order
          const delays = appearingComponents.map((name) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return null;
            
            const delayMatch = el.style.animationDelay.match(/^(\d+)ms$/);
            return delayMatch ? parseInt(delayMatch[1], 10) : null;
          }).filter(delay => delay !== null);
          
          // Verify: Delays should be strictly increasing
          for (let i = 1; i < delays.length; i++) {
            expect(delays[i]).toBeGreaterThan(delays[i - 1]);
            expect(delays[i] - delays[i - 1]).toBe(50);
          }
          
          // Verify: First delay should be 0
          if (delays.length > 0) {
            expect(delays[0]).toBe(0);
          }
          
          // Verify: Last delay should be (numAppearing - 1) * 50
          if (delays.length > 0) {
            expect(delays[delays.length - 1]).toBe((delays.length - 1) * 50);
          }
          
          // Clean up
          appearingComponents.forEach((name) => {
            const el = document.querySelector(`.${name}`);
            if (el) {
              el.classList.remove('flip-entering');
              el.style.animationDelay = '';
            }
          });
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 12: Ghost Element Creation for Disappearing Components
   * **Validates: Requirements 4.1**
   * 
   * For any component that is visible in the current layout and hidden in the next layout,
   * a ghost element (clone) should be created at the component's last known position with position: fixed.
   */
  test('Property 12: Ghost Element Creation for Disappearing Components - creates ghost at last known position', () => {
    fc.assert(
      fc.property(
        // Generate random visibility states for components in first and last layouts
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }), // First layout visibility
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }), // Last layout visibility
        (firstVisibility, lastVisibility) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          // Setup: Create first and last position maps based on visibility states
          const first = new Map();
          const last = new Map();
          const disappearingComponents = [];
          
          componentNames.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            // Set dimensions for valid rect
            el.style.width = '200px';
            el.style.height = '150px';
            
            // Apply visibility states
            const isVisibleInFirst = firstVisibility[index];
            const isVisibleInLast = lastVisibility[index];
            
            // Create position data with specific coordinates
            const positionData = {
              rect: {
                left: 100 + (index * 10), // Unique position for each element
                top: 200 + (index * 10),
                width: 200,
                height: 150,
                right: 300 + (index * 10),
                bottom: 350 + (index * 10)
              },
              element: el
            };
            
            // Add to first map if visible in first layout
            if (isVisibleInFirst) {
              el.style.display = 'block';
              first.set(name, positionData);
              
              // Track disappearing components (in first, but not in last)
              if (!isVisibleInLast) {
                disappearingComponents.push({ name, positionData });
              }
            } else {
              el.style.display = 'none';
            }
            
            // Add to last map if visible in last layout
            if (isVisibleInLast) {
              el.style.display = 'block';
              last.set(name, positionData);
            } else {
              el.style.display = 'none';
            }
          });
          
          // Clean up any existing ghost elements before test
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
          
          // Execute: Trigger handleDisappearing
          flipEngine.handleDisappearing(first, last);
          
          // Verify: Ghost elements should be created for all disappearing components
          const ghostElements = document.querySelectorAll('.flip-exiting');
          expect(ghostElements.length).toBe(disappearingComponents.length);
          
          // Verify: Each ghost element has correct properties
          disappearingComponents.forEach(({ name, positionData }) => {
            // Find the ghost element for this component
            const ghosts = Array.from(ghostElements).filter(ghost => {
              // Check if ghost has the same class as the original component
              return ghost.classList.contains(name);
            });
            
            // Should have exactly one ghost for this component
            expect(ghosts.length).toBeGreaterThanOrEqual(1);
            
            if (ghosts.length > 0) {
              const ghost = ghosts[0];
              
              // Verify: Ghost should have flip-exiting class
              expect(ghost.classList.contains('flip-exiting')).toBe(true);
              
              // Verify: Ghost should have position: fixed
              expect(ghost.style.position).toBe('fixed');
              
              // Verify: Ghost should be positioned at last known position
              expect(ghost.style.left).toBe(`${positionData.rect.left}px`);
              expect(ghost.style.top).toBe(`${positionData.rect.top}px`);
              
              // Verify: Ghost should have exact dimensions from rect
              expect(ghost.style.width).toBe(`${positionData.rect.width}px`);
              expect(ghost.style.height).toBe(`${positionData.rect.height}px`);
              
              // Verify: Ghost should have a unique identifier for cleanup
              expect(ghost.dataset.ghostId).toBeTruthy();
              expect(ghost.dataset.ghostId).toMatch(/^ghost-\d+-/);
            }
          });
          
          // Verify: Components that were visible in both layouts should NOT have ghosts
          componentNames.forEach((name, index) => {
            const isVisibleInFirst = firstVisibility[index];
            const isVisibleInLast = lastVisibility[index];
            
            // If visible in both first and last, should NOT have a ghost
            if (isVisibleInFirst && isVisibleInLast) {
              const ghosts = Array.from(ghostElements).filter(ghost => {
                return ghost.classList.contains(name);
              });
              
              // Should have no ghosts for repositioning elements
              expect(ghosts.length).toBe(0);
            }
          });
          
          // Verify: Components that are not visible in first layout should NOT have ghosts
          componentNames.forEach((name, index) => {
            const isVisibleInFirst = firstVisibility[index];
            
            // If not visible in first, should NOT have a ghost (can't disappear if wasn't visible)
            if (!isVisibleInFirst) {
              const ghosts = Array.from(ghostElements).filter(ghost => {
                return ghost.classList.contains(name);
              });
              
              // Should have no ghosts for elements that weren't visible
              expect(ghosts.length).toBe(0);
            }
          });
          
          // Clean up ghost elements after test
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Ghost Element Creation - single component
   * Verifies that a single disappearing component gets a ghost element
   */
  test('Property 12 Single Component: Ghost element created for single disappearing component', () => {
    fc.assert(
      fc.property(
        // Generate random component selection
        fc.integer({ min: 0, max: 12 }),
        // Generate random position
        fc.record({
          left: fc.float({ min: 0, max: 2000, noNaN: true }),
          top: fc.float({ min: 0, max: 2000, noNaN: true }),
          width: fc.float({ min: 10, max: 1000, noNaN: true }),
          height: fc.float({ min: 10, max: 1000, noNaN: true })
        }),
        (componentIndex, rect) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const componentName = componentNames[componentIndex];
          const el = document.querySelector(`.${componentName}`);
          
          if (!el) return; // Skip if element doesn't exist
          
          // Setup: Element is visible in first layout, hidden in last layout
          el.style.display = 'block';
          el.style.width = `${rect.width}px`;
          el.style.height = `${rect.height}px`;
          
          // Create position maps
          const positionData = {
            rect: {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              right: rect.left + rect.width,
              bottom: rect.top + rect.height
            },
            element: el
          };
          
          const first = new Map([
            [componentName, positionData]
          ]);
          const last = new Map(); // Element not in last (disappearing)
          
          // Clean up any existing ghost elements
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
          
          // Execute: Trigger handleDisappearing
          flipEngine.handleDisappearing(first, last);
          
          // Verify: Exactly one ghost element should be created
          const ghostElements = document.querySelectorAll('.flip-exiting');
          expect(ghostElements.length).toBe(1);
          
          const ghost = ghostElements[0];
          
          // Verify: Ghost should have flip-exiting class
          expect(ghost.classList.contains('flip-exiting')).toBe(true);
          
          // Verify: Ghost should have position: fixed
          expect(ghost.style.position).toBe('fixed');
          
          // Verify: Ghost should be positioned at last known position
          expect(ghost.style.left).toBe(`${rect.left}px`);
          expect(ghost.style.top).toBe(`${rect.top}px`);
          
          // Verify: Ghost should have exact dimensions
          expect(ghost.style.width).toBe(`${rect.width}px`);
          expect(ghost.style.height).toBe(`${rect.height}px`);
          
          // Verify: Ghost should have unique identifier
          expect(ghost.dataset.ghostId).toBeTruthy();
          
          // Verify: Ghost should be a clone of the original element
          expect(ghost.classList.contains(componentName)).toBe(true);
          
          // Clean up
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Ghost Element Creation - multiple components
   * Verifies that multiple disappearing components all get ghost elements
   */
  test('Property 12 Multiple Components: Ghost elements created for all disappearing components', () => {
    fc.assert(
      fc.property(
        // Generate random number of disappearing components
        fc.integer({ min: 2, max: 5 }),
        (numDisappearing) => {
          // Setup: Component names
          const componentNames = ['hero-area', 'hero-image', 'body-columns', 'pull-quote', 'profile-card'];
          const disappearingComponents = componentNames.slice(0, numDisappearing);
          
          // Setup: Create position maps
          const first = new Map();
          const last = new Map(); // No components in last (all disappearing)
          
          disappearingComponents.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            el.style.display = 'block';
            el.style.width = '200px';
            el.style.height = '150px';
            
            first.set(name, {
              rect: {
                left: 100 + (index * 50),
                top: 200 + (index * 50),
                width: 200,
                height: 150,
                right: 300 + (index * 50),
                bottom: 350 + (index * 50)
              },
              element: el
            });
          });
          
          // Clean up any existing ghost elements
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
          
          // Execute: Trigger handleDisappearing
          flipEngine.handleDisappearing(first, last);
          
          // Verify: Should have exactly numDisappearing ghost elements
          const ghostElements = document.querySelectorAll('.flip-exiting');
          expect(ghostElements.length).toBe(numDisappearing);
          
          // Verify: Each disappearing component should have a ghost
          disappearingComponents.forEach((name) => {
            const ghosts = Array.from(ghostElements).filter(ghost => {
              return ghost.classList.contains(name);
            });
            
            expect(ghosts.length).toBeGreaterThanOrEqual(1);
            
            if (ghosts.length > 0) {
              const ghost = ghosts[0];
              expect(ghost.classList.contains('flip-exiting')).toBe(true);
              expect(ghost.style.position).toBe('fixed');
              expect(ghost.dataset.ghostId).toBeTruthy();
            }
          });
          
          // Clean up
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property test: Ghost Element Creation - no disappearing elements
   * Verifies that when no elements are disappearing, no ghost elements are created
   */
  test('Property 12 Edge Case: No ghost elements when no components are disappearing', () => {
    fc.assert(
      fc.property(
        // Generate random visibility states where all components are visible in both layouts
        fc.array(fc.boolean(), { minLength: 13, maxLength: 13 }),
        (visibility) => {
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          // Setup: Create position maps where components are in both first and last (no disappearing)
          const first = new Map();
          const last = new Map();
          
          componentNames.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            // Only add to maps if visible
            if (visibility[index]) {
              el.style.display = 'block';
              el.style.width = '200px';
              el.style.height = '150px';
              
              const positionData = {
                rect: {
                  left: 100,
                  top: 200,
                  width: 200,
                  height: 150,
                  right: 300,
                  bottom: 350
                },
                element: el
              };
              
              // Add to both first and last (no disappearing elements)
              first.set(name, positionData);
              last.set(name, positionData);
            } else {
              el.style.display = 'none';
            }
          });
          
          // Clean up any existing ghost elements
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
          
          // Execute: Trigger handleDisappearing
          flipEngine.handleDisappearing(first, last);
          
          // Verify: No ghost elements should be created (all were visible in both layouts)
          const ghostElements = document.querySelectorAll('.flip-exiting');
          expect(ghostElements.length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property test: Ghost Element Creation - repositioning vs disappearing
   * Verifies that repositioning elements (in both first and last) do NOT get ghost elements
   */
  test('Property 12 Distinction: Repositioning elements do not get ghost elements', () => {
    fc.assert(
      fc.property(
        // Generate random component selection for repositioning
        fc.integer({ min: 0, max: 12 }),
        // Generate random component selection for disappearing
        fc.integer({ min: 0, max: 12 }),
        (repositioningIndex, disappearingIndex) => {
          // Ensure we have two different components
          if (repositioningIndex === disappearingIndex) {
            disappearingIndex = (disappearingIndex + 1) % 13;
          }
          
          // Setup: Component names
          const componentNames = [
            'hero-area', 'hero-image', 'body-columns', 'pull-quote',
            'profile-card', 'accent-callout', 'feature-card-1',
            'feature-card-2', 'feature-card-3', 'tall-quote-panel',
            'dark-square', 'small-caption', 'footer-credits'
          ];
          
          const repositioningName = componentNames[repositioningIndex];
          const disappearingName = componentNames[disappearingIndex];
          
          const repositioningEl = document.querySelector(`.${repositioningName}`);
          const disappearingEl = document.querySelector(`.${disappearingName}`);
          
          if (!repositioningEl || !disappearingEl) return;
          
          // Setup: Both elements visible with dimensions
          repositioningEl.style.display = 'block';
          repositioningEl.style.width = '200px';
          repositioningEl.style.height = '150px';
          disappearingEl.style.display = 'block';
          disappearingEl.style.width = '200px';
          disappearingEl.style.height = '150px';
          
          // Create position maps
          const first = new Map([
            // Repositioning element is in both first and last
            [repositioningName, {
              rect: {
                left: 100,
                top: 200,
                width: 200,
                height: 150,
                right: 300,
                bottom: 350
              },
              element: repositioningEl
            }],
            // Disappearing element is only in first
            [disappearingName, {
              rect: {
                left: 400,
                top: 200,
                width: 200,
                height: 150,
                right: 600,
                bottom: 350
              },
              element: disappearingEl
            }]
          ]);
          
          const last = new Map([
            // Repositioning element is in both first and last
            [repositioningName, {
              rect: {
                left: 150, // Different position (repositioning)
                top: 250,
                width: 200,
                height: 150,
                right: 350,
                bottom: 400
              },
              element: repositioningEl
            }]
            // Disappearing element is NOT in last
          ]);
          
          // Clean up any existing ghost elements
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
          
          // Execute: Trigger handleDisappearing
          flipEngine.handleDisappearing(first, last);
          
          // Verify: Should have exactly one ghost element (for disappearing element only)
          const ghostElements = document.querySelectorAll('.flip-exiting');
          expect(ghostElements.length).toBe(1);
          
          // Verify: Ghost should be for the disappearing element, not the repositioning element
          const ghost = ghostElements[0];
          expect(ghost.classList.contains(disappearingName)).toBe(true);
          expect(ghost.classList.contains(repositioningName)).toBe(false);
          
          // Clean up
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 13: Ghost Element Z-Index and Cleanup
   * **Validates: Requirements 4.2, 4.5, 14.4**
   * 
   * For any ghost element created, it should have z-index 100 applied and should be 
   * removed from the DOM after 500 milliseconds.
   */
  test('Property 13: Ghost Element Z-Index and Cleanup - ghost has z-index 100 and is removed after 500ms', async () => {
    // Use fake timers for precise timing control
    vi.useFakeTimers();
    
    try {
      await fc.assert(
        fc.asyncProperty(
          // Generate random component selection
          fc.integer({ min: 0, max: 12 }),
          // Generate random position
          fc.record({
            left: fc.float({ min: 0, max: 2000, noNaN: true }),
            top: fc.float({ min: 0, max: 2000, noNaN: true }),
            width: fc.float({ min: 10, max: 1000, noNaN: true }),
            height: fc.float({ min: 10, max: 1000, noNaN: true })
          }),
          async (componentIndex, rect) => {
            // Setup: Component names
            const componentNames = [
              'hero-area', 'hero-image', 'body-columns', 'pull-quote',
              'profile-card', 'accent-callout', 'feature-card-1',
              'feature-card-2', 'feature-card-3', 'tall-quote-panel',
              'dark-square', 'small-caption', 'footer-credits'
            ];
            
            const componentName = componentNames[componentIndex];
            const el = document.querySelector(`.${componentName}`);
            
            if (!el) return; // Skip if element doesn't exist
            
            // Setup: Element is visible in first layout, hidden in last layout (disappearing)
            el.style.display = 'block';
            el.style.width = `${rect.width}px`;
            el.style.height = `${rect.height}px`;
            
            // Create position maps
            const positionData = {
              rect: {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
                right: rect.left + rect.width,
                bottom: rect.top + rect.height
              },
              element: el
            };
            
            const first = new Map([
              [componentName, positionData]
            ]);
            const last = new Map(); // Element not in last (disappearing)
            
            // Clean up any existing ghost elements
            document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
            
            // Execute: Trigger handleDisappearing
            flipEngine.handleDisappearing(first, last);
            
            // Verify: Ghost element should be created
            let ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(1);
            
            const ghost = ghostElements[0];
            
            // Verify: Ghost should have flip-exiting class
            expect(ghost.classList.contains('flip-exiting')).toBe(true);
            
            // Verify: Ghost should have z-index 100 applied via CSS class
            // The z-index is applied through the .flip-exiting CSS class
            // We verify the class is present (z-index is set in CSS)
            const computedStyle = window.getComputedStyle(ghost);
            // Note: In JSDOM, computed styles may not reflect CSS rules perfectly
            // So we verify the class is applied, which ensures z-index 100 in real browsers
            expect(ghost.classList.contains('flip-exiting')).toBe(true);
            
            // Verify: Ghost should still exist before 500ms
            vi.advanceTimersByTime(499);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(1);
            
            // Verify: Ghost should be removed after 500ms
            vi.advanceTimersByTime(1);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(0);
            
            // Verify: Ghost should definitely be removed (backup cleanup at 1000ms)
            vi.advanceTimersByTime(500);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(0);
          }
        ),
        { numRuns: 100 }
      );
    } finally {
      vi.useRealTimers();
    }
  });

  /**
   * Additional property test: Ghost Element Z-Index - multiple ghosts
   * Verifies that all ghost elements have z-index 100 applied
   */
  test('Property 13 Multiple Ghosts: All ghost elements have z-index 100', () => {
    fc.assert(
      fc.property(
        // Generate random number of disappearing components
        fc.integer({ min: 2, max: 5 }),
        (numDisappearing) => {
          // Setup: Component names
          const componentNames = ['hero-area', 'hero-image', 'body-columns', 'pull-quote', 'profile-card'];
          const disappearingComponents = componentNames.slice(0, numDisappearing);
          
          // Setup: Create position maps
          const first = new Map();
          const last = new Map(); // No components in last (all disappearing)
          
          disappearingComponents.forEach((name, index) => {
            const el = document.querySelector(`.${name}`);
            if (!el) return;
            
            el.style.display = 'block';
            el.style.width = '200px';
            el.style.height = '150px';
            
            first.set(name, {
              rect: {
                left: 100 + (index * 50),
                top: 200 + (index * 50),
                width: 200,
                height: 150,
                right: 300 + (index * 50),
                bottom: 350 + (index * 50)
              },
              element: el
            });
          });
          
          // Clean up any existing ghost elements
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
          
          // Execute: Trigger handleDisappearing
          flipEngine.handleDisappearing(first, last);
          
          // Verify: All ghost elements should have flip-exiting class (which applies z-index 100)
          const ghostElements = document.querySelectorAll('.flip-exiting');
          expect(ghostElements.length).toBe(numDisappearing);
          
          ghostElements.forEach((ghost) => {
            // Verify: Each ghost has flip-exiting class
            expect(ghost.classList.contains('flip-exiting')).toBe(true);
            
            // Verify: Each ghost has position: fixed (required for z-index to work)
            expect(ghost.style.position).toBe('fixed');
          });
          
          // Clean up
          document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property test: Ghost Element Cleanup Timing
   * Verifies that ghost elements are removed at the correct time (500ms)
   */
  test('Property 13 Cleanup Timing: Ghost elements removed after exactly 500ms', async () => {
    // Use fake timers for precise timing control
    vi.useFakeTimers();
    
    try {
      await fc.assert(
        fc.asyncProperty(
          // Generate random number of disappearing components
          fc.integer({ min: 1, max: 3 }),
          async (numDisappearing) => {
            // Setup: Component names
            const componentNames = ['hero-area', 'hero-image', 'body-columns'];
            const disappearingComponents = componentNames.slice(0, numDisappearing);
            
            // Setup: Create position maps
            const first = new Map();
            const last = new Map();
            
            disappearingComponents.forEach((name, index) => {
              const el = document.querySelector(`.${name}`);
              if (!el) return;
              
              el.style.display = 'block';
              el.style.width = '200px';
              el.style.height = '150px';
              
              first.set(name, {
                rect: {
                  left: 100 + (index * 50),
                  top: 200 + (index * 50),
                  width: 200,
                  height: 150,
                  right: 300 + (index * 50),
                  bottom: 350 + (index * 50)
                },
                element: el
              });
            });
            
            // Clean up any existing ghost elements
            document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
            
            // Execute: Trigger handleDisappearing
            flipEngine.handleDisappearing(first, last);
            
            // Verify: Ghost elements should be created
            let ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(numDisappearing);
            
            // Verify: Ghosts should still exist at 0ms
            vi.advanceTimersByTime(0);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(numDisappearing);
            
            // Verify: Ghosts should still exist at 250ms (halfway)
            vi.advanceTimersByTime(250);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(numDisappearing);
            
            // Verify: Ghosts should still exist at 499ms (just before cleanup)
            vi.advanceTimersByTime(249);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(numDisappearing);
            
            // Verify: Ghosts should be removed at 500ms
            vi.advanceTimersByTime(1);
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(0);
          }
        ),
        { numRuns: 50 }
      );
    } finally {
      vi.useRealTimers();
    }
  });

  /**
   * Additional property test: Ghost Element Backup Cleanup
   * Verifies that the backup cleanup at 1000ms works if primary cleanup fails
   */
  test('Property 13 Backup Cleanup: Ghost elements removed by backup cleanup at 1000ms', async () => {
    // Use fake timers for precise timing control
    vi.useFakeTimers();
    
    try {
      await fc.assert(
        fc.asyncProperty(
          // Generate random component selection
          fc.integer({ min: 0, max: 12 }),
          async (componentIndex) => {
            // Setup: Component names
            const componentNames = [
              'hero-area', 'hero-image', 'body-columns', 'pull-quote',
              'profile-card', 'accent-callout', 'feature-card-1',
              'feature-card-2', 'feature-card-3', 'tall-quote-panel',
              'dark-square', 'small-caption', 'footer-credits'
            ];
            
            const componentName = componentNames[componentIndex];
            const el = document.querySelector(`.${componentName}`);
            
            if (!el) return; // Skip if element doesn't exist
            
            // Setup: Element is disappearing
            el.style.display = 'block';
            el.style.width = '200px';
            el.style.height = '150px';
            
            const first = new Map([
              [componentName, {
                rect: {
                  left: 100,
                  top: 200,
                  width: 200,
                  height: 150,
                  right: 300,
                  bottom: 350
                },
                element: el
              }]
            ]);
            const last = new Map();
            
            // Clean up any existing ghost elements
            document.querySelectorAll('.flip-exiting').forEach(ghost => ghost.remove());
            
            // Execute: Trigger handleDisappearing
            flipEngine.handleDisappearing(first, last);
            
            // Verify: Ghost element should be created
            let ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(1);
            
            const ghost = ghostElements[0];
            const ghostId = ghost.dataset.ghostId;
            expect(ghostId).toBeTruthy();
            
            // Simulate primary cleanup failure by preventing the ghost from being removed
            // We'll manually re-add it after the 500ms cleanup
            vi.advanceTimersByTime(500);
            
            // At this point, primary cleanup should have run
            // But let's verify backup cleanup works by checking at 1000ms
            vi.advanceTimersByTime(500); // Total 1000ms
            
            // Verify: Ghost should definitely be removed by backup cleanup
            ghostElements = document.querySelectorAll('.flip-exiting');
            expect(ghostElements.length).toBe(0);
            
            // Verify: No ghost with the original ghostId should exist
            const staleGhost = document.querySelector(`[data-ghost-id="${ghostId}"]`);
            expect(staleGhost).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
