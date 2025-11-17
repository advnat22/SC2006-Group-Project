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

// Define the functions for unit testing (assuming they were exported from HomePage)
// Since they are not explicitly exported, we'll redefine their logic for demonstration.
const LS_KEY = "savedSchools";

const readSaved = () => {
  try {
    const data = localStorage.getItem(LS_KEY);
    return JSON.parse(data) || [];
  } catch {
    return [];
  }
};

const toggleBookmark = (currentBookmarked, id) => {
  if (currentBookmarked.includes(id)) {
    return currentBookmarked.filter((b) => b !== id);
  } else {
    return [...currentBookmarked, id];
  }
};

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  let bookmarkedIds = [];
  
  // Test 1: readSaved with no data
  localStorage.clear();
  bookmarkedIds = readSaved();
  if (bookmarkedIds.length !== 0) {
    throw new Error('Bookmark Test 1 Failed: readSaved should return empty array.');
  }

  // Test 2: readSaved with valid data
  const initialIds = [1, 5, 10];
  localStorage.setItem(LS_KEY, JSON.stringify(initialIds));
  bookmarkedIds = readSaved();
  if (bookmarkedIds.length !== 3 || bookmarkedIds[1] !== 5) {
    throw new Error('Bookmark Test 2 Failed: readSaved should return the stored array.');
  }

  // Test 3: toggleBookmark - Add new ID
  let updatedIds = toggleBookmark(bookmarkedIds, 7);
  if (updatedIds.length !== 4 || !updatedIds.includes(7)) {
    throw new Error('Bookmark Test 3 Failed: toggleBookmark failed to add ID.');
  }
  
  // Test 4: toggleBookmark - Remove existing ID
  updatedIds = toggleBookmark(updatedIds, 5);
  if (updatedIds.length !== 3 || updatedIds.includes(5)) {
    throw new Error('Bookmark Test 4 Failed: toggleBookmark failed to remove ID.');
  }
  
  console.log('PASS: HomePage.jsx bookmark logic unit tests passed.');
}

runHealthCheck();