// Mock localStorage globally for environments like Docker/Node
global.localStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  clear: jest.fn(),
};

// Mock dependencies (though not strictly needed for the pure validation function, it's good practice)
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));

// Import the component containing the validation logic
// Note: In a real environment, you might export the function separately for easier testing.
import { validate } from '../../schoolfinder/src/pages/CreateAccountPage';

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  // Test Case 1: All fields valid
  let state = {
    fullName: 'John Doe',
    email: 'test@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  };
  let errors = {};
  const isValid1 = validate(state, errors);

  if (!isValid1 || Object.keys(errors).length > 0) {
    throw new Error('Validation Test 1 Failed: Should be valid.');
  }

  // Test Case 2: Missing Full Name
  state = {
    fullName: '',
    email: 'test@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  };
  errors = {};
  validate(state, errors);
  if (!errors.fullName) {
    throw new Error('Validation Test 2 Failed: Should require full name.');
  }

  // Test Case 3: Invalid Email format
  state = {
    fullName: 'John Doe',
    email: 'invalid-email',
    password: 'password123',
    confirmPassword: 'password123',
  };
  errors = {};
  validate(state, errors);
  if (!errors.email) {
    throw new Error('Validation Test 3 Failed: Should require valid email.');
  }

  // Test Case 4: Password too short
  state = {
    fullName: 'John Doe',
    email: 'test@example.com',
    password: 'short',
    confirmPassword: 'short',
  };
  errors = {};
  validate(state, errors);
  if (!errors.password || errors.password.length < 6) {
    throw new Error('Validation Test 4 Failed: Should require 6+ char password.');
  }

  // Test Case 5: Passwords do not match
  state = {
    fullName: 'John Doe',
    email: 'test@example.com',
    password: 'password123',
    confirmPassword: 'mismatch',
  };
  errors = {};
  validate(state, errors);
  if (!errors.confirmPassword) {
    throw new Error('Validation Test 5 Failed: Should require matching passwords.');
  }

  console.log('PASS: CreateAccountPage.jsx validation unit tests passed.');
}

runHealthCheck();