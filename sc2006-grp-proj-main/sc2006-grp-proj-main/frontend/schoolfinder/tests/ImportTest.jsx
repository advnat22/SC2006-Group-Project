// Mock necessary external dependencies for all components
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useLocation: () => ({ state: { selectedIds: [] } }),
  useParams: () => ({ id: '123' }),
  Link: ({ children }) => <a>{children}</a>,
}));

// Mock the API (critical for components using fetch)
jest.mock('../../schoolfinder/src/api', () => ({
  fetchAllSchools: jest.fn(() => Promise.resolve([])),
  fetchSchoolById: jest.fn((id) => Promise.resolve({ id: id, name: 'Mock School' })),
}));

// Mock localStorage for all components
global.localStorage = {
  getItem: jest.fn(() => '[]'), // Default to empty array
  setItem: jest.fn(),
};

// Import all components
import BookmarksPage from '../../schoolfinder/src/pages/BookmarksPage';
import ComparePage from '../../schoolfinder/src/pages/ComparePage';
import CreateAccountPage from '../../schoolfinder/src/pages/CreateAccountPage';
import HomePage from '../../schoolfinder/src/pages/HomePage';
import LoginPage from '../../schoolfinder/src/pages/LoginPage';
import SchoolInfoPage from '../../schoolfinder/src/pages/SchoolInfoPage';
import SettingsPage from '../../schoolfinder/src/pages/SettingsPage';

function runHealthCheck() {
  // Check if all modules were imported successfully (no syntax errors or import issues)
  const components = [
    BookmarksPage,
    ComparePage,
    CreateAccountPage,
    HomePage,
    LoginPage,
    SchoolInfoPage,
    SettingsPage
  ];

  if (components.some(c => c === undefined)) {
    throw new Error('Module Import Check Failed: One or more components failed to import.');
  }

  // In a full testing environment (like Jest/RTL), you would now check that they render, e.g.:
  // render(<BookmarksPage onLogout={() => {}} />);
  // But for a fast health check, import success is often sufficient.
  
  console.log('PASS: All frontend components imported successfully.');
}

runHealthCheck();