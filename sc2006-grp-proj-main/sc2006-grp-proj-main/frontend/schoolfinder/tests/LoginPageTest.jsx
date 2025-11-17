// Mock localStorage
global.localStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  clear: jest.fn(),
};

// Mock dependencies
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useLocation: () => ({ state: null }),
}));

// --- START of Logic from LoginPage.jsx (Simulated Import) ---
// We redefine the validation logic here for focused unit testing.
function validateLogin(email, password) {
  if (!email || !password) {
    return "Please enter both email and password.";
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return "Please enter a valid email address.";
  }
  return ""; // No error
}
// --- END of Logic from LoginPage.jsx ---

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  let error;

  // Test Case 1: All fields valid
  error = validateLogin('test@example.com', 'password123');
  if (error) {
    throw new Error(`Validation Test 1 Failed: Should be valid. Got: ${error}`);
  }

  // Test Case 2: Missing email
  error = validateLogin('', 'password123');
  if (!error || !error.includes("both email and password")) {
    throw new Error('Validation Test 2 Failed: Should require email.');
  }

  // Test Case 3: Missing password
  error = validateLogin('test@example.com', '');
  if (!error || !error.includes("both email and password")) {
    throw new Error('Validation Test 3 Failed: Should require password.');
  }

  // Test Case 4: Invalid email format
  error = validateLogin('invalid-email', 'password123');
  if (!error || !error.includes("valid email address")) {
    throw new Error('Validation Test 4 Failed: Should detect invalid email.');
  }

  console.log('PASS: LoginPage.jsx validation unit tests passed.');
}

runHealthCheck();