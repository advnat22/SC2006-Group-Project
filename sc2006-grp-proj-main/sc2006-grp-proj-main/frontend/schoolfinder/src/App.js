import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import CreateAccountPage from "./pages/CreateAccountPage";
import HomePage from "./pages/HomePage";
import SettingsPage from "./pages/SettingsPage";
import SchoolInfoPage from "./pages/SchoolInfoPage";
import BookmarksPage from "./pages/BookmarksPage";
import ComparePage from './pages/ComparePage';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Handle logout
  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  // Handle login
  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return (
    <Routes>
      {/* Public Routes - redirect to home if already logged in */}
      <Route 
        path="/login" 
        element={
          isLoggedIn ? (
            <Navigate to="/" replace />
          ) : (
            <LoginPage onLogin={handleLogin} />
          )
        } 
      />
      
      <Route 
        path="/create-account" 
        element={
          isLoggedIn ? (
            <Navigate to="/" replace />
          ) : (
            <CreateAccountPage />
          )
        } 
      />

      {/* Protected Routes - redirect to login if not logged in */}
      <Route
        path="/"
        element={
          isLoggedIn ? (
            <HomePage onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      
      <Route 
        path="/settings" 
        element={
          isLoggedIn ? (
            <SettingsPage onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
      
      <Route 
        path="/school/:id" 
        element={
          isLoggedIn ? (
            <SchoolInfoPage onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
      
      <Route 
        path="/bookmarks" 
        element={
          isLoggedIn ? (
            <BookmarksPage onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
      
      <Route 
        path="/compare" 
        element={
          isLoggedIn ? (
            <ComparePage onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />

      {/* Catch all - redirect to login or home based on auth status */}
      <Route 
        path="*" 
        element={<Navigate to={isLoggedIn ? "/" : "/login"} replace />} 
      />
    </Routes>
  );
}

export default App;