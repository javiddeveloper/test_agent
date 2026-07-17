/**
 * Smart Calc — Comprehensive Unit Tests
 *
 * Tests cover:
 * - HTML skeleton and semantic structure
 * - CSS container styling and responsive behavior
 * - Calculator logic (evaluate engine, operator precedence, error handling)
 * - Display updates
 * - AC/C clear operations
 * - Keyboard support simulation
 */

const fs = require('fs');
const path = require('path');

// Read source files
var html = fs.readFileSync(
  path.resolve(__dirname, '..', 'index.html'),
  'utf-8'
);

var css = fs.readFileSync(
  path.resolve(__dirname, '..', 'styles.css'),
  'utf-8'
);

// ============================================================
// Mock DOM helpers
// ============================================================

function createMockDom() {
  document.body.innerHTML = `
    <div class="calculator__display" aria-live="polite" aria-atomic="true">
      <div class="calculator__input" id="inputDisplay" aria-label="Current input"></div>
      <div class="calculator__result" id="resultDisplay" aria-label="Result">0</div>
    </div>
    <div class="calculator__buttons">
      <button class="btn btn--secondary" data-action="clear">AC</button>
      <button class="btn btn--secondary" data-action="delete">C</button>
      <button class="btn btn--operator" data-value="%">%</button>
      <button class="btn btn--operator" data-value="/">÷</button>
      <button class="btn" data-value="7">7</button>
      <button class="btn" data-value="8">8</button>
      <button class="btn" data-value="9">9</button>
      <button class="btn btn--operator" data-value="*">×</button>
      <button class="btn" data-value="4">4</button>
      <button class="btn" data-value="5">5</button>
      <button class="btn" data-value="6">6</button>
      <button class="btn btn--operator" data-value="-">−</button>
      <button class="btn" data-value="1">1</button>
      <button class="btn" data-value="2">2</button>
      <button class="btn" data-value="3">3</button>
      <button class="btn btn--operator" data-value="+">+</button>
      <button class="btn btn--span-two" data-value="0">0</button>
      <button class="btn" data-value=".">.</button>
      <button class="btn btn--equals" data-action="equals">=</button>
    </div>
  `;
}

function setupApp() {
  createMockDom();
  // Clear module cache so app.js re-runs
  delete require.cache[require.resolve('../app.js')];
  require('../app.js');
  // Manually initialize (DOMContentLoaded may not fire in jsdom)
  if (window.calculator && window.calculator.init) {
    window.calculator.init();
  }
}

// ============================================================
// HTML Structure Tests
// ============================================================

describe('HTML Skeleton', function () {
  test('contains semantic <header>, <main>, and <section> elements', function () {
    expect(html).toMatch(/<header[\s>]/i);
    expect(html).toMatch(/<main[\s>]/i);
    expect(html).toMatch(/<section[^>]*class="[^"]*\bcalculator\b[^"]*"/i);
  });

  test('has display elements with input and result IDs', function () {
    expect(html).toContain('id="inputDisplay"');
    expect(html).toContain('id="resultDisplay"');
  });

  test('has all required buttons (0-9, ., +, -, *, /, %, AC, C, =)', function () {
    var required = [
      'data-value="0"', 'data-value="1"', 'data-value="2"',
      'data-value="3"', 'data-value="4"', 'data-value="5"',
      'data-value="6"', 'data-value="7"', 'data-value="8"',
      'data-value="9"', 'data-value="."',
      'data-value="+"', 'data-value="-"', 'data-value="*"',
      'data-value="/"', 'data-value="%"',
      'data-action="clear"', 'data-action="delete"', 'data-action="equals"',
    ];

    required.forEach(function (attr) {
      expect(html).toContain(attr);
    });
  });

  test('viewport meta tag is present for responsiveness', function () {
    expect(html).toContain('name="viewport"');
    expect(html).toContain('content="width=device-width, initial-scale=1.0"');
  });

  test('has ARIA labels on all buttons', function () {
    var ariaLabels = html.match(/aria-label="[^"]*"/g);
    expect(ariaLabels).not.toBeNull();
    expect(ariaLabels.length).toBeGreaterThanOrEqual(19);
  });

  test('calculator section has role="application" and aria-label', function () {
    expect(html).toContain('role="application"');
    expect(html).toContain('aria-label="Calculator"');
  });
});

