import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/schools-finder-logo.png";

export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Check for success message from registration
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the message after 5 seconds
      setTimeout(() => setSuccessMessage(""), 5000);
    }
  }, [location]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // Basic validation
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Call the onLogin function passed from App.js
    onLogin();
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left illustration */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-indigo-400 to-purple-600 items-center justify-center">
        <div className="text-center px-8">
          <img
            src={logo}
            alt="EduVibe"
            className="w-4/5 max-w-md object-contain mx-auto mb-8"
          />
          <h2 className="text-white text-3xl font-bold mb-4">Welcome Back!</h2>
          <p className="text-white/90 text-lg">
            Continue your search for the perfect school in Singapore
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex flex-col justify-center items-center w-full md:w-1/2 p-8 bg-white">
        <div className="w-full max-w-sm">
          <div className="flex items-center space-x-3 mb-4">
            <img src={logo} alt="EduVibe Logo" className="h-10 w-auto" />
            <h2 className="text-3xl font-semibold text-gray-800">EduVibe</h2>
          </div>
          <p className="text-gray-500 mb-6">Please log in to continue</p>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 text-sm text-green-700 bg-green-50 p-3 rounded-lg border border-green-200">
              {successMessage}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-all duration-200 font-medium"
            >
              Login
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/create-account")}
                className="text-purple-600 hover:text-purple-700 hover:underline font-medium"
              >
                Create account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}