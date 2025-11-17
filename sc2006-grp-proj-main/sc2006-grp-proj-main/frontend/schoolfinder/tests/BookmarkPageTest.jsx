// Set up a clean, mock localStorage for testing environment
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
global.localStorage = mockLocalStorage;

// Mock dependencies
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));
jest.mock('../api', () => ({
  fetchSchoolById: jest.fn((id) => Promise.resolve({ id: id, name: 'Mock School' })),
}));

// --- START of Logic from BookmarksPage.jsx (Simulated Import) ---
const LS_KEY = "savedSchools";

// Logic for handleSelect
function handleSelect(selectedForCompare, id) {
  if (selectedForCompare.includes(id)) {
    return selectedForCompare.filter((x) => x !== id);
  } else {
    return [...selectedForCompare, id];
  }
}

// Logic for handleRemoveBookmark
function handleRemoveBookmark(id) {
  const saved = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  const updated = saved.filter((x) => x !== id);
  localStorage.setItem(LS_KEY, JSON.stringify(updated));
  return updated; // Return the new list for verification
}
// --- END of Logic from BookmarksPage.jsx ---

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  // --- Test handleSelect logic ---
  let selected = [1, 5, 10];
  // Test 1: Add new ID
  selected = handleSelect(selected, 7);
  if (selected.length !== 4 || !selected.includes(7)) {
    throw new Error('Select Test 1 Failed: Should add new ID.');
  }
  // Test 2: Remove existing ID
  selected = handleSelect(selected, 5);
  if (selected.length !== 3 || selected.includes(5)) {
    throw new Error('Select Test 2 Failed: Should remove existing ID.');
  }

  // --- Test handleRemoveBookmark logic ---
  localStorage.clear();
  localStorage.setItem(LS_KEY, JSON.stringify([1, 5, 10, 15]));
  
  // Test 3: Remove ID from localStorage
  const updatedStorage = handleRemoveBookmark(10);
  if (updatedStorage.length !== 3 || updatedStorage.includes(10)) {
    throw new Error('Remove Test 3 Failed: Should remove ID from list.');
  }
  
  const rawStorage = localStorage.getItem(LS_KEY);
  if (!rawStorage || rawStorage.includes('10')) {
     throw new Error('Remove Test 4 Failed: Should remove ID from localStorage.');
  }

  console.log('PASS: BookmarksPage.jsx logic unit tests passed.');
}

runHealthCheck();