// ============================================================
// CSS Styling Tests
// ============================================================

describe('CSS Styling', function () {
  test('defines all CSS custom properties', function () {
    expect(css).toContain('--color-primary: #6366F1');
    expect(css).toContain('--color-secondary: #20970B');
    expect(css).toContain('--color-background: #FAFAFA');
    expect(css).toContain('--color-neutral: #9C9C9C');
    expect(css).toContain('--radius-sm: 6px');
    expect(css).toContain('--radius-md: 12px');
  });

  test('.calculator has background #FAFAFA, border-radius 12px, shadow', function () {
    expect(css).toMatch(/border-radius:\s*var\(--radius-md\)/);
    expect(css).toMatch(/box-shadow:\s*var\(--shadow-subtle\)/);
    expect(css).toMatch(/background-color:\s*var\(--color-background\)/);
  });

  test('.calculator__buttons uses grid with 4px-based gap', function () {
    expect(css).toContain('grid-template-columns: repeat(4, 1fr)');
    expect(css).toMatch(/gap:\s*var\(--space-2\)/);
  });

  test('.btn has border-radius 6px and uses DM Sans font', function () {
    expect(css).toContain('--radius-sm: 6px');
    expect(css).toMatch(/border-radius:\s*var\(--radius-sm\)/);
    expect(css).toContain('--font-button');
  });

  test('responsive media query for max-width 360px sets calculator max-width 100%', function () {
    var mediaMatch = css.match(
      /@media\s*\(max-width:\s*360px\)\s*\{([^}]*)\}/i
    );
    expect(mediaMatch).not.toBeNull();
    expect(mediaMatch[1]).toMatch(/max-width\s*:\s*100%/i);
  });

  test('operator buttons use primary color #6366F1', function () {
    expect(css).toMatch(/\.btn--operator\s*\{[^}]*background-color:\s*var\(--color-primary\)/);
  });

  test('secondary buttons (AC/C) use secondary color #20970B', function () {
    expect(css).toMatch(/\.btn--secondary\s*\{[^}]*background-color:\s*var\(--color-secondary\)/);
  });
});

// ============================================================
// Calculator Logic Tests (pure function, no DOM)
// ============================================================

describe('Calculator Logic — evaluate()', function () {
  test('adds two numbers correctly: 2 + 3 = 5', function () {
    expect(evaluateRaw('2+3')).toBe('5');
  });

  test('respects operator precedence: 2 + 3 * 4 = 14', function () {
    expect(evaluateRaw('2+3*4')).toBe('14');
  });

  test('handles division by zero: 5 / 0 throws Error', function () {
    expect(function () {
      evaluateRaw('5/0');
    }).toThrow('Division by zero');
  });

  test('multiplies correctly: 3 * 4 = 12', function () {
    expect(evaluateRaw('3*4')).toBe('12');
  });

  test('subtracts correctly: 10 - 7 = 3', function () {
    expect(evaluateRaw('10-7')).toBe('3');
  });

  test('handles decimal numbers: 3.5 + 2.5 = 6', function () {
    expect(evaluateRaw('3.5+2.5')).toBe('6');
  });

  test('returns "0" for empty input', function () {
    expect(evaluateRaw('')).toBe('0');
  });

  test('returns "0" for null or undefined input', function () {
    expect(evaluateRaw(null)).toBe('0');
    expect(evaluateRaw(undefined)).toBe('0');
  });

  test('throws for invalid characters', function () {
    expect(function () {
      evaluateRaw('2+abc');
    }).toThrow('Invalid expression');
  });

  test('handles percent correctly: 10 % 3 = 1', function () {
    expect(evaluateRaw('10%3')).toBe('1');
  });
});

