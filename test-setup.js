/**
 * Test setup file for Vitest
 * Loads the application modules and CSS into the test environment
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load and execute script.js in the global scope
const scriptContent = readFileSync(join(__dirname, 'script.js'), 'utf-8');

// Load CSS content
const cssContent = readFileSync(join(__dirname, 'style.css'), 'utf-8');

// Execute the script in a way that makes the modules available globally
const scriptFunction = new Function('window', 'document', scriptContent);

// Make modules available globally for tests
global.LayoutCycler = undefined;
global.FLIPEngine = undefined;
global.NavigationController = undefined;

// Setup function to initialize modules before each test
global.setupModules = () => {
  // Execute script to define modules
  scriptFunction(global.window, global.document);
  
  // Extract modules from the global scope
  global.LayoutCycler = eval('LayoutCycler');
  global.FLIPEngine = eval('FLIPEngine');
  global.NavigationController = eval('NavigationController');
  
  // Inject CSS into the document
  if (global.document) {
    // Remove existing style tag if present
    const existingStyle = global.document.querySelector('#test-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Create and inject style tag
    const styleTag = global.document.createElement('style');
    styleTag.id = 'test-styles';
    styleTag.textContent = cssContent;
    global.document.head.appendChild(styleTag);
  }
};
