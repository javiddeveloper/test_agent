/* ============================================================
   Smart Calc — Calculator Application
   ============================================================ */

(function () {
  'use strict';

  // ============================================================
  // State (mutable, reset on each init)
  // ============================================================

  var state;

  function createInitialState() {
    return {
      currentInput: '0',
      previousInput: '',
      operator: null,
      shouldResetInput: false,
      isResultShown: false,
    };
  }

  // ============================================================
  // DOM Helpers (lazy, always re-read to stay testable)
  // ============================================================

  function getInputDisplay() {
    return document.getElementById('inputDisplay');
  }

  function getResultDisplay() {
    return document.getElementById('resultDisplay');
  }

  function getButtons() {
    return document.querySelectorAll('.calculator__buttons .btn');
  }

  // ============================================================
  // Display Helpers
  // ============================================================

  function formatDisplayValue(value) {
    if (value === '' || value === null || value === undefined) {
      return '0';
    }
    return String(value);
  }

  function updateDisplay() {
    var inputEl = getInputDisplay();
    var resultEl = getResultDisplay();
    if (!inputEl || !resultEl) return;

    inputEl.textContent = state.currentInput || '';
    resultEl.textContent = formatDisplayValue(state.currentInput);
    resultEl.classList.remove('calculator__result--error');
  }

  function showResult(value) {
    var inputEl = getInputDisplay();
    var resultEl = getResultDisplay();
    if (!inputEl || !resultEl) return;

    inputEl.textContent = state.currentInput || '';
    resultEl.textContent = String(value);
    resultEl.classList.remove('calculator__result--error');
  }

  function showError() {
    var resultEl = getResultDisplay();
    if (!resultEl) return;

    resultEl.textContent = 'Error';
    resultEl.classList.add('calculator__result--error');
  }

  // ============================================================
  // Calculation Engine
  // ============================================================

  /**
   * Tokenizes a mathematical expression into numbers and operators.
   */
  function tokenize(expr) {
    var tokens = [];
    var numBuffer = '';

    for (var i = 0; i < expr.length; i++) {
      var char = expr[i];

      if (char === ' ') {
        continue;
      }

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

    return tokens;
  }

  /**
   * Evaluates multiplication, division, and percent operators first.
   */
  function evaluateMD(tokens) {
    var result = [];
    var i = 0;

    while (i < tokens.length) {
      var token = tokens[i];

      if (token === '*' || token === '/' || token === '%') {
        var left = result.pop();
        var right = tokens[i + 1];

        if (left === undefined || right === undefined) {
          throw new Error('Invalid expression');
        }

        var value;
        if (token === '*') {
          value = left * right;
        } else if (token === '/') {
          if (right === 0) {
            throw new Error('Division by zero');
          }
          value = left / right;
        } else if (token === '%') {
          value = left % right;
        }

        result.push(value);
        i += 2;
      } else {
        result.push(token);
        i++;
      }
    }

    return result;
  }

  /**
   * Evaluates addition and subtraction operators.
   */
  function evaluateAS(tokens) {
    var result = tokens[0];

    for (var i = 1; i < tokens.length; i += 2) {
      var operator = tokens[i];
      var right = tokens[i + 1];

      if (operator === '+') {
        result += right;
      } else if (operator === '-') {
        result -= right;
      }
    }

    return result;
  }

  /**
   * Evaluates a mathematical expression string with operator precedence.
   * Does NOT use eval(). Supports +, -, *, /, %.
   * Returns the result as a string.
   */
  function evaluate(expression) {
    if (!expression || typeof expression !== 'string') {
      return '0';
    }

    // Replace display symbols with actual operators
    var expr = expression
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-');

    // Only allow digits, decimal points, operators, and spaces
    if (!/^[\d.+\-*\/%\s]+$/.test(expr)) {
      throw new Error('Invalid expression');
    }

    // Parse into tokens (numbers, operators)
    var tokens = tokenize(expr);
    if (tokens.length === 0) {
      return '0';
    }

    // First pass: handle * / %
    var afterMD = evaluateMD(tokens);

    // Second pass: handle + -
    var result = evaluateAS(afterMD);

    // Handle overflow
    if (!isFinite(result) || isNaN(result)) {
      throw new Error('Division by zero');
    }

    // Prevent floating point noise
    var rounded = Math.round(result * 1e10) / 1e10;
    return String(rounded);
  }

  // ============================================================
  // Calculator Actions
  // ============================================================

  function inputDigit(digit) {
    if (state.shouldResetInput) {
      state.currentInput = '';
      state.shouldResetInput = false;
    }

    // Prevent multiple leading zeros
    if (digit === '0' && state.currentInput === '0') {
      return;
    }

    // Replace initial 0 with the digit (unless decimal)
    if (state.currentInput === '0' && digit !== '.') {
      state.currentInput = digit;
    } else {
      state.currentInput += digit;
    }

    updateDisplay();
  }

  function inputDecimal() {
    if (state.shouldResetInput) {
      state.currentInput = '0';
      state.shouldResetInput = false;
    }

    // Find the last number in the current expression to check for decimal
    var parts = state.currentInput.split(/[\+\-\*\/\%×÷]/);
    var lastPart = parts[parts.length - 1];

    if (lastPart.includes('.')) {
      return; // Already has a decimal in this number
    }

    state.currentInput += '.';
    updateDisplay();
  }

  function handleOperator(op) {
    var current = state.currentInput || '0';

    if (state.operator && !state.shouldResetInput) {
      // Chain calculation
      try {
        var calcResult = calculate(state.previousInput, current, state.operator);
        state.currentInput = calcResult;
        showResult(calcResult);
      } catch (err) {
        showError();
        state.currentInput = '';
        state.operator = null;
        state.previousInput = '';
        state.shouldResetInput = true;
        return;
      }
    }

    state.previousInput = state.currentInput;
    state.operator = op;
    state.shouldResetInput = true;
  }

  function calculate(a, b, op) {
    var numA = parseFloat(a);
    var numB = parseFloat(b);

    if (isNaN(numA) || isNaN(numB)) {
      return '0';
    }

    var result;
    switch (op) {
      case '+':
        result = numA + numB;
        break;
      case '-':
        result = numA - numB;
        break;
      case '*':
      case '×':
        result = numA * numB;
        break;
      case '/':
      case '÷':
        if (numB === 0) {
          throw new Error('Division by zero');
        }
        result = numA / numB;
        break;
      case '%':
        result = numA % numB;
        break;
      default:
        return b;
    }

    if (!isFinite(result) || isNaN(result)) {
      throw new Error('Math error');
    }

    // Round to avoid floating point noise
    return String(Math.round(result * 1e10) / 1e10);
  }

  function performEquals() {
    if (!state.operator) {
      return;
    }

    var current = state.currentInput || '0';

    try {
      var result = calculate(state.previousInput, current, state.operator);
      state.currentInput = result;
      state.operator = null;
      state.previousInput = '';
      state.shouldResetInput = true;
      state.isResultShown = true;
      showResult(result);
    } catch (err) {
      showError();
      state.currentInput = '';
      state.operator = null;
      state.previousInput = '';
      state.shouldResetInput = true;
    }
  }

  function performClear() {
    state = createInitialState();
    updateDisplay();
  }

  function performDelete() {
    if (state.shouldResetInput) {
      return;
    }

    if (state.currentInput.length <= 1) {
      state.currentInput = '0';
    } else {
      state.currentInput = state.currentInput.slice(0, -1);
    }

    updateDisplay();
  }

  // ============================================================
  // Event Handling
  // ============================================================

  function handleButtonClick(event) {
    var button = event.currentTarget;
    var value = button.getAttribute('data-value');
    var action = button.getAttribute('data-action');

    try {
      if (action === 'clear') {
        performClear();
      } else if (action === 'delete') {
        performDelete();
      } else if (action === 'equals') {
        performEquals();
      } else if (value === '.') {
        inputDecimal();
      } else if (['+', '-', '*', '/', '%'].includes(value)) {
        handleOperator(value);
      } else if (value) {
        inputDigit(value);
      }
    } catch (err) {
      showError();
      state.currentInput = '';
      state.operator = null;
      state.previousInput = '';
      state.shouldResetInput = true;
    }
  }

  function handleKeyDown(event) {
    var key = event.key;

    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      inputDigit(key);
    } else if (key === '.') {
      event.preventDefault();
      inputDecimal();
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      event.preventDefault();
      handleOperator(key);
    } else if (key === '%') {
      event.preventDefault();
      handleOperator('%');
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault();
      performEquals();
    } else if (key === 'Backspace') {
      event.preventDefault();
      performDelete();
    } else if (key === 'Escape') {
      event.preventDefault();
      performClear();
    }
  }

  // ============================================================
  // Initialization
  // ============================================================

  function attachEvents() {
    var buttons = getButtons();
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', handleButtonClick);
    }
    document.addEventListener('keydown', handleKeyDown);
  }

  function init() {
    state = createInitialState();
    attachEvents();
    updateDisplay();
  }

  // Export calculator API for testing
  window.calculator = {
    evaluate: evaluate,
    inputDigit: inputDigit,
    inputDecimal: inputDecimal,
    handleOperator: handleOperator,
    performEquals: performEquals,
    performClear: performClear,
    performDelete: performDelete,
    getState: function () {
      // Return a shallow copy to prevent mutation
      return {
        currentInput: state.currentInput,
        previousInput: state.previousInput,
        operator: state.operator,
        shouldResetInput: state.shouldResetInput,
        isResultShown: state.isResultShown,
      };
    },
    updateDisplay: updateDisplay,
    showResult: showResult,
    showError: showError,
    init: init,
  };

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