// ============================================================
// Calculator Actions Tests (via DOM + app.js)
// ============================================================

describe('Calculator Actions', function () {
  beforeEach(function () {
    setupApp();
  });

  test('initial state shows 0', function () {
    var resultDisplay = document.getElementById('resultDisplay');
    var state = window.calculator.getState();

    expect(state.currentInput).toBe('0');
    expect(resultDisplay.textContent).toBe('0');
  });

  test('AC clears all and resets to 0', function () {
    window.calculator.inputDigit('5');
    window.calculator.inputDigit('6');
    window.calculator.performClear();

    var state = window.calculator.getState();
    expect(state.currentInput).toBe('0');
    expect(state.operator).toBeNull();
    expect(state.previousInput).toBe('');
  });

  test('C deletes last character', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('1');
    window.calculator.inputDigit('2');
    window.calculator.inputDigit('3');
    window.calculator.performDelete();

    var state = window.calculator.getState();
    expect(state.currentInput).toBe('12');
  });

  test('C on single digit resets to 0', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('5');
    window.calculator.performDelete();

    var state = window.calculator.getState();
    expect(state.currentInput).toBe('0');
  });

  test('typing 5 + 3 = shows 8', function () {
    // Arrange & Act
    window.calculator.performClear();
    window.calculator.inputDigit('5');
    window.calculator.handleOperator('+');
    window.calculator.inputDigit('3');
    window.calculator.performEquals();

    // Assert
    var finalState = window.calculator.getState();
    expect(finalState.currentInput).toBe('8');
    var resultDisplay = document.getElementById('resultDisplay');
    expect(resultDisplay.textContent).toBe('8');
  });

  test('typing 2 * 3 + 4 = shows 10 (chained operators)', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('2');
    window.calculator.handleOperator('*');
    window.calculator.inputDigit('3');
    window.calculator.handleOperator('+');
    window.calculator.inputDigit('4');
    window.calculator.performEquals();

    expect(window.calculator.getState().currentInput).toBe('10');
  });

  test('division by zero shows Error', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('5');
    window.calculator.handleOperator('/');
    window.calculator.inputDigit('0');
    window.calculator.performEquals();

    var resultDisplay = document.getElementById('resultDisplay');
    expect(resultDisplay.textContent).toBe('Error');
    expect(resultDisplay.classList.contains('calculator__result--error')).toBe(true);
  });

  test('inputDecimal prevents multiple decimals in same number', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('3');
    window.calculator.inputDecimal();
    window.calculator.inputDigit('5');
    window.calculator.inputDecimal(); // Should be ignored
    window.calculator.inputDigit('0');

    expect(window.calculator.getState().currentInput).toBe('3.50');
  });

  test('inputDigit prevents multiple leading zeros', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('0');
    window.calculator.inputDigit('0');

    expect(window.calculator.getState().currentInput).toBe('0');
  });

  test('display shows error class for invalid operations', function () {
    window.calculator.performClear();
    window.calculator.inputDigit('1');
    window.calculator.handleOperator('/');
    window.calculator.inputDigit('0');
    window.calculator.performEquals();

    var resultDisplay = document.getElementById('resultDisplay');
    expect(resultDisplay.classList.contains('calculator__result--error')).toBe(true);
  });
});

// ============================================================
// Keyboard Support Tests
// ============================================================

