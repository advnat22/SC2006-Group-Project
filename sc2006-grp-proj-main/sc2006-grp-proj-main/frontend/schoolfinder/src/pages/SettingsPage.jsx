import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { FaUser, FaFilter, FaLock, FaArrowLeft } from "react-icons/fa";
import logoutIcon from "../assets/logout-icon.png"; // Import the Logout icon PNG

export default function SettingsPage({ onLogout }) {
  const [activeTab, setActiveTab] = useState("profile"); // State for active tab
  const navigate = useNavigate(); // Initialize useNavigate

  // Handle logout by calling the onLogout function and navigating to the login page
  const handleLogout = () => {
    onLogout();  // Call onLogout to reset the logged-in state
    navigate("/login");  // Navigate to the login page after logging out
  };

  // Handle the back button to navigate to the previous page
  const handleGoBack = () => {
    navigate(-1);  // Go back to the previous page in the history stack
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="md:w-1/4 bg-gradient-to-br from-purple-500 to-indigo-600 text-white p-6 rounded-t-xl md:rounded-l-xl">
        <button onClick={handleGoBack} className="text-white flex items-center gap-2 mb-4">
          <FaArrowLeft /> Back
        </button>
        <h2 className="text-2xl font-semibold mb-4">Account Settings</h2>
        <ul className="space-y-3">
          <li
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-3 p-3 cursor-pointer ${activeTab === "profile" ? "bg-white text-purple-600 font-semibold" : "hover:bg-purple-700 rounded-lg"}`}
          >
            <FaUser /> Profile
          </li>
          <li
            onClick={() => setActiveTab("preferences")}
            className={`flex items-center gap-3 p-3 cursor-pointer ${activeTab === "preferences" ? "bg-white text-purple-600 font-semibold" : "hover:bg-purple-700 rounded-lg"}`}
          >
            <FaFilter /> Preferences
          </li>
          <li
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-3 p-3 cursor-pointer ${activeTab === "security" ? "bg-white text-purple-600 font-semibold" : "hover:bg-purple-700 rounded-lg"}`}
          >
            <FaLock /> Security
          </li>
        </ul>
        <button
          onClick={handleLogout}  // Logout when clicked
          className="w-full mt-6 bg-red-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
        >
          <img src={logoutIcon} alt="Logout" className="w-6 h-6" />
          Logout
        </button>
      </div>

      {/* Right Content Panel */}
      <div className="flex-1 p-8">
        {activeTab === "profile" && <ProfileTab />}
        {activeTab === "preferences" && <PreferencesTab />}
        {activeTab === "security" && <SecurityTab />}
      </div>
    </div>
  );
}

// Profile Tab
function ProfileTab() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">Profile Information</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            placeholder="John Tan"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div>
          <label className="block text-gray-700 mb-1">Address</label>
          <input
            type="text"
            placeholder="123 Tampines Street 11, Singapore"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <button className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
          Save Changes
        </button>
      </div>
    </div>
  );
}

// Preferences Tab
function PreferencesTab() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">School Preferences</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 mb-1">School Type</label>
          <select className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500">
            <option>Primary</option>
            <option>Secondary</option>
            <option>Junior College</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Distance Radius (km)</label>
          <input
            type="number"
            placeholder="5"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Tuition Fee Range (S$)</label>
          <input
            type="text"
            placeholder="1000 - 3000"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Curriculum Type</label>
          <select className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500">
            <option>IP (Integrated Programme)</option>
            <option>IB (International Baccalaureate)</option>
            <option>O-Level</option>
            <option>Others</option>
          </select>
        </div>

        <button className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
          Save Preferences
        </button>
      </div>
    </div>
  );
}

// Security Tab
function SecurityTab() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">Security Settings</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 mb-1">Current Password</label>
          <input
            type="password"
            placeholder="Enter current password"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div>
          <label className="block text-gray-700 mb-1">New Password</label>
          <input
            type="password"
            placeholder="Enter new password"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div>
          <label className="block text-gray-700 mb-1">Confirm New Password</label>
          <input
            type="password"
            placeholder="Re-enter new password"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
          Update Password
        </button>

        <div className="border-t pt-6 mt-6">
          <h4 className="text-red-600 font-semibold mb-2">Danger Zone</h4>
          <button className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}

