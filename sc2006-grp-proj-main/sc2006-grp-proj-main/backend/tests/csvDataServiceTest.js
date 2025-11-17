// --- START of Logic from csvDataService.js (Simulated Import) ---

/**
 * Normalize school name for matching
 */
function normalizeSchoolName(name) {
  return name?.trim().toUpperCase() || '';
}

// --- END of Logic from csvDataService.js ---

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  let testsPassed = 0;
  let testsFailed = 0;

  // 1. Basic trim and capitalize
  try {
    const result = normalizeSchoolName('  chong fu primary school ');
    if (result !== 'CHONG FU PRIMARY SCHOOL') {
      throw new Error('Failed to trim and capitalize correctly.');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 1 Failed: ${e.message}`);
    testsFailed++;
  }

  // 2. Handling null input
  try {
    const result = normalizeSchoolName(null);
    if (result !== '') {
      throw new Error('Failed to handle null input.');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 2 Failed: ${e.message}`);
    testsFailed++;
  }

  // 3. Handling undefined input
  try {
    const result = normalizeSchoolName(undefined);
    if (result !== '') {
      throw new Error('Failed to handle undefined input.');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 3 Failed: ${e.message}`);
    testsFailed++;
  }
  
  // 4. Handling mixed-case and extra spaces
  try {
    const result = normalizeSchoolName(' TeMasek PrImary ');
    if (result !== 'TEMASEK PRIMARY') {
      throw new Error('Failed to handle mixed case and trailing spaces.');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 4 Failed: ${e.message}`);
    testsFailed++;
  }

  if (testsFailed > 0) {
    throw new Error(`FAIL: normalizeSchoolName tests failed. Passed: ${testsPassed}, Failed: ${testsFailed}`);
  }
  console.log(`PASS: normalizeSchoolName unit tests passed. (${testsPassed} tests)`);
}

runHealthCheck();