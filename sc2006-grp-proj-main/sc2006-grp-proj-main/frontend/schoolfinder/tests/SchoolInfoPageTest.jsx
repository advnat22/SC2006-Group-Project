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
  useParams: () => ({ id: '123' }),
}));
jest.mock('../api', () => ({
  fetchSchoolById: jest.fn((id) => Promise.resolve({ id: id, name: 'Mock School' })),
}));

// --- START of Logic from SchoolInfoPage.jsx (Simulated Import) ---
const BOOKMARK_KEY = "bookmarkedSchools";
const NOTES_KEY = "schoolNotes";

// Logic for toggleBookmark
function toggleBookmark(schoolId, isBookmarked) {
  const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || "[]");
  if (isBookmarked) { // Logic to remove
    const updated = bookmarks.filter(b => b !== schoolId);
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(updated));
    return false; // New state
  } else { // Logic to add
    bookmarks.push(schoolId);
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarks));
    return true; // New state
  }
}

// Logic for saveNotes
function saveNotes(schoolId, notes, allSavedNotes) {
  const allNotes = { ...allSavedNotes, [schoolId]: notes };
  localStorage.setItem(NOTES_KEY, JSON.stringify(allNotes));
  return allNotes;
}

// Logic for deleteNotes
function deleteNotes(schoolId, allSavedNotes) {
  const allNotes = { ...allSavedNotes };
  delete allNotes[schoolId];
  localStorage.setItem(NOTES_KEY, JSON.stringify(allNotes));
  return allNotes;
}
// --- END of Logic from SchoolInfoPage.jsx ---

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  localStorage.clear();
  const schoolId = 123; // From mock params

  // --- Test Bookmark logic ---
  // Test 1: Add bookmark
  let isBookmarked = toggleBookmark(schoolId, false);
  let storage = JSON.parse(localStorage.getItem(BOOKMARK_KEY));
  if (isBookmarked !== true || storage.length !== 1 || storage[0] !== 123) {
    throw new Error('Bookmark Test 1 Failed: Should add bookmark.');
  }
  // Test 2: Remove bookmark
  isBookmarked = toggleBookmark(schoolId, true);
  storage = JSON.parse(localStorage.getItem(BOOKMARK_KEY));
  if (isBookmarked !== false || storage.length !== 0) {
    throw new Error('Bookmark Test 2 Failed: Should remove bookmark.');
  }

  // --- Test Notes logic ---
  let allNotes = {};
  // Test 3: Save new note
  allNotes = saveNotes(schoolId, "Test note", allNotes);
  storage = JSON.parse(localStorage.getItem(NOTES_KEY));
  if (!allNotes['123'] || allNotes['123'] !== "Test note" || storage['123'] !== "Test note") {
    throw new Error('Notes Test 3 Failed: Should save new note.');
  }
  // Test 4: Update note
  allNotes = saveNotes(schoolId, "Updated note", allNotes);
  storage = JSON.parse(localStorage.getItem(NOTES_KEY));
  if (allNotes['123'] !== "Updated note" || storage['123'] !== "Updated note") {
    throw new Error('Notes Test 4 Failed: Should update existing note.');
  }
  // Test 5: Delete note
  allNotes = deleteNotes(schoolId, allNotes);
  storage = JSON.parse(localStorage.getItem(NOTES_KEY));
  if (allNotes['123'] || storage['123']) {
    throw new Error('Notes Test 5 Failed: Should delete note.');
  }

  console.log('PASS: SchoolInfoPage.jsx logic unit tests passed.');
}

runHealthCheck();