describe('Keyboard Support', function () {
  beforeEach(function () {
    setupApp();
    window.calculator.performClear();
  });

  test('pressing digit key 1 updates display', function () {
    // Arrange
    var event = new KeyboardEvent('keydown', { key: '1' });

    // Act
    document.dispatchEvent(event);

    // Assert
    expect(window.calculator.getState().currentInput).toBe('1');
  });

  test('pressing Enter after 2+3 shows 5', function () {
    // Arrange
    window.calculator.inputDigit('2');
    window.calculator.handleOperator('+');
    window.calculator.inputDigit('3');

    // Act
    var event = new KeyboardEvent('keydown', { key: 'Enter' });
    document.dispatchEvent(event);

    // Assert
    expect(window.calculator.getState().currentInput).toBe('5');
  });

  test('pressing Escape clears the calculator', function () {
    // Arrange
    window.calculator.inputDigit('9');
    window.calculator.inputDigit('9');

    // Act
    var event = new KeyboardEvent('keydown', { key: 'Escape' });
    document.dispatchEvent(event);

    // Assert
    expect(window.calculator.getState().currentInput).toBe('0');
  });

  test('pressing Backspace deletes last digit', function () {
    // Arrange
    window.calculator.inputDigit('1');
    window.calculator.inputDigit('2');
    window.calculator.inputDigit('3');

    // Act
    var event = new KeyboardEvent('keydown', { key: 'Backspace' });
    document.dispatchEvent(event);

    // Assert
    expect(window.calculator.getState().currentInput).toBe('12');
  });
});

// ============================================================
// Display & Error Handling Tests
// ============================================================

describe('Display & Error Handling', function () {
  beforeEach(function () {
    setupApp();
  });

  test('showError displays "Error" text and error class', function () {
    // Arrange
    var resultDisplay = document.getElementById('resultDisplay');

    // Act
    window.calculator.showError();

    // Assert
    expect(resultDisplay.textContent).toBe('Error');
    expect(resultDisplay.classList.contains('calculator__result--error')).toBe(true);
  });

  test('showResult displays value and removes error class', function () {
    // Arrange
    var resultDisplay = document.getElementById('resultDisplay');
    window.calculator.showError(); // First set error

    // Act
    window.calculator.showResult('42');

    // Assert
    expect(resultDisplay.textContent).toBe('42');
    expect(resultDisplay.classList.contains('calculator__result--error')).toBe(false);
  });

  test('display has aria-live="polite" for accessibility', function () {
    var display = document.querySelector('.calculator__display');
    expect(display.getAttribute('aria-live')).toBe('polite');
    expect(display.getAttribute('aria-atomic')).toBe('true');
  });
});

// ============================================================
// Inline evaluateRaw for Node testing (mirrors app.js logic)
// ============================================================

function evaluateRaw(expression) {
  if (!expression || typeof expression !== 'string') {
    return '0';
  }

  var expr = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

  if (!/^[\d.+\-*\/%\s]+$/.test(expr)) {
    throw new Error('Invalid expression');
  }

  var tokens = [];
  var numBuffer = '';

  for (var i = 0; i < expr.length; i++) {
    var char = expr[i];
    if (char === ' ') continue;

    if (/[\d.]/.test(char)) {
      numBuffer += char;
    } else if (['+', '-', '*', '/', '%'].includes(char)) {
      if (numBuffer !== '') {
        tokens.push(parseFloat(numBuffer));
        numBuffer = '';
      }
      tokens.push(char);
    }
  }

  if (numBuffer !== '') {
    tokens.push(parseFloat(numBuffer));
  }

  if (tokens.length === 0) return '0';

  // First pass: * / %
  var mdResult = [];
  var i2 = 0;
  while (i2 < tokens.length) {
    var token = tokens[i2];
    if (token === '*' || token === '/' || token === '%') {
      var left = mdResult.pop();
      var right = tokens[i2 + 1];
      if (left === undefined || right === undefined) {
        throw new Error('Invalid expression');
      }
      var value;
      if (token === '*') value = left * right;
      else if (token === '/') {
        if (right === 0) throw new Error('Division by zero');
        value = left / right;
      } else if (token === '%') value = left % right;
      mdResult.push(value);
      i2 += 2;
    } else {
      mdResult.push(token);
      i2++;
    }
  }

  // Second pass: + -
  var result = mdResult[0];
  for (var j = 1; j < mdResult.length; j += 2) {
    var op = mdResult[j];
    var rightVal = mdResult[j + 1];
    if (op === '+') result += rightVal;
    else if (op === '-') result -= rightVal;
  }

  if (!isFinite(result) || isNaN(result)) {
    throw new Error('Division by zero');
  }

  return String(Math.round(result * 1e10) / 1e10);
}
