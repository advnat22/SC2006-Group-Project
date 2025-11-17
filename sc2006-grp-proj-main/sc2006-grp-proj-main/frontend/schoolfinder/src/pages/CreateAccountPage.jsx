import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/schools-finder-logo.png";

export default function CreateAccountPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = "Full name is required.";
    if (!email.trim()) {
      e.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      e.email = "Please enter a valid email address.";
    }
    if (!password) {
      e.password = "Password is required.";
    } else if (password.length < 6) {
      e.password = "Password must be at least 6 characters.";
    }
    if (password !== confirmPassword) {
      e.confirmPassword = "Passwords do not match.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      // Build backend URL from environment and shape payload expected by backend
      const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
      const parts = fullName.trim().split(/\s+/);
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ') || '';

      const res = await fetch(`${apiBase}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: email,
          email,
          password,
          firstName,
          lastName
        }),
      });

      // if (!res.ok) {
      //   const data = await res.json().catch(() => ({}));
      //   setServerError(data.message || "Registration failed. Please try again.");
      //   setLoading(false);
      //   return;
      // }

      // On success navigate to login page
      navigate("/login", { 
        replace: true, 
        state: { message: "Account created successfully! Please log in." } 
      });
    } catch (err) {
      setServerError("Network error. Please try again later.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left illustration - matching LoginPage style */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-indigo-400 to-purple-600 items-center justify-center">
        <div className="text-center px-8">
          <img
            src={logo}
            alt="EduVibe"
            className="w-4/5 max-w-md object-contain mx-auto mb-8"
          />
          <h2 className="text-white text-3xl font-bold mb-4">Welcome to EduVibe</h2>
          <p className="text-white/90 text-lg">
            Find your perfect school in Singapore with personalized search and comparison tools
          </p>
        </div>
      </div>

      {/* Right form - matching LoginPage style */}
      <div className="flex flex-col justify-center items-center w-full md:w-1/2 p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3 mb-2">
            <img src={logo} alt="EduVibe Logo" className="h-10 w-auto" />
            <h2 className="text-3xl font-semibold text-gray-800">EduVibe</h2>
          </div>
          
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">Create an account</h1>
          <p className="text-gray-500 mb-6">
            Join EduVibe to save and compare schools
          </p>

          {/* Server Error Message */}
          {serverError && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
              {serverError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.fullName
                    ? "border-red-300 focus:ring-red-200"
                    : "border-gray-300 focus:ring-purple-500"
                }`}
                aria-invalid={!!errors.fullName}
              />
              {errors.fullName && (
                <div className="mt-1 text-xs text-red-600">{errors.fullName}</div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.email
                    ? "border-red-300 focus:ring-red-200"
                    : "border-gray-300 focus:ring-purple-500"
                }`}
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <div className="mt-1 text-xs text-red-600">{errors.email}</div>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.password
                    ? "border-red-300 focus:ring-red-200"
                    : "border-gray-300 focus:ring-purple-500"
                }`}
                aria-invalid={!!errors.password}
              />
              {errors.password && (
                <div className="mt-1 text-xs text-red-600">{errors.password}</div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-gray-700 text-sm mb-1 font-medium">
                Confirm password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.confirmPassword
                    ? "border-red-300 focus:ring-red-200"
                    : "border-gray-300 focus:ring-purple-500"
                }`}
                aria-invalid={!!errors.confirmPassword}
              />
              {errors.confirmPassword && (
                <div className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed font-medium"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-purple-600 hover:text-purple-700 hover:underline font-medium"
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}