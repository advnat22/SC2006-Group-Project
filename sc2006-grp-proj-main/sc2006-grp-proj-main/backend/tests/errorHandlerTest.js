import { ApiError, errorHandler } from '../../schoolsearch/src/middleware/errorHandler.js';

// Mock Express req, res, and next objects
const mockReq = (path = '/', method = 'GET') => ({ path, method });
const mockRes = () => {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  // --- Test ApiError Class ---
  const customError = new ApiError(403, 'Access Denied');

  if (customError.statusCode !== 403) {
    throw new Error('ApiError Test 1 Failed: statusCode mismatch.');
  }
  if (customError.message !== 'Access Denied') {
    throw new Error('ApiError Test 2 Failed: message mismatch.');
  }
  if (customError.name !== 'ApiError') {
    throw new Error('ApiError Test 3 Failed: name mismatch.');
  }

  // --- Test Error Handler Middleware (Custom Error) ---
  const res1 = mockRes();
  const req1 = mockReq('/test-path');
  const next1 = jest.fn();

  errorHandler(customError, req1, res1, next1);
  
  if (!res1.status.mock.calls.find(call => call[0] === 403)) {
    throw new Error('Handler Test 1 Failed: Should use custom 403 status.');
  }
  if (!res1.json.mock.calls[0][0].error || res1.json.mock.calls[0][0].error.message !== 'Access Denied') {
    throw new Error('Handler Test 2 Failed: Should return custom message.');
  }
  if (res1.json.mock.calls[0][0].error.path !== '/test-path') {
    throw new Error('Handler Test 3 Failed: Should include request path.');
  }

  // --- Test Error Handler Middleware (Internal Server Error) ---
  const genericError = new Error('Database connection failed');
  const res2 = mockRes();
  const req2 = mockReq();
  const next2 = jest.fn();

  errorHandler(genericError, req2, res2, next2);

  if (!res2.status.mock.calls.find(call => call[0] === 500)) {
    throw new Error('Handler Test 4 Failed: Should default to 500 status.');
  }
  if (!res2.json.mock.calls[0][0].error || res2.json.mock.calls[0][0].error.message !== 'Internal Server Error') {
    throw new Error('Handler Test 5 Failed: Should return default message.');
  }

  console.log('PASS: Error handling unit tests passed.');
}

// In a real Docker check, we assume all imports and mocked functions exist
// and run the main function.
runHealthCheck();